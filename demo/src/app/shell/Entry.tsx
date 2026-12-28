import { useTranslation } from "@verstat/i18n";
import { Button, RadioGroup, StandaloneShell, StartScreen } from "@verstat/ui";
import { useState } from "react";
import { go, useRoute } from "../route";
import { PEOPLE, type Person } from "./people";
import { Shell } from "./Shell";

/** The time an application takes to learn who has come, and to load its first screen. */
const OPENING = 1200;

/**
 * Who works at the computer of the workshop, by `#/entry` in the address: the page before the
 * application, then its opening, then the application. The demo has no server and asks no password.
 */
export function Entry(): React.ReactElement {
	const { t } = useTranslation("entry");
	const isOut = useRoute().module === "entry";
	const [person, setPerson] = useState<Person>("owner");
	const [isOpening, setIsOpening] = useState(false);

	function enter(event: React.FormEvent): void {
		event.preventDefault();
		setIsOpening(true);
		go("orders");
		setTimeout(() => setIsOpening(false), OPENING);
	}

	if (isOpening) return <StartScreen />;
	if (!isOut) return <Shell person={person} />;

	return (
		<StandaloneShell footer={t("footer")}>
			<form onSubmit={enter} className="flex flex-col gap-5">
				<div className="flex flex-col gap-1">
					<h1 className="font-title text-page-title">{t("title")}</h1>
					<p className="text-body text-on-surface-variant">{t("hint")}</p>
				</div>
				<RadioGroup
					aria-label={t("title")}
					variant="card"
					items={PEOPLE.map((value) => ({
						value,
						label: t(`name.${value}`),
						description: t(`role.${value}`),
					}))}
					value={person}
					onChange={setPerson}
				/>
				<Button type="submit" size="lg">
					{t("enter")}
				</Button>
			</form>
		</StandaloneShell>
	);
}
