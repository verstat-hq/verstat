import { useTranslation } from "@verstat/i18n";
import { useTheme } from "@verstat/ui";
import { useEffect, useRef } from "react";
import { applyBrand } from "#kit-look";
import { type FrameState, onSet, report } from "../bridge";
import { useHash } from "../route";

/**
 * Keeps this application and the frame around it alike: takes the theme, the language, the color and
 * the screen from the frame, and tells it what a person has changed here. Without a frame it is silent.
 */
export function FrameLink(): null {
	const { theme, setTheme } = useTheme();
	const { i18n } = useTranslation();
	const hash = useHash();
	const language = i18n.language;
	// What the frame has said last: only a difference from it is news.
	const known = useRef<Partial<FrameState>>({});

	useEffect(() => {
		const off = onSet((state) => {
			known.current = state;
			setTheme(state.theme);
			applyBrand(state.brand);
			if (state.language !== i18n.language) void i18n.changeLanguage(state.language);
			if (state.hash !== window.location.hash) window.location.hash = state.hash;
		});
		report({ ready: true, state: {} });
		return off;
	}, [setTheme, i18n]);

	useEffect(() => {
		const news: Partial<FrameState> = {};
		if (known.current.theme && known.current.theme !== theme) news.theme = theme;
		if (known.current.language && known.current.language !== language) news.language = language;
		if (known.current.hash && known.current.hash !== hash) news.hash = hash;
		if (Object.keys(news).length === 0) return;
		known.current = { ...known.current, ...news };
		report({ state: news });
	}, [theme, language, hash]);

	return null;
}
