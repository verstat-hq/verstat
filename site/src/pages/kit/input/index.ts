import { lazy } from "react";
import type { TabPages } from "../../types";

/** The group of input: the actions, the controls and the selectors of the kit. */
export const tabs: TabPages = {
	overview: lazy(() => import("./OverviewPage")),
	button: lazy(() => import("./ButtonStand")),
	"icon-button": lazy(() => import("./IconButtonStand")),
	"floating-toolbar": lazy(() => import("./FloatingToolbarStand")),
	input: lazy(() => import("./InputStand")),
	"number-input": lazy(() => import("./NumberInputStand")),
	"phone-input": lazy(() => import("./PhoneInputStand")),
	textarea: lazy(() => import("./TextareaStand")),
	slider: lazy(() => import("./SliderStand")),
	"range-slider": lazy(() => import("./RangeSliderStand")),
	switch: lazy(() => import("./SwitchStand")),
	"form-section": lazy(() => import("./FormSectionStand")),
	"form-field": lazy(() => import("./FormFieldStand")),
	select: lazy(() => import("./SelectStand")),
	"segmented-control": lazy(() => import("./SegmentedControlStand")),
	// The group and its single item share a tab, as they share a document.
	radio: lazy(() => import("./RadioPage")),
	checkbox: lazy(() => import("./CheckboxPage")),
	"color-picker": lazy(() => import("./ColorPickerStand")),
};
