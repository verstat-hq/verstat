import { useTranslation } from "@verstat/i18n";
import { cn, pressable, useFormField } from "@verstat/ui";
import { ChevronsUp, ChevronUp, Equal } from "@verstat/ui/icons";
import { LOOK } from "#kit-look";

export type Urgency = "usual" | "soon" | "now";

const ICON = { usual: Equal, soon: ChevronUp, now: ChevronsUp } as const;
const LEVELS: readonly Urgency[] = ["usual", "soon", "now"];

export interface UrgencyPickerProps {
	value: Urgency;
	onChange: (value: Urgency) => void;
}

/**
 * A control of the application's own, inside the `FormField` of the kit: it takes the id, the hint and
 * the state of the field around it, as the controls of the kit do.
 */
export function UrgencyPicker({ value, onChange }: UrgencyPickerProps): React.ReactElement {
	const { t } = useTranslation("orders");
	const field = useFormField();

	return (
		<fieldset
			id={field?.id}
			disabled={field?.disabled}
			aria-describedby={field?.helperId}
			aria-label={t("urgencyLabel")}
			className="grid grid-cols-3 gap-2"
		>
			{LEVELS.map((level) => {
				const Icon = ICON[level];
				return (
					<button
						key={level}
						type="button"
						{...pressable("cell")}
						aria-pressed={level === value}
						onClick={() => onChange(level)}
						className={cn(
							"flex min-w-0 cursor-pointer flex-col items-center gap-1 rounded-control border px-2 py-2.5 transition-colors",
							LOOK.body,
							level === value
								? "border-primary bg-primary-container/40 font-semibold"
								: "border-outline-variant hover:border-outline",
						)}
					>
						<Icon
							aria-hidden="true"
							className={cn("size-5", level === "now" ? "text-error" : "text-primary")}
						/>
						<span className="truncate">{t(`urgency.${level}`)}</span>
					</button>
				);
			})}
		</fieldset>
	);
}
