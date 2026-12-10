import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "cdc_admin";

export function sessionValue() {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return null;
  return createHmac("sha256", pw).update("cdc-admin-session-v1").digest("hex");
}

export function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
