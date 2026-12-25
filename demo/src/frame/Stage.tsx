import { useTranslation } from "@verstat/i18n";
import { cn } from "@verstat/ui";
import { useState } from "react";
import type { Device } from "./Frame";

export interface StageProps {
	device: Device;
	/** The screen the application opens with. */
	hash: string;
	frame: React.Ref<HTMLIFrameElement>;
}

/** The application in a frame of its own, which has the width of a phone or of the whole window. */
export function Stage({ device, hash, frame }: StageProps): React.ReactElement {
	const { t } = useTranslation("frame");
	// The address is given once: after that the application goes by messages, and isn't loaded anew.
	const [start] = useState(hash);
	const isPhone = device === "phone";

	return (
		<main className={cn("flex min-h-0 flex-1 items-center justify-center", isPhone && "p-4")}>
			<iframe
				ref={frame}
				title={t("application")}
				src={`./app.html${start}`}
				className={cn(
					"size-full border-0",
					isPhone && "max-h-[844px] w-[390px] rounded-container shadow-window",
				)}
			/>
		</main>
	);
}
