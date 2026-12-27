let current: string | null = null;

/** Where a front end keeps the token of a foreign API: here in memory, until the page is closed. */
export const token = {
	read: (): string | null => current,
	write: (value: string): void => {
		current = value;
	},
	clear: (): void => {
		current = null;
	},
};
