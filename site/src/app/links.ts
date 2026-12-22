import { sourceUrl } from "./site";

/** The document of a component of the kit, as this build has it. */
export function componentDocument(component: string): string {
	return sourceUrl(`packages/ui/docs/components/${component}.md`, "ui");
}

/** The checklist of manual testing of a component, if it has one, as this build has it. */
export function componentChecklist(component: string): string | undefined {
	return __KIT_CHECKLISTS__.includes(component)
		? sourceUrl(`docs/kit/manual-tests/${component}.md`, "ui")
		: undefined;
}
