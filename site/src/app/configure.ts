import { configureBrand, configureLanguageToggle, configurePhoneInput } from "@verstat/ui";
import { verstatLogo } from "./VerstatLogo";
import { VerstatMark } from "./VerstatMark";

// What a product declares where its front end starts, and the site declares as a product does
// (node_modules/@verstat/ui/docs/install.md). It is imported in main.tsx before i18n: the key under
// which the detector keeps the chosen language is made of the prefix of the brand.

configureBrand({
	// The packages hold no brand: the site brings the name and the logo of Verstat as a product
	// brings its own.
	name: "Verstat",
	logo: verstatLogo,
	// Only for the stand of `Logo`, which shows a composed logo beside the drawn one.
	mark: VerstatMark,
	// The prefix of the keys of localStorage, the theme and the language among them. The builds of
	// all versions share their origin, so a choice made in one holds in the others.
	storagePrefix: "verstat",
});

// The countries of the stands of phones: the field throws without its countries.
configurePhoneInput({ countries: ["UA", "PL", "DE", "GB", "US"] });

// The short label of Ukrainian on the button of the language, as the products write it.
configureLanguageToggle({ shortLabels: { uk: "UA" } });
