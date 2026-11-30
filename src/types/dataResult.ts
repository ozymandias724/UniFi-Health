/** State of an asynchronous data request. A successful result may contain
 * null or an empty collection when the requested data is unavailable.
 */
export type DataResult<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };
