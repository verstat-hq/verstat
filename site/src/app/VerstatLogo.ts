import type { BrandLogo } from "@verstat/ui";
import logoLight from "../../../docs/logo/verstat-logo.svg?inline";
// The files of the logo have one place in the repository, docs/logo/, which the README shows too.
// `inline` puts them into the code: the logo is there with the first paint, and needs no address.
import logoDark from "../../../docs/logo/verstat-logo-dark.svg?inline";
import markLight from "../../../docs/logo/verstat-mark.svg?inline";
import markDark from "../../../docs/logo/verstat-mark-dark.svg?inline";

/** The logo of Verstat, the full and the compact one, for each theme: docs/decisions/0057-logo.md. */
export const verstatLogo: BrandLogo = {
	full: { light: logoLight, dark: logoDark },
	compact: { light: markLight, dark: markDark },
};
