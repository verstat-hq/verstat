import { useTranslation } from "@verstat/i18n";
import { TriangleAlert } from "lucide-react";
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
 * Component
 * ================================ */

/**
 * FormShell — the adaptive container of a form: `DialogShell` with two differences for
 * forms.
 *
 * - `persistent` is `true` by default — forms don't close by accident;
 * - `error` — an alert about a failed submission at the bottom of the content.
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

	// The alert goes last in the content: the bottom of the scrolling area is "above the
	// buttons" on a modal and on a sheet alike.
	return (
		<DialogShell persistent={persistent} {...props}>
			{children}
			{error && (
				<Alert variant="error" className="mt-4" icon={<TriangleAlert className="size-4" />}>
					<AlertTitle>{t("formShell.submitFailed.title")}</AlertTitle>
					<AlertDescription>{t("formShell.submitFailed.text")}</AlertDescription>
				</Alert>
			)}
		</DialogShell>
	);
}
