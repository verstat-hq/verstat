/** Moves the focus to the first field with an error, once the errors are drawn. */
export function focusFirstError(form: HTMLElement | null): void {
	requestAnimationFrame(() => {
		form?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
	});
}
