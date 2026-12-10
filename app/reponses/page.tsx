import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE, safeEqual, sessionValue } from "@/lib/auth";
import { listSubmissions, type Submission } from "@/lib/db";
import { Summary } from "@/components/Summary";
import { computeTotals, eur } from "@/lib/spec";
import { PRICES } from "@/lib/prices";

export const metadata: Metadata = { title: "Réponses · Cahier des charges Alterinno", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

async function login(form: FormData) {
  "use server";
  const pw = String(form.get("password") ?? "");
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || !safeEqual(pw, expected)) redirect("/reponses?erreur=1");
  (await cookies()).set(COOKIE, sessionValue()!, { httpOnly: true, secure: true, sameSite: "strict", path: "/reponses", maxAge: 60 * 60 * 24 * 30 });
  redirect("/reponses");
}

async function logout() {
  "use server";
  (await cookies()).delete({ name: COOKIE, path: "/reponses" });
  redirect("/reponses");
}

const fmt = (d: string) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" }).format(new Date(d));

export default async function Page({ searchParams }: { searchParams: Promise<{ erreur?: string }> }) {
  const sv = sessionValue();
  const c = (await cookies()).get(COOKIE)?.value ?? "";
  const authed = !!sv && safeEqual(c, sv);
  const { erreur } = await searchParams;

  if (!authed) {
    return (
      <main className="container admin-login">
        <h1>Réponses au cahier des charges</h1>
        <form action={login} className="login">
          <label className="q-label" htmlFor="password">Mot de passe</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          {erreur && <p className="est-warn" role="alert">Mot de passe incorrect.</p>}
          <button className="btn btn-primary" type="submit">Accéder aux réponses</button>
        </form>
      </main>
    );
  }

  let rows: Submission[] = [];
  let failed = false;
  try {
    rows = await listSubmissions();
  } catch {
    failed = true;
  }

  return (
    <main className="container admin">
      <div className="admin-head">
        <h1>Réponses au cahier des charges</h1>
        <form action={logout}><button className="btn btn-ghost" type="submit">Se déconnecter</button></form>
      </div>
      {failed && <p className="est-warn" role="alert">Impossible de lire les réponses. Vérifiez la configuration Supabase puis rechargez la page.</p>}
      {!failed && !rows.length && (
        <p className="empty-state">Aucune réponse pour l'instant. Dès que Lucie ouvre le questionnaire, son brouillon apparaît ici et se met à jour à chaque modification.</p>
      )}
      {rows.map((r) => (
        <details key={r.id} className="sub" open={rows.length === 1}>
          <summary>
            <span className="sub-who">{r.respondent || "Sans nom"}</span>
            <span className={`tag ${r.status === "sent" ? "tag-recommande" : "tag-inclus"}`}>{r.status === "sent" ? "Envoyé" : "Brouillon"}</span>
            <span className="sub-total num">{eur(computeTotals(r.answers, PRICES).oneOff)} HT</span>
            <span className="sub-date">mis à jour le {fmt(r.updated_at)}</span>
          </summary>
          <Summary answers={r.answers} totals={computeTotals(r.answers, PRICES)} />
        </details>
      ))}
    </main>
  );
}
