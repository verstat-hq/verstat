import { describe, expect, it } from "vitest";
import { isPath } from "../src/checks/rule-paths.js";
import { isNewer } from "../src/checks/versions.js";
import { COMMENT_SYNTAX, commentsOf } from "../src/code.js";
import { globToRegExp } from "../src/glob.js";
import { anchorsOf, linksOf, parseMarkdown, resolveLink, slug } from "../src/markdown.js";

describe("reading Markdown", () => {
	it("makes the anchors of headings as GitHub does", () => {
		expect(slug("The `verstat` command")).toBe("the-verstat-command");
		expect(slug("Что проверяется: ссылки и якоря")).toBe("что-проверяется-ссылки-и-якоря");
		expect(slug("[A link](x.md) and **bold**")).toBe("a-link-and-bold");
		expect(slug("snake_case and C#")).toBe("snake_case-and-c");
		const markdown = parseMarkdown(
			'# Title\n\n## Part\n\n## Part\n\n<a id="r1"></a>\n\n```\n## Not a heading\n```\n',
		);
		expect([...anchorsOf(markdown)]).toEqual(["title", "part", "part-1", "r1"]);
	});

	it("reads links outside code spans, code blocks and HTML comments", () => {
		const markdown = parseMarkdown(
			[
				"---",
				"related: [docs/a.md]",
				"---",
				'[a](a.md "title") ![b](<b c.png>) `[c](c.md)` [d](d.md#part)',
				"<!-- [e](e.md)",
				"[f](f.md) -->",
				"~~~",
				"[g](g.md)",
				"~~~",
				"[ref]: h.md",
				"[^1]: a footnote",
			].join("\n"),
		);
		expect(linksOf(markdown).map((link) => link.destination)).toEqual([
			"a.md",
			"b c.png",
			"d.md#part",
			"h.md",
		]);
	});

	it("takes `<!--` in a code span for code, not for the start of a comment", () => {
		const markdown = parseMarkdown(
			[
				"# Title",
				"",
				"A comment starts with `<!--`, written ``as `<!--` here``.",
				"",
				"## After the code spans",
				"",
				"[a](a.md) <!-- a note with `code` and [b](b.md) --> [c](c.md)",
				"Then <!-- `[d](d.md) --> [e](e.md) `",
			].join("\n"),
		);
		expect([...anchorsOf(markdown)]).toEqual(["title", "after-the-code-spans"]);
		expect(linksOf(markdown).map((link) => link.destination)).toEqual(["a.md", "c.md", "e.md"]);
	});

	it("resolves a link from the file that holds it", () => {
		expect(resolveLink("docs/guides/a.md", "../b.md#part")).toEqual({
			path: "docs/b.md",
			fragment: "part",
		});
		expect(resolveLink("docs/a.md", "/README.md")).toEqual({
			path: "README.md",
			fragment: undefined,
		});
		expect(resolveLink("docs/a.md", "#local")).toEqual({ path: "docs/a.md", fragment: "local" });
		expect(resolveLink("docs/a.md", "my%20file.md?x=1")).toEqual({
			path: "docs/my file.md",
			fragment: undefined,
		});
		expect(resolveLink("docs/a.md", "https://example.com")).toBeUndefined();
		expect(resolveLink("docs/a.md", "mailto:someone@example.com")).toBeUndefined();
	});
});

describe("reading comments of code", () => {
	const of = (file: string, text: string) =>
		commentsOf(file, text, COMMENT_SYNTAX.get(file.split(".").pop() ?? "") ?? []).map((comment) => [
			comment.line,
			comment.text.trim(),
		]);

	it("finds line and block comments in the C family, but not a URL or a glob", () => {
		expect(
			of(
				"a.ts",
				'const u = "https://x.y/z"; // one\n/* two\n three */ const g = "src/*.ts";\nx(); /** four */',
			),
		).toEqual([
			[1, "one"],
			[2, "two"],
			[3, "three"],
			[4, "* four"],
		]);
	});

	it("finds the comments of scripts, SQL and markup", () => {
		expect(of("a.py", "#!/usr/bin/env python\nx = '#not'  # yes\n")).toEqual([
			[1, "!/usr/bin/env python"],
			[2, "yes"],
		]);
		expect(of("a.sql", "select 1; -- yes\nselect a--b;\n")).toEqual([[1, "yes"]]);
		expect(of("a.html", "<p>x</p><!-- yes --><!--\nno more -->")).toEqual([
			[1, "yes"],
			[1, ""],
			[2, "no more"],
		]);
		expect(of("a.vue", "<!-- one -->\n<script>\n// two\n</script>")).toEqual([
			[1, "one"],
			[3, "two"],
		]);
	});
});

describe("patterns of map.exclude", () => {
	it("match within a directory with *, across directories with **, and under a directory with a trailing /", () => {
		const matches = (pattern: string, path: string) => globToRegExp(pattern).test(path);
		expect(matches("packages/*/CHANGELOG.md", "packages/method/CHANGELOG.md")).toBe(true);
		expect(matches("packages/*/CHANGELOG.md", "packages/a/b/CHANGELOG.md")).toBe(false);
		expect(matches("packages/*/templates/**", "packages/method/templates/task/README.md")).toBe(
			true,
		);
		expect(matches("**/CHANGELOG.md", "CHANGELOG.md")).toBe(true);
		expect(matches("**/CHANGELOG.md", "a/b/CHANGELOG.md")).toBe(true);
		expect(matches("drafts/", "drafts/a/b.md")).toBe(true);
		expect(matches("*.md", "docs/a.md")).toBe(false);
		expect(matches("docs/a?.md", "docs/ab.md")).toBe(true);
		expect(matches("docs/a+b.md", "docs/a+b.md")).toBe(true);
	});
});

describe("small rules", () => {
	it("tells a path in a rule from a name, a pattern or a placeholder", () => {
		expect(
			[
				"docs/ids.md",
				".githooks/pre-push",
				"node_modules/@verstat/method/AGENTS.md",
				"docs/",
			].every(isPath),
		).toBe(true);
		expect(
			[
				"@verstat/method",
				"AGENTS.md",
				"packages/<name>",
				"src/**/*.ts",
				"pnpm exec verstat",
				"a/b:c",
				"~/x/y",
			].some(isPath),
		).toBe(false);
	});

	it("compares versions", () => {
		expect(isNewer("0.2.0", "0.1.9")).toBe(true);
		expect(isNewer("0.10.0", "0.9.0")).toBe(true);
		expect(isNewer("0.1.0", "0.1.0")).toBe(false);
		expect(isNewer("0.1.0", "0.2.0")).toBe(false);
		expect(isNewer("0.2.0", "0.2.0-beta.1")).toBe(true);
	});
});
