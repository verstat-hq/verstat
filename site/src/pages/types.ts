import type { ComponentType, LazyExoticComponent } from "react";

/**
 * A page of the site, loaded lazily: the site grows by pages, and the first screen shouldn't pull
 * them all.
 */
export type Page = LazyExoticComponent<ComponentType>;

/** The pages of a module of the kit: the identifier of a tab → its page. */
export type TabPages = Readonly<Record<string, Page>>;
