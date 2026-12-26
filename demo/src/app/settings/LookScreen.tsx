import { useTranslation } from "@verstat/i18n";
import {
	AutoResizeTextarea,
	Button,
	Card,
	type ControlSize,
	configurePress,
	FormSection,
	IconButton,
	Input,
	LanguageToggle,
	Logo,
	NumberInput,
	type PressEffect,
	type PressStrength,
	Radio,
	SegmentedControl,
	Select,
	Skeleton,
	SkeletonGroup,
	type SkeletonMotion,
	ThemeToggle,
	TouchSwitch,
	useTheme,
	useToast,
} from "@verstat/ui";
import { Bell, Pencil, Star, Trash2 } from "@verstat/ui/icons";
import { useState } from "react";
import { useRecordsState } from "../data/records";
import { useMessagesSettings } from "../shell/Messages";
import { PageHeader } from "../shell/PageHeader";

const EFFECTS: readonly PressEffect[] = ["wave", "fill", "squeeze"];
const STRENGTHS: readonly PressStrength[] = ["soft", "medium", "strong"];
const MOTIONS: readonly SkeletonMotion[] = ["breathe", "gleam", "still"];
const SIZES: readonly ControlSize[] = ["sm", "md", "lg"];

/** How the application looks and answers, with a sample beside each choice. */
export function LookScreen(): React.ReactElement {
	const { t } = useTranslation("settings");
	const { theme, isDark, setTheme } = useTheme();
	const { timer, setTimer } = useMessagesSettings();
	const { motion, setMotion } = useRecordsState();
	const toast = useToast();
	const [effect, setEffect] = useState<PressEffect>("wave");
	const [strength, setStrength] = useState<PressStrength>("medium");
	const [size, setSize] = useState<ControlSize>("md");
	const [isOn, setIsOn] = useState(true);
	const [amount, setAmount] = useState<number | null>(12);

	const answer = (next: { effect?: PressEffect; strength?: PressStrength }) => {
		configurePress({ effect, strength, ...next });
		if (next.effect) setEffect(next.effect);
		if (next.strength) setStrength(next.strength);
	};

	return (
		<div className="flex max-w-4xl flex-col gap-4">
			<PageHeader title={t("lookTitle")} summary={t("lookHint")} />
			<div className="grid items-start gap-4 lg:grid-cols-2">
				<div className="flex flex-col gap-4">
					<Card padding="lg">
						<FormSection title={t("themeAndLanguage")}>
							<div className="flex items-center justify-between gap-3">
								<Logo size="lg" />
								<div className="flex items-center gap-2">
									<LanguageToggle variant="icon" />
									<ThemeToggle variant="icon" />
								</div>
							</div>
							<TouchSwitch
								variant="card"
								label={t("darkTheme")}
								description={t(theme === "dark" ? "darkNow" : "lightNow")}
								checked={isDark}
								onChange={(dark) => setTheme(dark ? "dark" : "light")}
							/>
						</FormSection>
					</Card>
					<Card padding="lg">
						<FormSection title={t("messages")} description={t("messagesHint")}>
							<TouchSwitch
								variant="card"
								label={t("timer")}
								description={t("timerHint")}
								checked={timer}
								onChange={(on) => setTimer(on === true)}
							/>
							<div className="flex flex-wrap items-center gap-2">
								<Button variant="tonal" onClick={() => toast(t("sampleShort"))}>
									{t("showShort")}
								</Button>
								<Button
									variant="outlined"
									onClick={() =>
										toast({
											text: t("sampleUndo"),
											action: { label: t("undo"), onSelect: () => toast(t("sampleUndone")) },
										})
									}
								>
									{t("showUndo")}
								</Button>
							</div>
						</FormSection>
					</Card>
				</div>
				<div className="flex flex-col gap-4">
					<Card padding="lg">
						<FormSection title={t("press")} description={t("pressHint")}>
							<SegmentedControl
								label={t("effectLabel")}
								fullWidthItems
								items={EFFECTS.map((value) => ({ value, label: t(`effect.${value}`) }))}
								value={effect}
								onChange={(value) => answer({ effect: value })}
							/>
							<SegmentedControl
								label={t("strengthLabel")}
								fullWidthItems
								items={STRENGTHS.map((value) => ({ value, label: t(`strength.${value}`) }))}
								value={strength}
								onChange={(value) => answer({ strength: value })}
							/>
							<div className="flex flex-wrap items-center gap-2">
								<Button>{t("tryMe")}</Button>
								<Button variant="tonal">{t("andMe")}</Button>
								<IconButton icon={Bell} label={t("andMe")} variant="outlined" />
							</div>
							<Card variant="outlined" interactive onClick={() => {}}>
								<Card.Header title={t("cardToo")} subtitle={t("cardTooHint")} />
							</Card>
						</FormSection>
					</Card>
					<Card padding="lg">
						<FormSection title={t("waiting")} description={t("waitingHint")}>
							<SegmentedControl
								label={t("motionLabel")}
								fullWidthItems
								items={MOTIONS.map((value) => ({ value, label: t(`motion.${value}`) }))}
								value={motion}
								onChange={setMotion}
							/>
							<Card variant="outlined">
								{/* Another way begins anew, as a skeleton that has just come. */}
								<SkeletonGroup key={motion} className="flex items-center gap-3 text-body">
									<Skeleton shape="circle" />
									<div className="min-w-0 flex-1">
										<Skeleton className="w-3/5" />
										<Skeleton className="w-2/5" />
									</div>
								</SkeletonGroup>
							</Card>
						</FormSection>
					</Card>
				</div>
			</div>
			<Card padding="lg">
				<FormSection title={t("sizes")} description={t("sizesHint")}>
					{/* Each choice is of the size it names; a RadioGroup has one size for all of them. */}
					<div
						role="radiogroup"
						aria-label={t("sizes")}
						className="flex flex-wrap items-center gap-3"
					>
						{SIZES.map((value) => (
							<Radio
								key={value}
								name="size"
								value={value}
								size={value}
								label={t(`size.${value}`)}
								checked={size === value}
								onChange={() => setSize(value)}
							/>
						))}
					</div>
					<div className="flex flex-wrap items-start gap-3">
						<Button size={size} icon={<Pencil className="size-4" />}>
							{t("change")}
						</Button>
						<Button size={size} variant="outlined">
							{t("cancel")}
						</Button>
						<Button size={size} variant="text">
							{t("later")}
						</Button>
						<IconButton size={size} icon={Star} label={t("favourite")} variant="tonal" />
						<IconButton size={size} icon={Trash2} label={t("delete")} />
						<div className="w-40">
							<Input size={size} placeholder={t("field")} aria-label={t("field")} />
						</div>
						<div className="w-40">
							<Select
								aria-label={t("sizes")}
								size={size}
								items={SIZES.map((value) => ({ value, label: t(`size.${value}`) }))}
								itemValue="value"
								itemLabel="label"
								value={size}
								onChange={setSize}
							/>
						</div>
						<div className="w-40">
							<NumberInput
								size={size}
								value={amount}
								onChange={setAmount}
								aria-label={t("amount")}
							/>
						</div>
						<TouchSwitch
							size={size}
							label={t("switch")}
							checked={isOn}
							onChange={(on) => setIsOn(on === true)}
						/>
						<div className="w-full">
							<AutoResizeTextarea
								size={size}
								placeholder={t("growing")}
								aria-label={t("growing")}
							/>
						</div>
					</div>
				</FormSection>
			</Card>
		</div>
	);
}
