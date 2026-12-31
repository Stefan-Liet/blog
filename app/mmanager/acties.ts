"use server";
import { redirect } from "next/navigation";
import { statistiekInloggen, statistiekUitloggen, statistiekWachtwoord } from "@/lib/lichtplan/store";
import { leesSessie, wisSessie, zetSessie } from "./sessie";

export type Melding = { fout?: string; goed?: string };

const STORING = "De database is nu niet bereikbaar. Probeer het later opnieuw.";
const FOUTEN: Record<string, string> = {
  fout: "Dit wachtwoord klopt niet.",
  geblokkeerd: "Te vaak een verkeerd wachtwoord. Probeer het over een kwartier opnieuw.",
  lengte: "Kies een nieuw wachtwoord van minimaal 12 tekens.",
  sessie: "U bent niet meer ingelogd. Laad de pagina opnieuw.",
};
const veld = (f: FormData, naam: string) => String(f.get(naam) ?? "").slice(0, 200);

export async function inloggen(_: Melding, form: FormData): Promise<Melding> {
  try {
    const r = await statistiekInloggen(veld(form, "wachtwoord"));
    if (r.status !== "ok" || !r.token) return { fout: FOUTEN[r.status] ?? STORING };
    await zetSessie(r.token);
  } catch (e) {
    console.error("inloggen mislukt", e);
    return { fout: STORING };
  }
  redirect("/mmanager/");
}

export async function uitloggen() {
  const token = await leesSessie();
  await wisSessie();
  if (token) await statistiekUitloggen(token).catch((e) => console.error("uitloggen mislukt", e));
  redirect("/mmanager/");
}

export async function wijzigWachtwoord(_: Melding, form: FormData): Promise<Melding> {
  const nieuw = veld(form, "nieuw");
  if (nieuw !== veld(form, "herhaal")) return { fout: "De twee nieuwe wachtwoorden zijn niet gelijk." };
  try {
    const r = await statistiekWachtwoord((await leesSessie()) ?? "", veld(form, "huidig"), nieuw);
    return r.status === "ok" ? { goed: "Uw wachtwoord is gewijzigd. Andere apparaten zijn uitgelogd." } : { fout: FOUTEN[r.status] ?? STORING };
  } catch (e) {
    console.error("wachtwoord wijzigen mislukt", e);
    return { fout: STORING };
  }
}
