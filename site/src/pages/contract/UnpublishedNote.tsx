import { UnpublishedNote as PackageNote } from "../../article/UnpublishedNote";

/** The line at the top of the pages of the contract while it isn't on npm. */
export function UnpublishedNote(): React.ReactElement | null {
	return <PackageNote packageName="contract" />;
}
