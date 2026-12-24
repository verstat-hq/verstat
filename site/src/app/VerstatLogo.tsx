import type { BrandLogo } from "@verstat/ui";
import logoLight from "../../../docs/logo/verstat-logo.svg?inline";
// The files of the logo have one place in the repository, docs/logo/, which the README shows too.
// `inline` puts them into the code: the logo is there with the first paint, and needs no address.
import logoDark from "../../../docs/logo/verstat-logo-dark.svg?inline";
import markLight from "../../../docs/logo/verstat-mark.svg?inline";
import markDark from "../../../docs/logo/verstat-mark-dark.svg?inline";

/** A drawing from its file. The alt is empty: `Logo` of the kit gives the name. */
function Drawing({ src, className }: { src: string; className?: string }): React.ReactElement {
	return <img src={src} alt="" draggable={false} className={className} />;
}

/** The logo of Verstat, the full and the compact one, for each theme: docs/decisions/0057-logo.md. */
export const verstatLogo: BrandLogo = {
	full: {
		light: (props) => <Drawing src={logoLight} {...props} />,
		dark: (props) => <Drawing src={logoDark} {...props} />,
	},
	compact: {
		light: (props) => <Drawing src={markLight} {...props} />,
		dark: (props) => <Drawing src={markDark} {...props} />,
	},
};
