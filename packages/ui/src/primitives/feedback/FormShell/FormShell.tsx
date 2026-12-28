import { useTranslation } from "@verstat/i18n";
import { TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { Alert, AlertDescription, AlertTitle } from "../../display/Alert/index.js";
import { DialogShell, type DialogShellProps } from "../DialogShell/index.js";

/* ================================
 * Types
 * ================================ */

export interface FormShellProps extends DialogShellProps {
	/**
	 * Persistent mode: blocks accidental closing.
	 * By default `true`: forms don't close by accident. Then only its actions lead out of the form:
	 * give it one that leaves without saving, such as `secondaryAction` with "Cancel".
	 */
	persistent?: boolean;
	/**
	 * The submission failed for a reason **not tied to a field**: the network, the
	 * permissions, a failure of the server.
	 *
	 * Shown as an alert at the bottom of the content, above the buttons, and it **doesn't go
	 * away by itself**. A toast doesn't suit here: it goes away after a few seconds, while the
	 * person is looking at the fields at that moment, and there is no way back to a message
	 * that is gone.
	 *
	 * The place is the shell, not every form: otherwise the same alert would be copied into a
	 * dozen files and would drift apart in the first of them. The shell knows where the bottom
	 * of its content is, and that is exactly its job.
	 *
	 * The text is common and lives in the `ui` dictionary: the error code of the server tells
	 * the user nothing, and one thing needs saying — what was entered is intact, and the
	 * attempt can be repeated.
	 */
	error?: Error | null;
}

/* ================================
 * Enter
 * ================================ */

/** The fields of one line of text. In the others Enter has a meaning of its own, or none. */
const LINE_TYPES = new Set(["text", "email", "password", "tel", "url", "search", "number"]);

/**
 * Whether Enter was pressed to save. Not where it means something else: a key the field has taken for
 * itself by `preventDefault`, a word that is being composed, a field that opens a panel, or a panel of a
 * field, whose events come here through React while it stands elsewhere. A `<form>` of the caller's own
 * answers Enter by itself.
 */
function isSavedByEnter(event: React.KeyboardEvent<HTMLElement>): boolean {
	if (event.key !== "Enter" || event.defaultPrevented || event.repeat) return false;
	if (event.nativeEvent.isComposing) return false;
	if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return false;
	const field = event.target;
	return (
		field instanceof HTMLInputElement &&
		event.currentTarget.contains(field) &&
		LINE_TYPES.has(field.type) &&
		!field.readOnly &&
		!field.form
	);
}

/* ================================
 * Component
 * ================================ */

/**
 * FormShell — the adaptive container of a form: `DialogShell` with three differences for
 * forms.
 *
 * - `persistent` is `true` by default — forms don't close by accident;
 * - `error` — an alert about a failed submission at the bottom of the content;
 * - Enter in a field does what `primaryAction` does, as in a form of the browser.
 *
 * The choice between `Modal` and `BottomSheet` is made by `DialogShell`.
 *
 * @example
 * const editForm = useOverlayState<string>();
 *
 * {editForm.canRender && (
 *   <FormShell
 *     open={editForm.isActive}
 *     onClose={editForm.close}
 *     onExited={editForm.onExited}
 *     title="Edit the record"
 *     primaryAction={{ label: "Save", onClick: handleSave }}
 *     secondaryAction={{ label: "Cancel", onClick: editForm.close }}
 *   >
 *     <RecordForm recordId={editForm.data!} />
 *   </FormShell>
 * )}
 */
export function FormShell({
	persistent = true,
	error,
	children,
	...props
}: FormShellProps): React.ReactElement {
	const { t } = useTranslation("ui");

	// The action of the last render: a field may settle its value on the same Enter, and what is saved
	// is what it has settled.
	const primaryAction = useRef(props.primaryAction);
	useEffect(() => {
		primaryAction.current = props.primaryAction;
	});

	function saveByEnter(event: React.KeyboardEvent<HTMLElement>): void {
		// The actions of the caller's own come in place of the shortcuts.
		if (props.actions || !props.primaryAction || !isSavedByEnter(event)) return;
		event.preventDefault();
		setTimeout(() => {
			const action = primaryAction.current;
			if (action && !action.disabled && !action.loading) action.onClick();
		});
	}

	// The alert goes last in the content: the bottom of the scrolling area is "above the
	// buttons" on a modal and on a sheet alike.
	return (
		<DialogShell persistent={persistent} {...props}>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: it hears the keys of the fields in it, and is no control */}
			<div className="contents" onKeyDown={saveByEnter}>
				{children}
			</div>
			{error && (
				<Alert variant="error" className="mt-4" icon={<TriangleAlert className="size-4" />}>
					<AlertTitle>{t("formShell.submitFailed.title")}</AlertTitle>
					<AlertDescription>{t("formShell.submitFailed.text")}</AlertDescription>
				</Alert>
			)}
		</DialogShell>
	);
}
