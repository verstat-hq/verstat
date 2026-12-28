import { useTranslation } from "@verstat/i18n";
import {
	type ChoiceState,
	type ChoiceValue,
	type SelectAction,
	useOverlayState,
} from "@verstat/ui";
import { Plus } from "@verstat/ui/icons";
import { type ComponentType, Suspense, useRef } from "react";
import { useOptionalEntityFormContext } from "../entity-form/Field.js";

/** What a form of creation has to take to be opened from a select. */
export interface QuickCreateFormProps<T> {
	/**
	 * The record is saved: the form gives it and is done.
	 *
	 * The name is that of any form of an entity, `onSaved` and not `onCreated`: an ordinary form goes
	 * here, and a second name of one callback would split its contract in two.
	 */
	onSaved: (saved: T) => void;
	/**
	 * The form is closed without saving. `changed` says whether anything inside it was changed: a form
	 * of creation usually gives `false`, but where child records were changed in it, the list of the
	 * select is out of date too.
	 */
	onClose: (changed: boolean) => void;
	/** Whether the window of the form is open: at a closing it plays its animation. */
	open: boolean;
	/** The animation of the closing is over, and the form may be taken away. */
	onExited: () => void;
}

export interface QuickCreateOptions<T extends { id: string }> {
	/** Whether to show the button at all: the prop `creatable` of the select. */
	enabled: boolean;

	/**
	 * The form of creation. It is declared in the module of the select, usually by `lazy()`, so that its
	 * code is loaded at a press and not when the field is mounted.
	 *
	 * The form is whole by itself: what it is called and which window it is in is its own business.
	 */
	Form: ComponentType<QuickCreateFormProps<T>>;

	/** Read the list of the select again: after a creation the truth is with the server. */
	reload: () => Promise<unknown>;

	/** The value of the select and the way to change it, as the field has them. */
	value?: ChoiceState;
	multiple?: boolean;
	// biome-ignore lint/suspicious/noExplicitAny: that is the signature of onChange of the kit
	onChange?: (value: any) => void;
}

/**
 * What the hook gives. A type and not an interface: it has no public name, and an application that
 * exports a hook over this one would fail to build its declarations (TS2883). TypeScript writes a
 * type out where it can't name it, and an interface it can't.
 */
type QuickCreate = {
	/** The action for the `Select` of the kit; `undefined` when a creation is off. */
	action: SelectAction | undefined;
	/** The form, when it is open; it is drawn next to the field. */
	formNode: React.ReactNode;
};

/**
 * Creating a record without leaving the field: one behavior for every select of an entity.
 *
 * It is here because these are **rules**: after a creation the list is read again, what was created
 * goes to `onChange` at once, and in a choice of several it is **added** to what is chosen, and
 * doesn't replace it. Copied into every select, the rules would part one day, in silence.
 *
 * Reading the list isn't here: it is an effect of three lines, and the hook of the entity has to stay
 * in sight in its select.
 */
export function useQuickCreate<T extends { id: string }>({
	enabled,
	Form,
	reload,
	value,
	multiple,
	onChange,
}: QuickCreateOptions<T>): QuickCreate {
	const { t } = useTranslation("forms");
	const overlay = useOverlayState();
	// The form the select stands in. A record created here is there even if that form is closed without
	// saving: at its closing it gives `changed`, and the screen behind reads its data again. Outside a
	// form there is nobody to tell.
	const enclosingForm = useOptionalEntityFormContext();

	// The choice as it is when the list has been read: while that goes on, a person may choose one more,
	// and the choice of the moment of saving would take it away.
	const field = useRef({ value, multiple, onChange });
	field.current = { value, multiple, onChange };

	function choose(id: string): void {
		const { value, multiple, onChange } = field.current;
		if (multiple || Array.isArray(value)) {
			const current: readonly ChoiceValue[] = Array.isArray(value) ? value : [];
			onChange?.([...current, id]);
		} else {
			onChange?.(id);
		}
	}

	async function handleCreated(created: T): Promise<void> {
		overlay.close();
		enclosingForm?.notifyNestedChange();
		try {
			await reload();
		} finally {
			// The record is there, whether its list could be read again or not.
			choose(created.id);
		}
	}

	return {
		action: enabled
			? {
					icon: <Plus size={16} />,
					// The name for a screen reader. It is one for all the selects: the field next to the button has
					// a label, and there is no need to name the entity twice.
					label: t("quickCreate.action"),
					onClick: () => overlay.open(),
				}
			: undefined,
		formNode: overlay.canRender ? (
			<Suspense fallback={null}>
				<Form
					open={overlay.isActive}
					onExited={overlay.onExited}
					onSaved={handleCreated}
					onClose={(changed) => {
						overlay.close();
						// Nothing was created, but something inside the form was changed: the list of the select is
						// out of date anyway, and the form around is changed.
						if (changed) {
							enclosingForm?.notifyNestedChange();
							void reload();
						}
					}}
				/>
			</Suspense>
		) : null,
	};
}
