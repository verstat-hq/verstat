import { ToastProvider } from "@verstat/ui";
import { createContext, useContext, useMemo, useState } from "react";

interface MessagesSettings {
	/** A message shows how much of its time is left. */
	timer: boolean;
	setTimer: (timer: boolean) => void;
}

const MessagesContext = createContext<MessagesSettings>({ timer: true, setTimer: () => {} });

/** The toasts of the application, with their setting from the screen "Look and answer". */
export function Messages({ children }: { children: React.ReactNode }): React.ReactElement {
	const [timer, setTimer] = useState(true);
	const settings = useMemo(() => ({ timer, setTimer }), [timer]);

	return (
		<MessagesContext value={settings}>
			<ToastProvider timer={timer}>{children}</ToastProvider>
		</MessagesContext>
	);
}

export const useMessagesSettings = (): MessagesSettings => useContext(MessagesContext);
