/**
 * The semantic tag of a value type: a schema carries it in `.meta({ domain })`, and it reaches
 * `z.toJSONSchema` next to `type` and `format`.
 *
 * Why: once their representations are canonical, half of the value types are plain strings
 * (`zPrice`, `zIsoDuration`, `zPhoneNumber`), and by the JSON schema alone they can't be told from
 * one another or from any text. The tag gives that back. The package says what the value is — a
 * property of the type itself, like `format: "uuid"` — and the application decides how to draw it,
 * with its own map from `domain` to a control. So the tag holds meaning only, never presentation:
 * `control: "textarea"` is a decision of the interface and has no place here.
 *
 * An enum rather than a string literal at each place, so that the whole list is seen at once.
 */
export enum DomainTag {
	/** The decimal string of a price (`zPrice`). */
	Money = "money",
	/** An ISO 8601 duration (`zIsoDuration`). */
	Duration = "duration",
	/** A phone number in international form (`zPhoneNumber`). */
	Phone = "phone",
	/** A mass in kilograms (`zWeightKg`): the unit is in the tag itself. */
	WeightKg = "weightKg",
	/** A color in hex (`zHexColor`). */
	Color = "color",
}
