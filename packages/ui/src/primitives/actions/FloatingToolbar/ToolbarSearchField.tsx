import { useTranslation } from "@verstat/i18n";
import { ArrowLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { Input } from "../../controls/Input/index.js";
import { IconButton } from "../IconButton/index.js";

interface ToolbarSearchFieldProps {
	value: string;
	/** What is searched here. Without a placeholder, the common one of the `ui` dictionary. */
	placeholder?: string;
	onChange: (value: string) => void;
	/** Collapse the field. The text isn't touched: the caller owns it. */
	onCollapse: () => void;
}

/**
 * The expanded search of the toolbar: a "collapse" arrow and a field across the panel.
 *
 * An inner part of `FloatingToolbar`, not exported.
 *
 * **Collapsing is not clearing.** The arrow and Escape only collapse the field: the user may
 * have collapsed it to set up filters, and there is no reason to lose what was typed. The
 * cross inside the field clears it — that is `clearable` of `Input`, and the clearing goes
 * through the same `onChange` with an empty string.
 *
 * **The type is `text`, not `search`.** With `type="search"` the browser draws its own
 * cross, and there would be two. `inputMode` and `enterKeyHint` give the search keyboard
 * on a phone.
 */
export function ToolbarSearchField({
	value,
	placeholder,
	onChange,
	onCollapse,
}: ToolbarSearchFieldProps): React.ReactElement {
	const { t } = useTranslation("ui");
	const inputRef = useRef<HTMLInputElement>(null);

	// The field appears on a press of the magnifier, so the user is about to type.
	useEffect(() => {
		inputRef.current?.focus();
	}, []);

	return (
		<>
			<IconButton label={t("toolbar.collapseSearch")} icon={ArrowLeft} onClick={onCollapse} />
			<div className="min-w-0 flex-1">
				<Input
					ref={inputRef}
					type="text"
					inputMode="search"
					enterKeyHint="search"
					autoComplete="off"
					autoCorrect="off"
					spellCheck={false}
					aria-label={t("toolbar.search")}
					placeholder={placeholder ?? t("searchPlaceholder")}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					onKeyDown={(event) => {
						if (event.key === "Escape") {
							event.preventDefault();
							onCollapse();
						}
					}}
					clearable
				/>
			</div>
		</>
	);
}
