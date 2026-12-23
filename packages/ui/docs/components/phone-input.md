---
type: component
description: PhoneInput — a field of a phone number that holds only the national number, gives out E.164, formats the number as it is typed, and picks the country from every country of libphonenumber-js, named in the language of the interface, the product's countries first; with configurePhoneInput, where a product declares its countries, and the rules by which the field recognizes a country. Read before you put a phone number into a form, or set up the countries of a product.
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

Why a setting and not a prop: the field is drawn deep inside the forms of other packages, where a prop would have to be passed through each of them, and a provider would be one more wrapper to forget. A product's countries are fixed for the product, like its languages. A field that needs another country, such as the country of a tenant, takes it as `defaultCountry` in place.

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

It takes the other properties of `Input`, except `type` and `leadingIcon`: the selector takes the place of the icon on the left. `CountryCode` is the type of the codes of `libphonenumber-js`, ISO 3166-1 alpha-2 in capitals, such as `"UA"`.

### `PhoneInputMeta`

| Field | Type | Meaning |
|---|---|---|
| `isValid` | `boolean` | Whether the number is complete |
| `country` | `CountryCode` | The country of the selector, or the one recognized from the input |

There is no separate `e164` in `meta`: it would repeat `value`, and two names for one value inevitably drift apart.

### `configurePhoneInput(config: PhoneInputConfig)`

| Field of `PhoneInputConfig` | Type | Meaning |
|---|---|---|
| `countries` | `readonly CountryCode[]` | The product's countries, in its order: they open the list of the selector, the first of them is the country of a field without `defaultCountry`, and a shared calling code is the first of them with that code, unless the country chosen by hand or the field's own country has it |

## Decisions the code doesn't show

**Why `value` is E.164, not what is on the screen.** The formatted string (`050 123 4567`) doesn't pass `zPhoneNumber` (`/^\+?[0-9]{7,15}$/`): spaces are not allowed. While the component gave out the mask, a phone couldn't be saved in any form. The schema is not to be loosened: it is one for the whole system, and the back end checks with it, so it is the control that brings the value to its form.

**Why `onChange` isn't called on mount.** The component normalizes a value from the parent only for the display, and stays silent. Otherwise the form would get into its diff a field the user didn't touch — the same class of error as with derived values.

**Why the caret is carried by the number of digits, not by the index of a character.** Formatting moves the separators, and after it the index of a character points somewhere other than where the user was looking. The digits left of the caret are counted, and the caret is put after the same digit.

**Why an area code is not put in by itself.** For a country with one area code, such as Barbados, `libphonenumber-js` takes any national digits for a local number and puts the area code before them, so the first typed `2` became `2462`, and the rest of the number went after it. The field takes only the digits that were typed.

**Why the room for the selector is measured, not set by a class.** Calling codes differ in length (`+1` against `+995`), and any fixed value either cuts a long code or leaves a hole after a short one. `ResizeObserver` measures the width of the button.

**Why there is no placeholder by default.** The former one (`+380 (67) 123-45-67`) showed a calling code together with the number, which the field never does. There is nothing to generate an example for the chosen country with: libphonenumber formats only the digits that fall into its numbering plan, and arbitrary ones come back ungrouped — the hint would turn into a made-up number. If a hint is needed, pass `placeholder` explicitly.

## A known limit

The validity is counted on the metadata of `libphonenumber-js/min`, which check the length of a number rather than its numbering plan. On an incomplete number, `isValid` can give a false positive: `+48` and 7 digits give `true`. A strict check needs the bundle `/mobile` or `/max`; no decision to change the metadata has been made.
