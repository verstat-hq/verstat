// @vitest-environment happy-dom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../../actions/Button/index.js";
import { SettingsRow } from "./SettingsRow.js";
import { SettingsSection } from "./SettingsSection.js";

afterEach(cleanup);

describe("SettingsSection", () => {
	it("is a region with the name of its title", () => {
		render(
			<SettingsSection title="Security" description="Who can come in">
				<SettingsRow title="Password" />
			</SettingsSection>,
		);
		const region = screen.getByRole("region", { name: "Security" });
		expect(within(region).getByRole("heading", { level: 2, name: "Security" })).toBeTruthy();
		expect(within(region).getByText("Who can come in")).toBeTruthy();
	});

	it("names each row, so that two buttons with one word are told apart", () => {
		render(
			<SettingsSection title="Security">
				<SettingsRow title="Password" action={<Button>Change</Button>} />
				<SettingsRow title="Email" action={<Button>Change</Button>} />
			</SettingsSection>,
		);
		for (const name of ["Password", "Email"]) {
			const row = screen.getByRole("group", { name });
			expect(within(row).getAllByRole("button", { name: "Change" })).toHaveLength(1);
		}
	});

	it("leaves no place for what isn't given", () => {
		render(<SettingsRow title="Password" />);
		expect(screen.getByRole("group").children).toHaveLength(1);
	});
});
