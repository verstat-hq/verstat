// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Building2 } from "lucide-react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar } from "./Avatar.js";
import { initials } from "./initials.js";

afterEach(cleanup);

describe("initials", () => {
	it.each([
		["Olena Kravets", "OK"],
		["олена кравець", "ОК"],
		["Кравець Олена Петрівна", "КО"],
		["Olena", "O"],
		["olena@example.com", "O"],
		["«Сокіл» ТОВ", "СТ"],
		["Склад №5", "С"],
		["5 Елементів", "Е"],
		["  Anna-Maria   d'Arc ", "AD"],
		["Ólafur Örn", "ÓÖ"],
		["", ""],
		["  ", ""],
		["№ 42", ""],
	])("of %j are %j", (name, letters) => {
		expect(initials(name)).toBe(letters);
	});

	it("keep the mark of a letter that is written apart from it", () => {
		expect(initials("e\u0301lodie")).toBe("E\u0301");
	});
});

describe("Avatar", () => {
	it("is passed by by a screen reader, as the name stands beside it", () => {
		const { container } = render(<Avatar name="Olena Kravets" />);
		expect(container.firstElementChild?.getAttribute("aria-hidden")).toBe("true");
		expect(container.textContent).toBe("OK");
	});

	it("has a name where it is given one", () => {
		render(<Avatar name="Olena Kravets" aria-label="Olena Kravets" />);
		expect(screen.getByRole("img", { name: "Olena Kravets" })).toBeTruthy();
	});

	it("shows an icon in place of the initials, and where there are none", () => {
		const { container, rerender } = render(<Avatar name="Sokil Ltd" icon={Building2} />);
		expect(container.textContent).toBe("");
		expect(container.querySelector("svg")).toBeTruthy();
		rerender(<Avatar name="" />);
		expect(container.querySelector("svg")).toBeTruthy();
	});

	it("keeps the initials until the photo is loaded, and then shows it alone", () => {
		const { container } = render(<Avatar name="Olena Kravets" image="/a.jpg" />);
		expect(container.textContent).toBe("OK");
		fireEvent.load(container.querySelector("img") as HTMLImageElement);
		expect(container.textContent).toBe("");
	});

	it("goes back to the initials when the photo can't be loaded, and tries another one", () => {
		const { container, rerender } = render(<Avatar name="Olena Kravets" image="/a.jpg" />);
		fireEvent.error(container.querySelector("img") as HTMLImageElement);
		expect(container.querySelector("img")).toBeNull();
		expect(container.textContent).toBe("OK");
		rerender(<Avatar name="Olena Kravets" image="/b.jpg" />);
		expect(container.querySelector("img")?.getAttribute("src")).toBe("/b.jpg");
	});
});
