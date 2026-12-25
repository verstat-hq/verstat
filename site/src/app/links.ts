import { buildRoot, sourceUrl } from "./site";
import { DEMO_PATH } from "./structure";

/** The document of a component of the kit, as this build has it. */
export function componentDocument(component: string): string {
	return sourceUrl(`packages/ui/docs/components/${component}.md`);
}

/** The checklist of manual testing of a component, if it has one, as this build has it. */
export function componentChecklist(component: string): string | undefined {
	return __KIT_CHECKLISTS__.includes(component)
		? sourceUrl(`docs/kit/manual-tests/${component}.md`)
		: undefined;
}

/**
 * The demo of the kit in this build. In development it has a server of its own, which
 * `pnpm --filter verstat-demo dev` starts.
 */
export function demoUrl(): string {
	return import.meta.env.DEV ? "http://localhost:5190/" : `${buildRoot()}${DEMO_PATH.slice(1)}/`;
}
