import { SECTIONS, answerLabel, eur, isVisible, selectedPacks, type Answers, type Totals } from "@/lib/spec";
import { PACK_LABELS } from "@/lib/sections-agent-hub";

// Read-only recap of the answers, used on the answers page and for printing.
export function Summary({ answers, totals: t }: { answers: Answers; totals?: Totals }) {
  return (
    <div className="summary">
      {t && <table className="recap-totals">
        <tbody>
          <tr><th scope="row">Agent IA</th><td className="num">{t.agent ? eur(t.agent) + " HT" : "Non retenu"}</td></tr>
          <tr><th scope="row">Client Hub</th><td className="num">{t.hub ? `${eur(t.hub)} HT (socle ${eur(t.hubBase)} + options ${eur(t.hubOptions)})` : "Non retenu"}</td></tr>
          <tr><th scope="row">Options du Hub</th><td>{selectedPacks(answers).map((p) => PACK_LABELS[p]).join(", ") || "Aucune"}</td></tr>
          <tr className="total"><th scope="row">Estimation initiale</th><td className="num">{eur(t.oneOff)} HT</td></tr>
          <tr><th scope="row">Hébergement mensuel</th><td>{t.monthly}</td></tr>
          <tr><th scope="row">Maintenance</th><td>{t.maintenance}</td></tr>
          <tr><th scope="row">Sur devis</th><td>{t.onQuote.length ? t.onQuote.join(" ; ") : "Aucune option"}</td></tr>
          {t.warnings.map((w) => <tr key={w}><th scope="row">Point à discuter</th><td>{w}</td></tr>)}
        </tbody>
      </table>}
      {SECTIONS.map((s) => (
        <section key={s.id} className="recap-section">
          <h3>{s.title}</h3>
          <dl>
            {s.groups.filter((g) => isVisible(answers, g)).flatMap((g) =>
              g.questions
                .filter((q) => q.kind !== "included" && isVisible(answers, q))
                .map((q) => {
                  const v = answerLabel(q, answers[q.id]);
                  return (
                    <div key={q.id} className="recap-row">
                      <dt>{q.label || g.title}</dt>
                      <dd className={v ? "" : "empty"}>{v || "Sans réponse"}</dd>
                    </div>
                  );
                }),
            )}
          </dl>
        </section>
      ))}
    </div>
  );
}
