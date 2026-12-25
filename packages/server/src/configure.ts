export interface ServerConfig {
	/**
	 * The process stands behind a proxy that **overwrites** `X-Forwarded-*`, and doesn't pass on what
	 * a client has sent.
	 *
	 * `false` by default. Anybody can send these headers, and to believe them with no proxy in front
	 * is to let a client choose its own address and protocol.
	 *
	 * The application says it: the package doesn't know how it is deployed, and reads no environment.
	 */
	trustProxy?: boolean;
}

let config: ServerConfig = {};

/** The settings of the base. The application calls it once at the start, before its routes are made. */
export function configureServer(next: ServerConfig): void {
	config = next;
}

/**
 * Whether the headers of a proxy are to be believed: the address of a client is taken by them, and
 * so is the flag `Secure` of a cookie. No word about a proxy means that there is none.
 */
export function trustsProxy(): boolean {
	return config.trustProxy ?? false;
}
