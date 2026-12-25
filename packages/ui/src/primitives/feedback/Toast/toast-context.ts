import { createContext } from "react";
import type { ToastFn } from "./toast-types.js";

/** The context of toasts. `null`: there is no provider above this tree, and `useToast` says so. */
export const ToastContext = createContext<ToastFn | null>(null);
