/**
 * The rules of the method on the page, in the order of its digest, packages/method/AGENTS.md: the
 * file of each rule's full text, its key in the dictionary `methodRules`, and its group on the
 * page — the rules of how the agent works, and those of the documentation and the gate. The
 * wording of each line is the site's own; `rules.test.tsx` holds that the page and the digest name
 * the same rules.
 */
export const RULES = [
	{ file: "verified-claims", key: "verifiedClaims", group: "work" },
	{ file: "task-scope", key: "taskScope", group: "work" },
	{ file: "work-report", key: "workReport", group: "work" },
	{ file: "documents-for-the-agent", key: "documentsForTheAgent", group: "work" },
	{ file: "documentation-first", key: "documentationFirst", group: "work" },
	{ file: "documentation-with-code", key: "documentationWithCode", group: "work" },
	{ file: "similar-code-is-not-an-argument", key: "similarCode", group: "work" },
	{ file: "file-edits", key: "fileEdits", group: "work" },
	{ file: "decisions-and-consent", key: "decisionsAndConsent", group: "work" },
	{ file: "documentation", key: "documentation", group: "documentation" },
	{ file: "gate", key: "gate", group: "documentation" },
] as const;

export type Rule = (typeof RULES)[number];

/** The full text of a rule in the package, from the repository root. */
export function rulePath(rule: Pick<Rule, "file">): string {
	return `packages/method/docs/rules/${rule.file}.md`;
}
