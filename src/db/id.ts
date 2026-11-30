import { randomBytes } from "node:crypto";

/** Id corto, ordenable por tiempo y seguro para URLs. */
export function createId() {
  return Date.now().toString(36) + randomBytes(8).toString("hex");
}
