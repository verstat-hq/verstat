/** The answer of the endpoint of health, such as `/api/health`. */
export interface HealthResponse {
	status: string;
	message: string;
	timestamp: string;
	/**
	 * The mark of the runtime: what exactly served the request.
	 *
	 * From the outside, the answers of two servers under one name can't be told apart. The mark says
	 * which process stands behind the name now: when an application moves to another server, when a
	 * release is rolled back, or when a proxy is debugged. The application declares the value itself:
	 * the framework doesn't know the runtime.
	 */
	runtime: string;
}
