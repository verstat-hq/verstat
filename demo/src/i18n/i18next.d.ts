import type { AppResources, DEFAULT_NAMESPACE } from "./config";

// The keys of `t()` are checked at compile time against the English dictionaries of `config.ts`.
declare module "i18next" {
	interface CustomTypeOptions {
		defaultNS: typeof DEFAULT_NAMESPACE;
		resources: AppResources;
	}
}
