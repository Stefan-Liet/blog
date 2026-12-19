"use client";

import Link from "next/link";
import { useState } from "react";

export function WhitepaperForm() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [url, setUrl] = useState<string | null>(null);

  if (url)
    return (
      <div className="lp lp-lead wp-done" role="status">
        <h3>Uw checklist staat klaar</h3>
        <p>We hebben de link ook naar uw e-mailadres gestuurd.</p>
        <a className="btn btn--amber btn--lg" href={url} target="_blank" rel="noopener">Download de PDF</a>
        <p className="lp-muted lp-small">
          Volgende stap: reken uw eigen pand door met de <Link href="/lichtplan/">lichtplan-tool</Link>, inclusief besparing en terugverdientijd.
        </p>
      </div>
    );

  return (
    <form
      className="lp lp-lead wp-form"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        setErr(null);
        try {
          const res = await fetch("/api/whitepaper/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              lead: {
                name: f.get("name"),
                company: f.get("company"),
                email: f.get("email"),
                phone: f.get("phone"),
                privacy: f.get("privacy") === "on",
                marketing: f.get("marketing") === "on",
              },
              role: f.get("role"),
              locations: f.get("locations"),
              website: f.get("website"),
            }),
          });
          const data = await res.json();
          if (!data.ok) setErr(data.error ?? "Er ging iets mis. Probeer het opnieuw.");
          else setUrl(data.url);
        } catch {
          setErr("Er ging iets mis. Probeer het opnieuw.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h3>Download de checklist (PDF)</h3>
      <label>Naam <input name="name" required autoComplete="name" /></label>
      <label>Bedrijfsnaam <input name="company" required autoComplete="organization" /></label>
      <label>Zakelijk e-mailadres <input name="email" type="email" required autoComplete="email" /></label>
      <label>
        Uw rol <span className="lp-muted">(optioneel)</span>
        <select name="role" defaultValue="">
          <option value="">Kies…</option>
          <option>Facility manager</option>
          <option>Directie / eigenaar</option>
          <option>Installateur</option>
          <option>Inkoop</option>
          <option>Duurzaamheid / KAM</option>
          <option>Anders</option>
        </select>
      </label>
      <label>Aantal locaties <span className="lp-muted">(optioneel)</span> <input name="locations" inputMode="numeric" pattern="[0-9]*" /></label>
      <label>Telefoon <span className="lp-muted">(optioneel)</span> <input name="phone" type="tel" autoComplete="tel" /></label>
      <label className="lp-hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="lp-check"><input type="checkbox" name="privacy" required /> <span>Ik ga akkoord met de <Link href="/privacy/" target="_blank">privacyverklaring</Link>. Lampgoedkoop Pro mag mij over deze checklist benaderen.</span></label>
      <label className="lp-check"><input type="checkbox" name="marketing" /> <span>Stuur mij af en toe verlichtingstips en updates over de regelgeving.</span></label>
      <button className="btn btn--amber" type="submit" disabled={busy}>{busy ? "Versturen…" : "Download de checklist"}</button>
      {err && <p className="lp-error" role="alert">{err}</p>}
    </form>
  );
}
