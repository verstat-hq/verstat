// The limits of the fields, for the schemas and for the forms. They stand apart from the schemas: a
// form that needs a number alone doesn't take zod into its bundle.

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;
export const NAME_MAX_LENGTH = 100;
