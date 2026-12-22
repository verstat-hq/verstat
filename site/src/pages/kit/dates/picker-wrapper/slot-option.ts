/**
 * An option of a time in the panel of the showcase.
 *
 * A `type`, not an `interface`: the selectors of the kit need an index signature of an item
 * (`T extends Record<string, unknown>`), and an interface doesn't give one.
 */
export type SlotOption = { id: string; label: string };
