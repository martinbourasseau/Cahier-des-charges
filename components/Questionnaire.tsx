"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { DEFAULTS, SECTIONS, allQuestions, answerLabel, computeTotals, isVisible, hubOptionKeys, hubOptionTotal, type Answers, type Option, type Question, type Tag } from "@/lib/spec";

const Q = (id: string) => allQuestions().find((x) => x.q.id === id)!.q;
const HUB_OPT_TOTAL = hubOptionTotal();
const agentQ = Q("agent_version"), hostQ = Q("hebergement"), maintQ = Q("maintenance");
import { Summary } from "./Summary";

const STORE = "alterinno-cdc-v2";
const TAGS: Record<Tag, string> = { inclus: "Inclus", option: "Option", recommande: "Conseillé", evolution: "Sur devis", surdim: "Surdimensionné" };

type SaveState = "idle" | "saving" | "saved" | "error" | "sent";

function newId() {
  return crypto.randomUUID();
}

// Prices stay off Lucie's screen: only non-monetary notes ("Sur devis", "Au temps passé") are shown.
function note(o: Option) {
  return o.priceNote && !/[€$]/.test(o.priceNote) ? o.priceNote : "";
}

export function Questionnaire() {
  const [id, setId] = useState<string>("");
  const [answers, setAnswers] = useState<Answers>(DEFAULTS);
  const [step, setStep] = useState(0);
  const [save, setSave] = useState<SaveState>("idle");
  const [sent, setSent] = useState(false);
  const [showDetail, setShowDetail] = useState(false);
  const loaded = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hp = useRef<HTMLInputElement>(null);
  const latest = useRef<Answers>(DEFAULTS);
  latest.current = answers;

  // Restore the draft kept in this browser, and the section from the URL.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const d = JSON.parse(raw);
        if (d.id) setId(d.id);
        if (d.answers) setAnswers({ ...DEFAULTS, ...d.answers });
        if (d.sent) setSent(true);
      } else setId(newId());
    } catch {
      setId(newId());
    }
    const i = SECTIONS.findIndex((s) => `#${s.id}` === window.location.hash);
    if (i >= 0) setStep(i);
    loaded.current = true;
  }, []);

  useEffect(() => {
    if (!loaded.current || !id) return;
    try {
      localStorage.setItem(STORE, JSON.stringify({ id, answers, sent }));
    } catch {}
  }, [id, answers, sent]);

  async function push(status: "draft" | "sent") {
    if (!id) return false;
    setSave("saving");
    try {
      const r = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, answers: latest.current, website: hp.current?.value ?? "" }),
      });
      if (!r.ok) throw new Error();
      setSave(status === "sent" ? "sent" : "saved");
      return true;
    } catch {
      setSave("error");
      return false;
    }
  }

  function update(qid: string, v: string | string[]) {
    setAnswers((a) => ({ ...a, [qid]: v }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => push(sent ? "sent" : "draft"), 1500);
  }

  function go(i: number) {
    setStep(i);
    history.replaceState(null, "", `#${SECTIONS[i].id}`);
    document.getElementById("form-top")?.scrollIntoView({ block: "start" });
  }

  async function send() {
    if (await push("sent")) setSent(true);
  }

  const t = useMemo(() => computeTotals(answers), [answers]);
  const s = SECTIONS[step];
  const hubCount = hubOptionKeys(answers).length;

  const progress = useMemo(() => {
    let total = 0, done = 0;
    for (const sec of SECTIONS)
      for (const g of sec.groups) {
        if (!isVisible(answers, g)) continue;
        for (const q of g.questions) {
          if (q.kind === "included" || !isVisible(answers, q)) continue;
          total++;
          const v = answers[q.id];
          if (Array.isArray(v) ? v.length : v) done++;
        }
      }
    return { total, done };
  }, [answers]);

  const saveText: Record<SaveState, string> = {
    idle: "Vos réponses sont gardées dans ce navigateur",
    saving: "Enregistrement…",
    saved: "Brouillon enregistré",
    error: "Enregistrement impossible pour le moment, vos réponses restent ici",
    sent: "Envoyé à Martin",
  };

  return (
    <>
      <header className="topbar">
        <div className="container topbar-in">
          <p className="brand"><b>Alterinno</b> <span>Cahier des charges</span></p>
          <p className={`save save-${save}`} role="status">{saveText[save]}</p>
        </div>
        <nav className="container steps" aria-label="Étapes du cahier des charges">
          <ol>
            {SECTIONS.map((x, i) => (
              <li key={x.id}>
                <button type="button" className="step" aria-current={i === step ? "step" : undefined} onClick={() => go(i)}>
                  <span className="step-n num">{i + 1}</span>{x.nav}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </header>

      <main className="container layout" id="form-top">
        <div className="form">
          {step === 0 && (
            <div className="welcome">
              <h1>Cahier des charges interactif</h1>
              <p>Lucie, ce questionnaire reprend tout ce que nous avons évoqué. Cochez ce qui vous sert, décochez le reste : le récapitulatif se met à jour à mesure. Vos réponses sont enregistrées automatiquement ; vous pouvez revenir quand vous le souhaitez depuis ce même navigateur.</p>
            </div>
          )}
          <section className="section" aria-labelledby={`h-${s.id}`}>
            <h2 id={`h-${s.id}`}><span className="num">{step + 1}.</span> {s.title}</h2>
            <p className="intro">{s.intro}</p>
            {s.groups.filter((g) => isVisible(answers, g)).map((g) => (
              <fieldset key={g.id} className={`group ${g.tone === "warn" ? "group-warn" : ""}`}>
                <legend>{g.title}</legend>
                {g.intro && <p className="group-intro">{g.intro}</p>}
                {g.questions.filter((q) => isVisible(answers, q)).map((q) => (
                  <Field key={q.id} q={q} value={answers[q.id]} onChange={(v) => update(q.id, v)} />
                ))}
              </fieldset>
            ))}
          </section>
          <div className="pager">
            {step > 0 ? <button type="button" className="btn btn-ghost" onClick={() => go(step - 1)}>Précédent</button> : <span />}
            {step < SECTIONS.length - 1 ? (
              <button type="button" className="btn btn-primary" onClick={() => go(step + 1)}>Suivant : {SECTIONS[step + 1].nav}</button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={send} disabled={save === "saving"}>
                {sent ? "Renvoyer mes réponses mises à jour" : "Envoyer mes réponses à Martin"}
              </button>
            )}
          </div>
          {step === SECTIONS.length - 1 && sent && (
            <p className="sent-note" role="status">Merci, vos réponses sont bien arrivées. Vous pouvez encore les modifier : chaque changement est enregistré.</p>
          )}
          <input ref={hp} name="website" tabIndex={-1} autoComplete="off" className="visually-hidden" aria-hidden="true" />
        </div>

        <aside className={`estimate ${showDetail ? "open" : ""}`} aria-label="Récapitulatif">
          <div className="est-head">
            <h2>Récapitulatif</h2>
            <button type="button" className="est-toggle" onClick={() => setShowDetail((x) => !x)} aria-expanded={showDetail}>
              <span className="num">{progress.done}/{progress.total}</span> {showDetail ? "Masquer" : "Détail"}
            </button>
          </div>
          <div className="est-body">
            <dl className="est-more">
              <div><dt>Agent IA</dt><dd>{answerLabel(agentQ, answers.agent_version) || "—"}</dd></div>
              <div><dt>Client Hub</dt><dd>{answers.hub_choice === "oui" ? `Prototype, ${hubCount}/${HUB_OPT_TOTAL} options` : answers.hub_choice === "non" ? "Pas pour l'instant" : "—"}</dd></div>
              <div><dt>Hébergement</dt><dd>{answerLabel(hostQ, answers.hebergement) || "—"}</dd></div>
              <div><dt>Maintenance</dt><dd>{answerLabel(maintQ, answers.maintenance) || "—"}</dd></div>
              <div><dt>Délais</dt><dd>{[answers.hub_choice === "oui" && "Hub : 3 semaines max", answers.agent_version && answers.agent_version !== "non" && "Agent : 1 à 2 semaines"].filter(Boolean).join(" · ") || "—"}</dd></div>
              <div><dt>À chiffrer</dt><dd>{t.onQuote.length ? `${t.onQuote.length} option${t.onQuote.length > 1 ? "s" : ""} en plus` : "Aucune"}</dd></div>
            </dl>
            {t.warnings.map((w) => <p key={w} className="est-warn">{w}</p>)}
            <p className="est-progress"><span className="num">{progress.done}</span> réponses sur <span className="num">{progress.total}</span></p>
            <div className="bar" aria-hidden="true"><span style={{ transform: `scaleX(${progress.total ? progress.done / progress.total : 0})` }} /></div>
            <p className="est-note">Le chiffrage vous sera présenté à part, à partir de vos réponses.</p>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => window.print()}>Imprimer en PDF</button>
          </div>
        </aside>
      </main>

      <div className="print-only">
        <h1>Cahier des charges Alterinno, réponses</h1>
        <Summary answers={answers} />
      </div>
    </>
  );
}

function Field({ q, value, onChange }: { q: Question; value: string | string[] | undefined; onChange: (v: string | string[]) => void }) {
  const hid = `help-${q.id}`;
  if (q.kind === "included") {
    return (
      <ul className="included">
        {q.items.map((it) => (
          <li key={it.label}><b>{it.label}</b>{it.desc && <span>{it.desc}</span>}</li>
        ))}
      </ul>
    );
  }
  if (q.kind === "single" || q.kind === "multi") {
    const multi = q.kind === "multi";
    const sel = multi ? ((value as string[]) ?? []) : (value as string | undefined);
    return (
      <div className="q" role="group" aria-labelledby={`l-${q.id}`} aria-describedby={q.help ? hid : undefined}>
        <div className="q-head">
          {q.label && <p className="q-label" id={`l-${q.id}`}>{q.label}{multi && <span className="q-hint"> plusieurs choix possibles</span>}</p>}
          {multi && q.options.length > 3 && (
            <span className="q-bulk">
              <button type="button" className="linkbtn" onClick={() => onChange(q.options.map((o) => o.id))}>Tout cocher</button>
              <button type="button" className="linkbtn" onClick={() => onChange([])}>Tout décocher</button>
            </span>
          )}
        </div>
        {q.help && <p className="q-help" id={hid}>{q.help}</p>}
        <div className="choices">
          {q.options.map((o) => {
            const checked = multi ? (sel as string[]).includes(o.id) : sel === o.id;
            return (
              <label key={o.id} className={`choice ${checked ? "on" : ""} ${o.tag === "surdim" ? "choice-surdim" : ""}`}>
                <input
                  type={multi ? "checkbox" : "radio"}
                  name={q.id}
                  checked={checked}
                  onChange={() => {
                    if (!multi) return onChange(o.id);
                    const cur = sel as string[];
                    onChange(checked ? cur.filter((x) => x !== o.id) : [...cur, o.id]);
                  }}
                />
                <span className="choice-main">
                  <span className="choice-label">{o.label}</span>
                  {o.desc && <span className="choice-desc">{o.desc}</span>}
                </span>
                <span className="choice-side">
                  {note(o) && <span className="choice-price">{note(o)}</span>}
                  {o.tag && o.tag !== "evolution" && <span className={`tag tag-${o.tag}`}>{TAGS[o.tag]}</span>}
                </span>
              </label>
            );
          })}
        </div>
      </div>
    );
  }
  const common = {
    id: q.id,
    value: (value as string) ?? "",
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    "aria-describedby": q.help ? hid : undefined,
  };
  return (
    <div className="q">
      <label className="q-label" htmlFor={q.id}>{q.label}</label>
      {q.help && <p className="q-help" id={hid}>{q.help}</p>}
      {q.kind === "textarea" ? (
        <textarea {...common} rows={4} placeholder={q.placeholder} maxLength={5000} />
      ) : (
        <input {...common} type={q.kind === "date" ? "date" : "text"} placeholder={q.kind === "text" ? q.placeholder : undefined} maxLength={300} />
      )}
    </div>
  );
}
