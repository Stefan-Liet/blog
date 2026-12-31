"use client";
import { useActionState } from "react";
import { inloggen, wijzigWachtwoord } from "./acties";

/** Vaste naam, zodat wachtwoordmanagers het wachtwoord bij deze site bewaren. */
const Gebruiker = () => <input className="stat-verborgen" type="text" name="username" autoComplete="username" value="mmanager" readOnly tabIndex={-1} aria-hidden="true" />;

export function Inloggen() {
  const [melding, actie, bezig] = useActionState(inloggen, {});
  return (
    <form className="lp-form stat-inlog" action={actie}>
      <Gebruiker />
      <label>Wachtwoord <input name="wachtwoord" type="password" required autoFocus autoComplete="current-password" /></label>
      <button className="btn btn--primary" type="submit" disabled={bezig}>{bezig ? "Bezig…" : "Inloggen"}</button>
      {melding.fout && <p className="lp-error" role="alert">{melding.fout}</p>}
    </form>
  );
}

export function WachtwoordWijzigen() {
  const [melding, actie, bezig] = useActionState(wijzigWachtwoord, {});
  return (
    <details className="stat-wachtwoord">
      <summary>Wachtwoord wijzigen</summary>
      <form className="lp-form stat-inlog" action={actie}>
        <Gebruiker />
        <label>Huidig wachtwoord <input name="huidig" type="password" required autoComplete="current-password" /></label>
        <label>Nieuw wachtwoord (minimaal 12 tekens) <input name="nieuw" type="password" required minLength={12} maxLength={72} autoComplete="new-password" /></label>
        <label>Nieuw wachtwoord nog een keer <input name="herhaal" type="password" required minLength={12} maxLength={72} autoComplete="new-password" /></label>
        <button className="btn btn--primary" type="submit" disabled={bezig}>{bezig ? "Bezig…" : "Wachtwoord opslaan"}</button>
        {melding.fout && <p className="lp-error" role="alert">{melding.fout}</p>}
        {melding.goed && <p className="lp-ok" role="status">{melding.goed}</p>}
      </form>
    </details>
  );
}
