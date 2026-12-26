import { configureSkeleton, type SkeletonMotion } from "@verstat/ui";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/**
 * What the records are like: they come as from a server, or are held at one of the states a screen has
 * besides them, so that one can look at it. The page around the application chooses.
 */
export const DATA_MODES = ["live", "loading", "again", "empty", "failed"] as const;
export type DataMode = (typeof DATA_MODES)[number];

/** How long the server that isn't there takes to answer, ms. */
const ANSWER = 700;

interface RecordsState {
	mode: DataMode;
	setMode: (mode: DataMode) => void;
	/** What the screens have read: one that isn't here hasn't been opened yet. */
	screens: Readonly<Record<string, "loading" | "again" | "ready">>;
	/** Reads the records of a screen; `share` is that of the usual time. */
	read: (screen: string, share: number) => void;
	/** Goes back to the server, as if nothing had been read. */
	startOver: () => void;
	motion: SkeletonMotion;
	setMotion: (motion: SkeletonMotion) => void;
}

const RecordsContext = createContext<RecordsState | null>(null);

/** Reading the records, as an application with a server would: the data themselves are in the store. */
export function RecordsProvider({ children }: { children: React.ReactNode }): React.ReactElement {
	const [mode, setMode] = useState<DataMode>("live");
	const [screens, setScreens] = useState<RecordsState["screens"]>({});
	const [motion, setMotion] = useState<SkeletonMotion>("breathe");

	const read = useCallback((screen: string, share: number) => {
		setScreens((now) => ({ ...now, [screen]: now[screen] === "ready" ? "again" : "loading" }));
		setTimeout(() => setScreens((now) => ({ ...now, [screen]: "ready" })), ANSWER * share);
	}, []);

	const value = useMemo<RecordsState>(
		() => ({
			mode,
			setMode,
			screens,
			read,
			startOver: () => {
				setMode("live");
				setScreens({});
			},
			motion,
			setMotion: (next) => {
				configureSkeleton({ motion: next });
				setMotion(next);
			},
		}),
		[mode, screens, read, motion],
	);
	return <RecordsContext value={value}>{children}</RecordsContext>;
}

export function useRecordsState(): RecordsState {
	const state = useContext(RecordsContext);
	if (!state) throw new Error("useRecordsState is called outside of RecordsProvider");
	return state;
}

export interface Records {
	/** Being read, for the first time or again. */
	isLoading: boolean;
	/** For the first time: there is nothing to show yet. */
	isFirst: boolean;
	/** Again: what is shown stays. */
	isAgain: boolean;
	/** There are none at all, whatever is asked for. */
	isEmpty: boolean;
	isFailed: boolean;
	/** They are here, though none may fit what is asked for. */
	hasRows: boolean;
	reload: () => void;
	/** After a failure. */
	retry: () => void;
}

/** The records of one screen, read when it is opened for the first time. */
export function useRecords(screen: string, share = 1): Records {
	const { mode, screens, read, startOver } = useRecordsState();
	const known = screens[screen];
	const isLive = mode === "live";

	useEffect(() => {
		if (isLive && known === undefined) read(screen, share);
	}, [isLive, known, read, screen, share]);

	return useMemo(() => {
		const isFirst = mode === "loading" || (isLive && (known ?? "loading") === "loading");
		const isAgain = mode === "again" || (isLive && known === "again");
		return {
			isFirst,
			isAgain,
			isLoading: isFirst || isAgain,
			isEmpty: mode === "empty",
			isFailed: mode === "failed",
			hasRows: isAgain || (isLive && known === "ready"),
			reload: () => read(screen, share),
			retry: startOver,
		};
	}, [mode, isLive, known, read, startOver, screen, share]);
}
