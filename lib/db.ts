import "server-only";
import type { Answers, Totals } from "./spec";

const url = () => process.env.SUPABASE_URL;
const key = () => process.env.SUPABASE_PUBLISHABLE_KEY;

async function rpc<T>(fn: string, body: unknown): Promise<T> {
  if (!url() || !key()) throw new Error("Supabase is not configured");
  const res = await fetch(`${url()}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: key()!, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`${fn} failed: ${res.status}`);
  return res.json() as Promise<T>;
}

export type Submission = {
  id: string;
  respondent: string | null;
  status: "draft" | "sent";
  answers: Answers;
  totals: Totals;
  created_at: string;
  updated_at: string;
};

export const saveSubmission = (id: string, respondent: string, status: "draft" | "sent", answers: Answers, totals: Totals) =>
  rpc<string>("save_submission", { p_id: id, p_respondent: respondent, p_status: status, p_answers: answers, p_totals: totals });

export const listSubmissions = () => rpc<Submission[]>("list_submissions", { p_token: process.env.ADMIN_TOKEN ?? "" });
