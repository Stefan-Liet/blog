"use client";

import Link from "next/link";
import { useState } from "react";

type Field = { name: string; label: string; placeholder?: string };

/** Aanvraag 'lichtplan op maat' voor toepassingen die de tool niet doorrekent. */
export function MaatwerkForm({ topic, label, fields }: { topic: string; label: string; fields: Field[] }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [done, setDone] = useState<{ mailed: boolean } | null>(null);

  if (done)
    return (
      <div className="lp-lead" role="status">
        <h3>Bedankt, uw aanvraag is binnen</h3>
        <p>Een specialist van Lampgoedkoop Pro neemt binnen één werkdag contact met u op{done.mailed ? "; een bevestiging staat in uw mailbox" : ""}. Heeft u tekeningen of foto's, dan kunt u die op die mail meesturen.</p>
      </div>
    );

  return (
    <form
      className="lp-lead"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErr(null);
        try {
          const res = await fetch("/api/aanvraag/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              topic,
              website: String(f.get("website") ?? ""),
              details: Object.fromEntries(fields.map((x) => [x.name, String(f.get(x.name) ?? "")])),
              lead: {
                name: f.get("name"), company: f.get("company"), email: f.get("email"), phone: f.get("phone"), notes: f.get("notes"),
                privacy: f.get("privacy") === "on", marketing: f.get("marketing") === "on",
              },
            }),
          });
          const json = await res.json();
          if (!res.ok || !json.ok) throw new Error(json.error ?? "Er ging iets mis.");
          setDone({ mailed: !!json.mailed });
        } catch (e) {
          setErr(e instanceof Error ? e.message : "Er ging iets mis. Probeer het opnieuw.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3>Vraag een lichtplan op maat aan: {label.toLowerCase()}</h3>
      <p className="lp-small">Vrijblijvend. U krijgt een plan met productlijst en offerte, prijzen excl. btw.</p>
      {fields.map((x) => (
        <label key={x.name}>{x.label} <input name={x.name} placeholder={x.placeholder} maxLength={300} /></label>
      ))}
      <label>Naam <input name="name" required autoComplete="name" /></label>
      <label>Bedrijfsnaam <input name="company" required autoComplete="organization" /></label>
      <label>Zakelijk e-mailadres <input name="email" type="email" required autoComplete="email" /></label>
      <label>Telefoon <span className="lp-muted">(optioneel)</span> <input name="phone" type="tel" autoComplete="tel" /></label>
      <label>Toelichting <span className="lp-muted">(optioneel)</span> <textarea name="notes" rows={3} maxLength={1500} /></label>
      <label className="lp-hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="lp-check"><input type="checkbox" name="privacy" required /> <span>Ik ga akkoord met de <Link href="/privacy/" target="_blank">privacyverklaring</Link>. Lampgoedkoop Pro gebruikt mijn gegevens om het plan en de offerte te maken en op te volgen.</span></label>
      <label className="lp-check"><input type="checkbox" name="marketing" /> <span>Stuur mij af en toe verlichtingstips en aanbiedingen.</span></label>
      <button className="btn btn--amber" type="submit" disabled={busy}>{busy ? "Versturen…" : "Vraag plan en offerte aan"}</button>
      {err && <p className="lp-error" role="alert">{err}</p>}
    </form>
  );
}
