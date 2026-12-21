import { useCallback, useRef, useState } from "react";

/* ================================
 * Types
 * ================================ */

export interface OverlayStateResult<TData = undefined> {
	/** Logically open (passed as `open` to Modal/BottomSheet/FormShell) */
	isActive: boolean;
	/** The DOM is still alive: use it to render the component by condition */
	canRender: boolean;
	/** The data passed to open(). `undefined` while not open */
	data: TData | undefined;
	/** Opens the overlay. With TData=undefined it is called without an argument */
	open: TData extends undefined ? () => void : (data: TData) => void;
	/** Starts the closing: isActive → false, canRender still true (the animation plays) */
	close: () => void;
	/** Pass it to the prop `onExited` of the overlay: ends the lifecycle, canRender → false */
	onExited: () => void;
}

/* ================================
 * The hook
 * ================================ */

/**
 * The lifecycle of an overlay, with its exit animation.
 *
 * The problem: a naive `{data && <Form data={data} />}` kills the exit animation — React removes
 * the component from the DOM at once when data=null.
 *
 * `useOverlayState` splits "logically open" (`isActive`) from "the DOM is still alive" (`canRender`):
 *
 * ```
 * open(data)  → isActive=true,  canRender=true   // the overlay is visible
 * close()     → isActive=false, canRender=true    // the closing animation plays
 * onExited()  → isActive=false, canRender=false   // unmounting
 * ```
 *
 * @template TData — the type of the data passed on opening (e.g. recordId: string)
 *
 * @example
 * // Without data (plain opening and closing)
 * const createForm = useOverlayState();
 *
 * {createForm.canRender && (
 *   <FormShell open={createForm.isActive} onClose={createForm.close} onExited={createForm.onExited}>
 *     <CreateRecordForm />
 *   </FormShell>
 * )}
 *
 * <Button onClick={createForm.open}>Create</Button>
 *
 * @example
 * // With data (editing by ID)
 * const editForm = useOverlayState<string>();
 *
 * {editForm.canRender && (
 *   <FormShell open={editForm.isActive} onClose={editForm.close} onExited={editForm.onExited}>
 *     <EditRecordForm recordId={editForm.data!} />
 *   </FormShell>
 * )}
 *
 * <Button onClick={() => editForm.open(record.id)}>Edit</Button>
 */
export function useOverlayState<TData = undefined>(): OverlayStateResult<TData> {
	const [isActive, setIsActive] = useState(false);
	const [canRender, setCanRender] = useState(false);
	const [data, setData] = useState<TData | undefined>(undefined);

	// Keeps onExited from running twice
	const exitedCalledRef = useRef(false);

	const open = useCallback((openData?: TData) => {
		setData(openData as TData);
		setCanRender(true);
		setIsActive(true);
		exitedCalledRef.current = false;
	}, []) as OverlayStateResult<TData>["open"];

	const close = useCallback(() => {
		setIsActive(false);
		// canRender stays true: the closing animation plays
	}, []);

	const onExited = useCallback(() => {
		if (exitedCalledRef.current) return;
		exitedCalledRef.current = true;
		setCanRender(false);
		setData(undefined);
	}, []);

	return { isActive, canRender, data, open, close, onExited };
}
