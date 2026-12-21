import { createContext, useContext, useId, useMemo, useState } from "react";
import { cn } from "../../../utils/cn.js";
import { tabButtonId, tabPanelId } from "../Tabs/ids.js";
import { type TabItem, Tabs, type TabsProps, type TabValue } from "../Tabs/index.js";

/* ================================
 * Context
 * ================================ */

interface TabViewContextValue {
	activeValue: TabValue;
	baseId: string;
	knownIds: ReadonlySet<TabValue>;
}

const TabViewContext = createContext<TabViewContextValue | null>(null);

/* ================================
 * Types
 * ================================ */

export interface TabViewProps extends Omit<TabsProps, "baseId" | "id" | "className"> {
	/** The panels: a `<TabView.Panel id="…">` for each item of `items` */
	children: React.ReactNode;
	/** Extra CSS classes of the outer container */
	className?: string;
	/** Extra CSS classes of the container of the panels */
	panelsClassName?: string;
}

/* ================================
 * The component
 * ================================ */

/**
 * TabView — tabs together with their content: a `Tabs` strip plus the panels.
 *
 * **The panels are all mounted at once**, and the inactive ones are hidden with `hidden`.
 * The reason is not the speed of rendering but the meaning of the data: a field of a form
 * registers when it mounts, and unmounting a panel would silently take an edit on the next
 * tab out of the body of the request, and a required field out of the check on the client.
 * Being hidden is not being left out.
 *
 * `hidden` is chosen over `visibility` and `opacity` not only because it hides: the content
 * drops out of the tab order and out of the search on the page.
 *
 * Heavy content gets `mount="lazy"`: the panel renders it when the tab is first opened and
 * doesn't unmount it after that. A child list is self-contained (it got the id of its parent
 * and goes on by itself): it has no reason to go to the network before its tab is opened,
 * nor to reload on every return.
 *
 * @example
 * <TabView items={items} defaultValue="main">
 *   <TabView.Panel id="main"><Field name="firstName" /></TabView.Panel>
 *   <TabView.Panel id="history" mount="lazy"><HistoryList recordId={id} /></TabView.Panel>
 * </TabView>
 */
export function TabView({
	items,
	value: controlledValue,
	defaultValue,
	onChange,
	children,
	className,
	panelsClassName,
	...tabsProps
}: TabViewProps): React.ReactElement {
	const baseId = useId();

	const [uncontrolledValue, setUncontrolledValue] = useState<TabValue>(
		defaultValue ?? items[0]?.id ?? "",
	);
	const activeValue = controlledValue !== undefined ? controlledValue : uncontrolledValue;

	// The component keeps the active tab itself rather than asking the strip: it decides by
	// it which panel is shown, and in the uncontrolled mode there is no one to ask.
	const handleChange = (next: TabValue, item: TabItem) => {
		if (controlledValue === undefined) setUncontrolledValue(next);
		onChange?.(next, item);
	};

	const context = useMemo<TabViewContextValue>(
		() => ({
			activeValue,
			baseId,
			knownIds: new Set(items.map((item) => item.id)),
		}),
		[activeValue, baseId, items],
	);

	return (
		<div className={cn("flex flex-col gap-4", className)}>
			<Tabs
				{...tabsProps}
				items={items}
				value={activeValue}
				onChange={handleChange}
				baseId={baseId}
			/>
			<div className={panelsClassName}>
				<TabViewContext.Provider value={context}>{children}</TabViewContext.Provider>
			</div>
		</div>
	);
}

TabView.displayName = "TabView";

/* ================================
 * The Panel subcomponent
 * ================================ */

export interface TabViewPanelProps {
	/** The id of the tab in `items`: it ties the panel to its button */
	id: TabValue;
	/** The content of the panel */
	children: React.ReactNode;
	/**
	 * When to render the content.
	 *
	 * `eager` (the default): at once, together with the form. That is how fields live: the
	 * value of a field must not depend on whether its tab was opened.
	 *
	 * `lazy`: when the tab is first opened, and **without unmounting after that**: leave for
	 * the next tab and come back, and the content is the same, without another trip to the
	 * network. For heavy self-contained blocks: child lists with their own requests.
	 *
	 * Fields don't get `lazy`: a field whose tab was never opened doesn't register in the
	 * form, and only the server checks that it is required.
	 *
	 * If a restart on every opening is what you need (a rare case, such as a block that must
	 * show fresh data), keep `eager` and write the condition inside the panel yourself.
	 *
	 * @default "eager"
	 */
	mount?: "eager" | "lazy";
	/** Extra CSS classes of the panel */
	className?: string;
}

/**
 * TabView.Panel — the content of one tab.
 *
 * A panel without a match in `items` is an error of the declaration, not an empty spot:
 * nothing can show it (there is no button), and keeping quiet would hide its content forever.
 */
export function TabViewPanel({
	id,
	children,
	mount = "eager",
	className,
}: TabViewPanelProps): React.ReactElement {
	const context = useContext(TabViewContext);
	if (!context) {
		throw new Error("<TabView.Panel> is used outside a <TabView>.");
	}

	if (!context.knownIds.has(id)) {
		throw new Error(`<TabView.Panel id="${id}">: items has no tab with this id.`);
	}

	const isActive = context.activeValue === id;

	// A lazy panel remembers that it was opened: there is no way back to the unrendered
	// state, or a return to the tab would load the data again.
	// Setting state right in the render is the standard way to derive state from props:
	// React repeats the render before the commit, with no extra frame.
	const [wasOpened, setWasOpened] = useState(isActive);
	if (isActive && !wasOpened) setWasOpened(true);

	const isRendered = mount === "eager" || wasOpened;

	return (
		<div
			role="tabpanel"
			id={tabPanelId(context.baseId, id)}
			aria-labelledby={tabButtonId(context.baseId, id)}
			hidden={!isActive}
			// The panel is a tab stop: from the strip, the focus goes into its content, not past
			// it. A hidden panel has no focusable descendants by definition.
			tabIndex={isActive ? 0 : -1}
			// The class repeats the attribute on purpose: any class that sets display overrides
			// `hidden`, and one day such a class will come from outside through `className`.
			className={cn(isActive ? className : "hidden")}
		>
			{isRendered ? children : null}
		</div>
	);
}

TabViewPanel.displayName = "TabView.Panel";

TabView.Panel = TabViewPanel;
