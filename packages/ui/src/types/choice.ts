/** The value of one option: of `Select`, `SegmentedControl` and `RadioGroup`. */
export type ChoiceValue = string | number;

/** What `value` of a choice may be: an option, several of them, or nothing chosen. */
export type ChoiceState = ChoiceValue | readonly ChoiceValue[] | null | undefined;

/** One option of a state: `Status` of `Status | null` and of `Status[]`. A state of nothing alone knows none. */
type OptionOf<TState> = [NonNullable<Flat<TState>>] extends [never]
	? ChoiceValue
	: NonNullable<Flat<TState>>;
type Flat<TState> = TState extends readonly (infer TOption)[] ? TOption : TState;

/**
 * What `onChange` of a choice gives, by the state it is given and by its two switches:
 *
 * - an array for a multiple choice, by `multiple` or by an array in `value`;
 * - one option otherwise, and `null` beside it only where the choice can be reset, by `clearable`.
 *
 * A switch that isn't known, `boolean`, gives both.
 */
export type Chosen<
	TState extends ChoiceState,
	TMultiple extends boolean,
	TClearable extends boolean,
> = [TMultiple] extends [true]
	? OptionOf<TState>[]
	:
			| (true extends TMultiple ? OptionOf<TState>[] : never)
			| ([Extract<TState, readonly unknown[]>] extends [never] ? never : OptionOf<TState>[])
			| ([Exclude<TState, readonly unknown[]>] extends [never]
					? never
					: OptionOf<TState> | (true extends TClearable ? null : never));

/** What the components call inside, where the types of the state are erased. */
export type EmitChoice = (value: ChoiceValue | ChoiceValue[] | null) => void;
