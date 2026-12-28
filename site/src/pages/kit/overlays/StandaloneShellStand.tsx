import { useTranslation } from "@verstat/i18n";
import { Button, EmptyState, Input, StandaloneShell } from "@verstat/ui";
import { CloudOff } from "@verstat/ui/icons";
import { useMemo } from "react";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { ShellFrame } from "./shell/ShellFrame";

const nothing = (): void => undefined;

/** Something to fill in: an invitation, with two fields and a button. */
function InvitationForm(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	return (
		<form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
			<div className="flex flex-col gap-1">
				<h2 className="font-title text-page-title">{t("standaloneShell.form.title")}</h2>
				<p className="text-body text-on-surface-variant">{t("standaloneShell.form.text")}</p>
			</div>
			<Input label={t("standaloneShell.form.name")} />
			<Input label={t("standaloneShell.form.phone")} type="tel" />
			<Button type="submit" size="lg">
				{t("standaloneShell.form.accept")}
			</Button>
		</form>
	);
}

export default function StandaloneShellStand(): React.ReactElement {
	const { t } = useTranslation("kitOverlays");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "variant",
				type: "select",
				label: "variant",
				options: ["form", "message"],
				defaultValue: "form",
			},
			{ name: "logo", type: "switch", label: "logo", defaultValue: true },
			{ name: "actions", type: "switch", label: "actions", defaultValue: true },
			{
				name: "footer",
				type: "input",
				label: "footer",
				defaultValue: t("standaloneShell.footer"),
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="StandaloneShell"
				lead={<InlineText text={t("standaloneShell.lead")} />}
				component="standalone-shell"
			/>

			<ComponentShowcase
				title="StandaloneShell"
				description={t("standaloneShell.description")}
				controls={controls}
				renderPreview={(props) => (
					<ShellFrame>
						<StandaloneShell
							// The height of the frame instead of the height of the browser's window.
							className="h-full min-h-full overflow-y-auto"
							variant={props.variant as "form" | "message"}
							logo={props.logo ? undefined : null}
							actions={props.actions ? undefined : null}
							footer={String(props.footer)}
						>
							{props.variant === "message" ? (
								<EmptyState
									tone="error"
									icon={CloudOff}
									title={t("standaloneShell.message.title")}
									description={t("standaloneShell.message.text")}
									action={{ label: t("standaloneShell.message.again"), onClick: nothing }}
								/>
							) : (
								<InvitationForm />
							)}
						</StandaloneShell>
					</ShellFrame>
				)}
			/>

			<ShowcasePanel title={t("standaloneShell.notes.title")}>
				<ProseList
					items={[
						t("standaloneShell.notes.instead"),
						t("standaloneShell.notes.logo"),
						t("standaloneShell.notes.empty"),
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
