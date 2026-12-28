import { DataKeyProvider } from "@verstat/api-client";
import { useWorkshop } from "../../dataset/demo/workshop-server";
import { Root } from "../../dataset/samples/Root";
import { RepairCollection } from "../samples/RepairCollection";
import { LiveSettings } from "./LiveSettings";

/**
 * A whole collection, the screen itself and not an example in a text: its table takes the height of
 * the window, as in a product. What is above it stands for the server.
 *
 * Another workshop is another owner of the data, and the screens below learn of it by the key.
 */
export default function LivePage(): React.ReactElement {
	const { size } = useWorkshop();

	return (
		<Root>
			<div data-live="true" className="flex min-h-0 flex-1 flex-col gap-4">
				<LiveSettings />
				<DataKeyProvider value={String(size)}>
					<RepairCollection />
				</DataKeyProvider>
			</div>
		</Root>
	);
}
