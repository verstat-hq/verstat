import { createContext, useContext } from "react";

/**
 * An area of a form: a part of the layout that a person doesn't always see, such as a tab, a step or
 * a collapsed section.
 *
 * A field **is given** its place from here, and doesn't declare it by a prop. A prop would repeat
 * what the nesting of the JSX already says, and part from it when the field moves to another tab.
 */
const FormAreaContext = createContext<string | undefined>(undefined);

export interface FormAreaProps {
	/** The name of the area: the errors of the fields in it are counted under this name */
	id: string;
	children: React.ReactNode;
}

export function FormArea({ id, children }: FormAreaProps): React.ReactElement {
	return <FormAreaContext.Provider value={id}>{children}</FormAreaContext.Provider>;
}

/** The place where a field stands. `undefined` is a layout without areas, and there is nothing wrong. */
export function useFormArea(): string | undefined {
	return useContext(FormAreaContext);
}
