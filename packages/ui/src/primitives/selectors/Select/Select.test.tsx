// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { AppLanguage, setupI18n } from "@verstat/i18n";
import { Plus } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { EnvironmentProvider } from "../../../environment/index.js";
import { uiLocales } from "../../../locales/index.js";
import { FormField } from "../../controls/FormField/index.js";
import { TimePicker } from "../../pickers/TimePicker/index.js";
import { Select, type SelectBaseProps } from "./Select.js";

beforeEach(() => {
	setupI18n({
		supportedLngs: [AppLanguage.En],
		defaultLng: AppLanguage.En,
		fallbackLng: AppLanguage.En,
		useLanguageDetector: false,
		namespaces: [{ ns: "ui", resources: uiLocales }],
		defaultNS: "ui",
	});
});

afterEach(cleanup);

const items = [{ value: "a", label: "Anna" }];
const action = { icon: <Plus />, label: "New client", onClick: () => {} };
const show = (props: Partial<SelectBaseProps> = {}) =>
	render(
		<Select
			label="Client"
			items={items}
			itemValue="value"
			itemLabel="label"
			value={null}
			onChange={() => {}}
			{...props}
		/>,
		{
			wrapper: EnvironmentProvider,
		},
	);
const add = () => screen.getByRole<HTMLButtonElement>("button", { name: "New client" });

describe("an empty field that opens a list", () => {
	it("says what to do with it, unless it is told what to say", () => {
		show();
		expect(screen.getByText("Choose")).toBeTruthy();
		cleanup();

		show({ placeholder: "Nobody" });
		expect(screen.getByText("Nobody")).toBeTruthy();
		expect(screen.queryByText("Choose")).toBeNull();
	});

	it("so does a time, and shows no time that nobody has chosen", () => {
		render(<TimePicker label="At" value={null} onChange={() => {}} />, {
			wrapper: EnvironmentProvider,
		});
		expect(screen.getByPlaceholderText("Choose time")).toBeTruthy();
		expect(screen.queryByPlaceholderText("00:00")).toBeNull();
	});
});

describe("the button beside a select", () => {
	it("is off with the field, its own or of the wrapper around it", () => {
		show({ action });
		expect(add().disabled).toBe(false);
		cleanup();

		show({ action, disabled: true });
		expect(add().disabled).toBe(true);
		cleanup();

		render(
			<FormField label="Client" disabled>
				<Select
					items={items}
					itemValue="value"
					itemLabel="label"
					value={null}
					onChange={() => {}}
					action={action}
				/>
			</FormField>,
			{ wrapper: EnvironmentProvider },
		);
		expect(add().disabled).toBe(true);
	});

	it("can be off alone, and stays on while the list is read: the record it has made is in that list", () => {
		show({ action: { ...action, disabled: true } });
		expect(add().disabled).toBe(true);
		cleanup();

		show({ action, loading: true });
		expect(add().disabled).toBe(false);
	});
});
