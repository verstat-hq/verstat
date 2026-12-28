---
type: component
description: PhoneInput — a field of a phone number that holds only the national number, gives out E.164, formats the number as it is typed, and picks the country from every country of libphonenumber-js, named in the language of the interface, the product's countries first; with configurePhoneInput, where a product declares its countries, the rules by which the field recognizes a country, and formatPhone, which shows a number outside of the field. Read before you put a phone number into a form or show one, or set up the countries of a product.
---

# PhoneInput

A field of a phone number with a mask that formats it as it is typed (`libphonenumber-js`), and a selector of the country with a search: in a `BottomSheet` in the layout of a phone, in a Radix `Popover` in that of a desktop. The layout mode is that of the environment, `useLayoutMode()`, as for `AppShell`, so the field needs an `EnvironmentProvider` above it, and throws without one: `node_modules/@verstat/ui/docs/environment.md`.

## The main rule

**The field holds only the national significant number.** The selector on the left shows the calling code, and the trunk zero is stripped. So all the ways of writing one number give one state, not several:

```
"0501234567"        → 50 123 4567   🇺🇦 +380
"+380501234567"     → 50 123 4567   🇺🇦 +380
"380501234567"      → 50 123 4567   🇺🇦 +380
"501234567"         → 50 123 4567   🇺🇦 +380
"0 (50) 123-45-67"  → 50 123 4567   🇺🇦 +380
"+48123456789"      → 12 345 67 89  🇵🇱 +48
```

**Out of the component goes E.164** (`+380501234567`) — in `value`, and as the first argument of `onChange`. The formatted string never leaves the component: `zPhoneNumber` of `@verstat/values` rejects it, and that schema is one for the whole system, the one the back end checks with. The mask is a state of the display alone.

Two things follow for a number typed on a keyboard, a character at a time:

- **A leading zero is swallowed**: a number started with `0` leaves the field empty, and the first visible digit comes with the next character. The zero is the trunk prefix, not a part of the significant number; so is the `8` of Kazakhstan or Russia. The country of the selector, if the person chose it by hand, stays.
- **A calling code stands in the field until the first national digit**: `+`, `+4`, `+48` show as they are typed, so that a mistyped code can be corrected, and with the next digit the code moves to the selector. The selector takes the country as soon as the code is complete. While only a code is typed, there is no number: `onChange` gets `""`.

## The countries

The selector lists **every country that `libphonenumber-js` knows**: the kit keeps no list of its own. The name of a country comes from `Intl.DisplayNames` in the language of the interface, the language of `@verstat/i18n`; a country `Intl` can't name shows its code. The flag is the emoji of the two letters of the code.

**The product's countries come first**, in the order it declared them, then all the others by their names in the language of the interface. A product declares them once, at the start of the application, as it does its brand with `configureBrand`:

```ts
import { configurePhoneInput } from "@verstat/ui";

configurePhoneInput({ countries: ["UA", "PL"] });
```

- The first of them is the country of every field without `defaultCountry`.
- A second call replaces the setting.
- A code that `libphonenumber-js` doesn't know throws an error that names the code, in the setting and in `defaultCountry` alike.
- **With neither `defaultCountry` nor the product's countries, the field throws** an error that names both. The kit knows no market, and doesn't start a number with somebody else's country.

It is a setting, not a prop: a product's countries are fixed for the product, like its languages. A field that needs another country, such as the country of a branch, takes it as `defaultCountry`.

The search of the list goes by the name in the language of the interface, by the calling code and by the ISO code.

## How the field recognizes the country

- A number typed or pasted **in the international format**, `+48…`, switches the selector to its country. National digits never switch it. What stands before the plus is ignored, unless it is a digit: a space, a bracket, `tel:`, or the invisible mark that a system puts before a number copied from its contacts.
- A number typed with its code goes on telling the country after the code has moved to the selector, as a pasted one does: `+7` is Russia, and at `+7 701…` the selector switches to Kazakhstan. This lasts until the field is cleared, the person chooses a country by hand, or a value comes from outside.
- The country is the one the number belongs to, as `libphonenumber-js` parses it: `+7 912…` is Russia, `+7 701…` is Kazakhstan.
- Where a calling code is shared by several countries and the digits don't tell the country yet, such as `+7 600…` or an unfinished `+1 212…`, the field takes the country the person chose in the selector by hand, if that country has the code; else its own country, `defaultCountry`, if that country has the code; else the first of the product's countries with that code; else the main country of the code in `libphonenumber-js`: Russia for `+7`, the United States for `+1`. So a person who chose Kazakhstan stays in Kazakhstan at `+7`, and so does a field with `defaultCountry="KZ"`, whatever countries the product declared, until the digits tell another country.
- A country chosen by hand holds until the selector changes otherwise — by the calling code of a number, a cleared field or a value from outside; then the order starts again from the field's own country. A field left empty by a swallowed `0` or `8` is not cleared: the number begun in it belongs to the chosen country.
- A code of no country, such as the non-geographic `+800`, gives no number: the field shows the digits, and `onChange` gets `""`, not a number of the country in the selector.

## Features

- It takes every property of `FormFieldProps` — `label`, `required`, `helperText`, `errorMessage`, `disabled`, `fullWidth` and the others.
- `inputmode="tel"` brings up the numeric keyboard of a phone, and `autocomplete="tel"` lets the browser fill the number in.
- The mask follows the typing, by `libphonenumber-js/min`.
- A cleared field returns the selector to `defaultCountry`: the country belongs to the number, not to the session.
- A change of the country in the selector **keeps the typed digits**, and formats them for the new country.
- The caret stays in place at an edit in the middle of the line.

## Examples

```tsx
import { PhoneInput } from "@verstat/ui";

// 1. A number, in the first of the product's countries by default
<PhoneInput
  label="Phone number"
  required
  value={phone}                       // "+380501234567"
  onChange={(next, meta) => {
    setPhone(next);                   // E.164 too
    console.log(meta.isValid, meta.country);
  }}
/>

// 2. Another country by default
<PhoneInput label="Phone in Poland" defaultCountry="PL" value={phone} onChange={setPhone} />
```

A form that keeps the phone in E.164, as `zPhoneNumber` checks it, needs no conversion: the value of the model comes in as it is, and goes back the same.

## Showing a number

Outside of the field, in a preview, a card or a list, a number is shown by `formatPhone`, in the same groups as in the field:

```tsx
import { formatPhone } from "@verstat/ui";

<a href={`tel:${client.phone}`}>{formatPhone(client.phone)}</a>  // +380 50 123 4567
```

- **It takes E.164,** the form the field gives out and `zPhoneNumber` checks. Anything else comes back as it is: a number without its calling code doesn't say its country, and a guess would show somebody else's number.
- **It is a text for the eye.** A link `tel:`, a request and a comparison take the value itself.
- **A search by a phone** has to find a number however it is grouped. `Select` does. In a search of your own look through both forms, the value and `formatPhone(value)`.

## Properties

| Property | Type | Default | Meaning |
|---|---|---|---|
| `value` | `string` | `""` | The number in **E.164** (`+380501234567`) |
| `onChange` | `(value: string, meta: PhoneInputMeta) => void` | — | The first argument is E.164, not what is on the screen |
| `defaultCountry` | `CountryCode` | the first of the product's countries | The country before input and after the field is cleared, and of a calling code it shares with others until the digits tell the country, unless the person chose another country of that code by hand |
| `placeholder` | `string` | — | None by default: see below |
| `label` | `string` | — | The label of the field |
| `required` | `boolean` | `false` | A required field, `*` |
| `errorMessage` | `string \| string[]` | — | The text of an error, or a list of errors; its presence is the state of error |
| `helperText` | `string` | — | A hint under the field |
| `disabled` | `boolean` | `false` | The disabled state |
| `fullWidth` | `boolean` | `true` | Stretches to the full width |
| `containerClassName` | `string` | — | Classes of the field's wrapper, and the place of its width, such as `w-80`. `className` goes to the field inside |

It takes the other properties of `Input`, except `type` and `leadingIcon`: the selector takes the place of the icon on the left. `CountryCode` is the type of the codes of `libphonenumber-js`, ISO 3166-1 alpha-2 in capitals, such as `"UA"`.

### `PhoneInputMeta`

| Field | Type | Meaning |
|---|---|---|
| `isValid` | `boolean` | Whether the number is complete |
| `country` | `CountryCode` | The country of the selector, or the one recognized from the input |

There is no separate `e164` in `meta`: it is the value itself.

### `configurePhoneInput(config: PhoneInputConfig)`

| Field of `PhoneInputConfig` | Type | Meaning |
|---|---|---|
| `countries` | `readonly CountryCode[]` | The product's countries, in its order: they open the list of the selector, the first of them is the country of a field without `defaultCountry`, and a shared calling code is the first of them with that code, unless the country chosen by hand or the field's own country has it |

## Behavior

- **A value from outside is only shown:** `onChange` isn't called on mount, so a form doesn't take a field the person didn't touch for a changed one.
- **Only the digits that were typed are taken:** the field puts in no area code, even for a country that has one alone, such as Barbados.
- **There is no placeholder by default.** If a hint is needed, pass `placeholder`, without a calling code: the field never holds it.

## A known limit

The validity is counted on the metadata of `libphonenumber-js/min`, which check the length of a number rather than its numbering plan. On an incomplete number, `isValid` can give a false positive: `+48` and 7 digits give `true`. So `isValid` says that a number is possible, not that it exists.
