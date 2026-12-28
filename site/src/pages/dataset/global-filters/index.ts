import { lazy } from "react";
import type { Page } from "../../types";

export const page: Page = lazy(() => import("./GlobalFiltersArticle"));
