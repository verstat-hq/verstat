import { lazy } from "react";
import type { TabPages } from "../../types";

const pending = lazy(() => import("../../PendingPage"));

/** The group of input: the actions, the controls and the selectors of the kit. */
export const tabs: TabPages = {
	overview: pending,
	button: pending,
	"icon-button": pending,
	"floating-toolbar": pending,
	input: pending,
	"number-input": pending,
	"phone-input": pending,
	textarea: pending,
	slider: pending,
	"range-slider": pending,
	switch: pending,
	"form-section": pending,
	"form-field": pending,
	select: pending,
	"segmented-control": pending,
	radio: pending,
	checkbox: pending,
	"color-picker": pending,
};
