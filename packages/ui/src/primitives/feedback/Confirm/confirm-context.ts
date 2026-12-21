import { createContext } from "react";
import type { ConfirmFn } from "./confirm-types.js";

/**
 * The context of confirmations. `null` means "there is no provider above this tree", and
 * `useConfirm` complains about it instead of staying silent: a confirmation that silently
 * doesn't happen looks like an action done without a question — exactly the mistake a
 * confirmation protects against.
 */
export const ConfirmContext = createContext<ConfirmFn | null>(null);
