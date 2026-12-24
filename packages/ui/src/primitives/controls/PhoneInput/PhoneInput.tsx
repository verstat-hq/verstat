import * as Popover from "@radix-ui/react-popover";
import { useTranslation } from "@verstat/i18n";
import type { CountryCode } from "libphonenumber-js/min";
import { ChevronDown, Search } from "lucide-react";
import {
	type ChangeEvent,
	forwardRef,
	useCallback,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useLayoutMode } from "../../../environment/useLayoutMode.js";
import { pressable } from "../../../press/index.js";
import { cn } from "../../../utils/cn.js";
import { usePortalContainer } from "../../../utils/use-portal-container.js";
import { BottomSheet } from "../../feedback/BottomSheet/index.js";
import { Input, type InputProps } from "../Input/index.js";
import { getPhoneInputConfig, resolveDefaultCountry } from "./config.js";
import { type CountryInfo, countryInfo, countryList, countryNames } from "./country-list.js";
import {
	applyInput,
	caretAfterDigits,
	formatNational,
	isCompleteNumber,
	parsePhoneInput,
	toE164,
} from "./phone-value.js";

/* ================================
 * Types
 * ================================ */

export interface PhoneInputMeta {
	/** Whether the number is complete — that is, whether it can be called, not whether it "looks like a number" */
	isValid: boolean;

	/** The ISO code of the country: chosen in the selector or recognized from international input */
	country: CountryCode;
}

export interface PhoneInputProps
	extends Omit<InputProps, "value" | "onChange" | "type" | "leadingIcon"> {
	/**
	 * The number in E.164 (`+380501234567`) — the only form in which the value lives outside the
	 * component. The formatted string never goes out: `zPhoneNumber` of `@verstat/values` rejects
	 * it, and that schema is one for the whole system, the one the back end checks with.
	 */
	value?: string;

	/** Called when the number changes. The first argument is E.164, not what is on the screen */
	onChange?: (value: string, meta: PhoneInputMeta) => void;

	/**
	 * The country before input and after the field is cleared, and the country of a calling code
	 * it shares with others, such as `+7`, until the digits tell the country — unless the person
	 * chose another country of that code in the selector. By default, the first of the product's
	 * countries, declared with `configurePhoneInput`; with neither, the field throws.
	 */
	defaultCountry?: CountryCode;
}

/**
 * The country of the selector, marked when the person chose it there by hand. The mark lasts
 * until the selector changes otherwise — by the digits of a number, a cleared field or a value
 * from outside — since each of them puts a country of `countryInfo`, which has no mark.
 */
interface SelectedCountry extends CountryInfo {
	chosenByHand?: true;
}

/** The gap between the selector button and the text, px */
const SELECTOR_GAP = 8;

/** The offset of the selector from the left edge of the field — `left-3` of the icon's wrapper, px */
const SELECTOR_OFFSET = 12;

/* ================================
 * The PhoneInput component
 * ================================ */

/**
 * PhoneInput — a field of a phone number with a mask and a choice of the country.
 *
 * The field holds **only the national significant number**: the selector on the left shows the
 * calling code, and the trunk zero is stripped. So `0501234567`, `+380501234567`, `380501234567`
 * and `501234567` give one and the same state, not different representations of one number.
 * A calling code typed on a keyboard stands in the field until the first national digit.
 *
 * The selector lists every country libphonenumber-js knows, with their names in the language of
 * the interface: the product's countries first (`configurePhoneInput`), then the others by name.
 *
 * Parsing, formatting and moving the caret live in `./phone-value`, covered by a table of cases;
 * here are the state and the markup.
 *
 * @example
 * <PhoneInput label="Phone number" required value={phone} onChange={setPhone} />
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
	(
		{
			value = "",
			onChange,
			defaultCountry: defaultCountryProp,
			disabled,
			placeholder,
			className,
			trailingIcon,
			...props
		},
		ref,
	) => {
		const isMobile = useLayoutMode() === "mobile";

		const { t, i18n } = useTranslation("ui");
		const inputRef = useRef<HTMLInputElement | null>(null);
		const triggerRef = useRef<HTMLButtonElement | null>(null);

		// The product's countries open the list and give the default country; without the prop
		// and without them, the field throws here, naming both.
		const { countries: productCountries } = getPhoneInputConfig();
		const defaultCountry = resolveDefaultCountry(defaultCountryProp);
		// The field's own country, then the product's: the order for a calling code that several
		// countries share, until the person chooses a country by hand (`preferredCountries`).
		const fieldCountries = [defaultCountry, ...productCountries];

		// Where to put the caret after formatting. `null` — leave it: the value changed not by
		// input (a change of the country, a value that came from outside).
		const pendingCaret = useRef<number | null>(null);

		// The national significant number: the value, together with the country of the selector.
		const [national, setNational] = useState<string>(
			() => parsePhoneInput(value, defaultCountry, fieldCountries).national,
		);

		// The plus and the calling code the number was begun with, empty for a national input: the
		// field shows it until the first national digit, and then it moves to the selector, but
		// the digits go on telling the country (`applyInput`).
		const [typedCode, setTypedCode] = useState("");

		const [selectedCountry, setSelectedCountry] = useState<SelectedCountry>(() => {
			const { detectedCountry } = parsePhoneInput(value, defaultCountry, fieldCountries);
			return countryInfo(detectedCountry ?? defaultCountry);
		});

		// A calling code that several countries share, such as `+7`, typed before its digits tell
		// the country: the country the person chose in the selector by hand, while it stays chosen,
		// then the field's own country, then the first of the product's countries that has the
		// code (`countryOfCallingCode`).
		const preferredCountries = selectedCountry.chosenByHand
			? [selectedCountry.code, ...fieldCountries]
			: fieldCountries;

		const [isCountryOpen, setIsCountryOpen] = useState(false);
		const [searchQuery, setSearchQuery] = useState("");

		// Where to portal the list of countries: into the modal, if the field is open in one,
		// otherwise into body. The node of the trigger is in the state, not only in a `ref`: the
		// portal must remount once the container is known.
		const [triggerEl, setTriggerEl] = useState<HTMLButtonElement | null>(null);
		const countryPortalContainer = usePortalContainer(triggerEl);

		/* --------------------------------
		 * Following the outside value
		 * -------------------------------- */

		/**
		 * A `value` from outside is parsed **during render**, not in an effect. An effect would give
		 * an extra frame with the old number on the screen, and on a form that seeds its values
		 * after loading a record, that shows as a flicker.
		 *
		 * `onChange` is **not called** here, on purpose: the value came from the parent, and to
		 * send it back corrected, silently, would put into the form's diff a field the user didn't
		 * touch.
		 */
		const [seenValue, setSeenValue] = useState(value);
		if (value !== seenValue) {
			setSeenValue(value);

			if (value !== toE164(national, selectedCountry.dialCode)) {
				const { national: next, detectedCountry } = parsePhoneInput(
					value,
					selectedCountry.code,
					preferredCountries,
				);
				setNational(next);
				setTypedCode("");
				pendingCaret.current = null;

				if (!value) {
					// An empty value is a new number, not a continuation of the previous one.
					setSelectedCountry(countryInfo(defaultCountry));
				} else if (detectedCountry && detectedCountry !== selectedCountry.code) {
					setSelectedCountry(countryInfo(detectedCountry));
				}
			}
		}

		const displayed = national
			? formatNational(national, selectedCountry.code, selectedCountry.dialCode)
			: typedCode;

		/* --------------------------------
		 * The caret
		 * -------------------------------- */

		// Formatting rewrites the value of the field whole, and the browser throws the caret to
		// the end. It is put back before the frame is painted, otherwise the jump shows.
		useLayoutEffect(() => {
			if (pendingCaret.current === null || !inputRef.current) return;

			const caret = pendingCaret.current;
			pendingCaret.current = null;
			inputRef.current.setSelectionRange(caret, caret);
		});

		/* --------------------------------
		 * The width of the selector
		 * -------------------------------- */

		// The room for the button is measured, not set by a constant: calling codes differ in
		// length (`+1` against `+1268`), and any fixed value either cuts a long code or leaves a
		// hole after a short one.
		const [selectorWidth, setSelectorWidth] = useState(0);

		useLayoutEffect(() => {
			const trigger = triggerRef.current;
			if (!trigger) return;

			const observer = new ResizeObserver(([entry]) => {
				if (entry) setSelectorWidth(entry.target.getBoundingClientRect().width);
			});

			observer.observe(trigger);
			setSelectorWidth(trigger.getBoundingClientRect().width);

			return () => observer.disconnect();
		}, []);

		/* --------------------------------
		 * Typing
		 * -------------------------------- */

		const emit = useCallback(
			(nextNational: string, country: CountryInfo) => {
				const e164 = toE164(nextNational, country.dialCode);
				onChange?.(e164, { isValid: isCompleteNumber(e164), country: country.code });
			},
			[onChange],
		);

		const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
			const raw = event.target.value;
			const caret = event.target.selectionStart ?? raw.length;

			const {
				national: next,
				detectedCountry,
				typedCode: nextCode,
				digitsLeft,
			} = applyInput(raw, caret, displayed, selectedCountry.code, preferredCountries, typedCode);

			// The field was cleared: back to the default country, otherwise the country sticks, and
			// the next national number is parsed by somebody else's country. After a trunk prefix,
			// `0` or `8`, the field is empty too, but it isn't cleared: a number was begun in it,
			// and the country chosen by hand is the country of that number.
			// The country changes only by international input (see parsePhoneInput).
			let country = selectedCountry;
			if (!raw || (!next && !nextCode && !selectedCountry.chosenByHand)) {
				country = countryInfo(defaultCountry);
			} else if (detectedCountry && detectedCountry !== selectedCountry.code) {
				country = countryInfo(detectedCountry);
			}

			if (country.code !== selectedCountry.code) setSelectedCountry(country);
			setNational(next);
			setTypedCode(nextCode);
			setSeenValue(toE164(next, country.dialCode));

			// The caret stands after its digit, and in the code no further left than after the plus.
			pendingCaret.current = next
				? caretAfterDigits(formatNational(next, country.code, country.dialCode), digitsLeft)
				: caretAfterDigits(nextCode, digitsLeft) || nextCode.slice(0, 1).length;

			emit(next, country);
		};

		/* --------------------------------
		 * A change of the country
		 * -------------------------------- */

		const handleCountrySelect = (country: CountryInfo) => {
			setSelectedCountry({ ...country, chosenByHand: true });
			// The code of the chosen country takes the place of the typed one.
			setTypedCode("");
			setIsCountryOpen(false);
			setSearchQuery("");

			// The user typed the digits — they must not be erased for them: only the country they
			// are formatted for changes.
			setSeenValue(toE164(national, country.dialCode));
			emit(national, country);
		};

		/* --------------------------------
		 * Countries and the search
		 * -------------------------------- */
		/**
		 * The names of the countries in the language of the interface come from
		 * `Intl.DisplayNames`, not from a list of the kit's own: the browser already knows them in
		 * every language. They are the order of the list after the product's countries, and its
		 * key of search, with the calling code and the ISO code.
		 */
		const language = i18n.resolvedLanguage ?? i18n.language;
		const names = useMemo(() => countryNames(language), [language]);
		const countries = useMemo(
			() => countryList(names, productCountries),
			[names, productCountries],
		);

		const filteredCountries = useMemo(() => {
			if (!searchQuery.trim()) return countries;
			const query = searchQuery.toLowerCase().trim();
			return countries.filter(
				(c) =>
					names.of(c.code).toLowerCase().includes(query) ||
					c.dialCode.includes(query) ||
					c.code.toLowerCase().includes(query),
			);
		}, [searchQuery, countries, names]);

		/* --------------------------------
		 * The list of countries for the selector
		 * -------------------------------- */
		const renderCountryList = () => (
			<div className="flex flex-col max-h-72 overflow-y-auto">
				{/* The search field */}
				<div className="p-2 sticky top-0 bg-surface-container-low border-b border-outline-variant z-10">
					<div className="relative flex items-center">
						<Search className="absolute left-2.5 h-3.5 w-3.5 text-on-surface-variant" />
						<input
							type="text"
							value={searchQuery}
							onChange={(e) => setSearchQuery(e.target.value)}
							placeholder={t("phoneInput.searchPlaceholder")}
							className="w-full bg-surface text-on-surface text-xs pl-8 pr-3 py-1.5 rounded-control border border-outline focus:outline-none focus:border-primary"
						/>
					</div>
				</div>

				{/* The list of countries */}
				<div className="py-1">
					{filteredCountries.length === 0 ? (
						<p className="p-3 text-xs text-on-surface-variant text-center">
							{t("phoneInput.notFound")}
						</p>
					) : (
						filteredCountries.map((country) => {
							const isSelected = country.code === selectedCountry.code;
							return (
								<button
									key={country.code}
									type="button"
									{...pressable("item")}
									onClick={() => handleCountrySelect(country)}
									className={cn(
										"w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer",
										isSelected
											? "bg-primary-container text-on-primary-container font-semibold"
											: "text-on-surface hover:bg-surface-container-high",
									)}
								>
									<span className="flex items-center gap-2">
										<span className="text-base">{country.flag}</span>
										<span>{names.of(country.code)}</span>
									</span>
									<span className="font-mono text-on-surface-variant">{country.dialCode}</span>
								</button>
							);
						})
					)}
				</div>
			</div>
		);

		/* --------------------------------
		 * The trigger button of the selector
		 * -------------------------------- */
		const countryTriggerBtn = (
			<button
				ref={(node) => {
					triggerRef.current = node;
					setTriggerEl(node);
				}}
				type="button"
				{...pressable("button")}
				disabled={disabled}
				onClick={() => setIsCountryOpen(true)}
				className={cn(
					"flex items-center gap-1.5 px-2 py-1 rounded-control hover:bg-surface-container-high text-on-surface transition-colors focus:outline-none select-none",
					disabled && "opacity-40 cursor-not-allowed",
				)}
				title={t("phoneInput.chooseCountry")}
				aria-label={t("phoneInput.countryCode", {
					name: names.of(selectedCountry.code),
					dialCode: selectedCountry.dialCode,
				})}
			>
				<span className="text-base leading-none">{selectedCountry.flag}</span>
				<span className="text-xs font-mono font-semibold text-on-surface-variant">
					{selectedCountry.dialCode}
				</span>
				<ChevronDown className="h-3 w-3 text-on-surface-variant shrink-0" />
			</button>
		);

		/* --------------------------------
		 * The whole selector on the left
		 * -------------------------------- */
		const leadingSelectorNode = isMobile ? (
			<>
				{countryTriggerBtn}
				<BottomSheet
					open={isCountryOpen}
					onClose={() => setIsCountryOpen(false)}
					title={t("phoneInput.chooseCountry")}
				>
					{renderCountryList()}
				</BottomSheet>
			</>
		) : (
			<Popover.Root open={isCountryOpen} onOpenChange={setIsCountryOpen}>
				<Popover.Trigger asChild>{countryTriggerBtn}</Popover.Trigger>
				<Popover.Portal container={countryPortalContainer}>
					<Popover.Content
						side="bottom"
						align="start"
						sideOffset={6}
						className={cn(
							"z-50 w-64 overflow-hidden bg-surface-container-low rounded-container shadow-elevation-2 border border-outline-variant",
							"animate-in fade-in-0 zoom-in-95",
						)}
					>
						{renderCountryList()}
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
		);

		// There is no placeholder by default, on purpose. The former one (`+380 (67) 123-45-67`)
		// showed a calling code together with the number, which the field never does, and there is nothing to
		// generate an example for the chosen country with: libphonenumber formats only the digits
		// that fall into its numbering plan — arbitrary ones come back ungrouped, and the hint
		// turns into a made-up number. If a hint is needed, pass `placeholder` explicitly.

		return (
			<Input
				ref={(node) => {
					inputRef.current = node;
					if (typeof ref === "function") ref(node);
					else if (ref) ref.current = node;
				}}
				type="text"
				inputMode="tel"
				autoComplete="tel"
				value={displayed}
				onChange={handleChange}
				disabled={disabled}
				placeholder={placeholder}
				leadingIcon={leadingSelectorNode}
				trailingIcon={trailingIcon}
				showPasswordToggle={false}
				className={cn("font-mono", className)}
				style={
					selectorWidth
						? { paddingLeft: SELECTOR_OFFSET + selectorWidth + SELECTOR_GAP }
						: undefined
				}
				{...props}
			/>
		);
	},
);

PhoneInput.displayName = "PhoneInput";
