import { useTranslation } from "@verstat/i18n";
import { forwardRef } from "react";
import { Logo } from "../../primitives/display/Logo/index.js";
import { LoadingBar } from "../../primitives/display/Skeleton/index.js";
import { cn } from "../../utils/cn.js";

export interface StartScreenProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
	/** What stands in the middle. By default, `Logo` with the brand of the product. */
	logo?: React.ReactNode;
}

/**
 * StartScreen — an application that is opening and can't show anything yet: who has signed in is being
 * asked, or the first part of the code is on its way. The logo, and after 200 ms a line under it.
 *
 * It is for the start alone. A screen whose records are being read has its own shape in place of them.
 */
export const StartScreen = forwardRef<HTMLElement, StartScreenProps>(
	({ logo = <Logo size="lg" />, className, ...props }, ref) => {
		const { t } = useTranslation("ui");

		return (
			<main
				ref={ref}
				className={cn(
					"flex min-h-dvh flex-col items-center justify-center gap-5 bg-ground p-4",
					className,
				)}
				{...props}
			>
				{logo}
				<LoadingBar className="w-32 rounded-pill" />
				<p role="status" className="sr-only">
					{t("startScreen.loading")}
				</p>
			</main>
		);
	},
);

StartScreen.displayName = "StartScreen";
