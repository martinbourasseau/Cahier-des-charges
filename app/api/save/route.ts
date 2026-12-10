import { NextResponse } from "next/server";
import { allQuestions, computeTotals, type Answers } from "@/lib/spec";
import { saveSubmission } from "@/lib/db";
import { PRICES } from "@/lib/prices";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const KNOWN = new Map(allQuestions().map(({ q }) => [q.id, q]));

// Keep only known questions, known option ids and bounded text.
function clean(input: unknown): Answers | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const out: Answers = {};
  for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
    const q = KNOWN.get(k);
    if (!q || q.kind === "included") continue;
    if (q.kind === "multi") {
      if (!Array.isArray(v)) continue;
      const ok = new Set(q.options.map((o) => o.id));
      out[k] = v.filter((x): x is string => typeof x === "string" && ok.has(x));
    } else if (q.kind === "single") {
      if (typeof v === "string" && q.options.some((o) => o.id === v)) out[k] = v;
    } else if (typeof v === "string") {
      out[k] = v.slice(0, 5000);
    }
  }
  return out;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "bad request" }, { status: 400 });
  const { id, status, answers, website } = body as Record<string, unknown>;
  if (website) return NextResponse.json({ ok: true }); // honeypot: bots fill hidden fields
  if (typeof id !== "string" || !UUID.test(id)) return NextResponse.json({ error: "bad id" }, { status: 400 });
  if (status !== "draft" && status !== "sent") return NextResponse.json({ error: "bad status" }, { status: 400 });
  const a = clean(answers);
  if (!a) return NextResponse.json({ error: "bad answers" }, { status: 400 });
  try {
    const savedAt = await saveSubmission(id, String(a.contact_nom ?? "").slice(0, 200), status, a, computeTotals(a, PRICES));
    return NextResponse.json({ ok: true, savedAt });
  } catch {
    return NextResponse.json({ error: "save failed" }, { status: 502 });
  }
}
