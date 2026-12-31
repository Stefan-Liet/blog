import type { Metadata } from "next";
import Link from "next/link";
import { loadStatistieken, type PaginaCijfers, type Statistieken } from "@/lib/lichtplan/store";
import { uitloggen } from "./acties";
import { Inloggen, WachtwoordWijzigen } from "./Formulieren";
import { leesSessie } from "./sessie";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bezoekcijfers", robots: { index: false, follow: false } };

const PERIODES = [7, 30, 90, 365];
const num = new Intl.NumberFormat("nl-NL");
const deel = (n: number, totaal: number) => (totaal > 0 ? Math.min(100, Math.round((n / totaal) * 100)) : 0);
const naam = (pad: string) => (pad === "/" ? "Homepage" : pad === "/404/" ? "Niet-bestaande pagina's (404)" : pad);
const dag = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });

type Params = { dagen?: string; pagina?: string };

export default async function Page({ searchParams }: { searchParams: Promise<Params> }) {
  const q = await searchParams;
  const token = await leesSessie();
  const dagen = PERIODES.find((p) => String(p) === q.dagen) ?? 30;
  const pagina = typeof q.pagina === "string" && q.pagina.startsWith("/") ? q.pagina : null;

  let data: Statistieken | null = null;
  let storing = false;
  try {
    if (token) data = await loadStatistieken(token, dagen, pagina);
  } catch (e) {
    storing = true;
    console.error("statistieken laden mislukt", e);
  }
  if (!data)
    return (
      <header className="page-head">
        <div className="wrap">
          <h1>Bezoekcijfers</h1>
          {storing ? <p>De database is nu niet bereikbaar. Controleer in Supabase of het project aan staat.</p> : <Inloggen />}
        </div>
      </header>
    );

  const url = (o: { dagen?: number; pagina?: string | null }) => {
    const p = new URLSearchParams({ dagen: String(o.dagen ?? dagen) });
    const naar = o.pagina === undefined ? pagina : o.pagina;
    if (naar) p.set("pagina", naar);
    return `/mmanager/?${p}`;
  };
  const totaal = data.paginas.reduce((t, p) => t + p.bezoeken, 0);

  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1 className="stat-titel">{pagina ? naam(pagina) : "Bezoekcijfers"}</h1>
          <p>
            {num.format(totaal)} {totaal === 1 ? "bezoek" : "bezoeken"} in de laatste {dagen} dagen.
            {data.sinds ? ` De meting loopt sinds ${dag(data.sinds)}.` : " Er is nog niets gemeten."}
          </p>
          <nav className="stat-filter" aria-label="Periode">
            {PERIODES.map((p) => (
              <Link key={p} href={url({ dagen: p })} prefetch={false} aria-current={p === dagen ? "true" : undefined}>{p} dagen</Link>
            ))}
            {pagina && <Link href={url({ pagina: null })} prefetch={false}>← Alle pagina&apos;s</Link>}
          </nav>
        </div>
      </header>
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {pagina ? data.paginas[0] && <Scroll p={data.paginas[0]} /> : <Paginas paginas={data.paginas} url={(p) => url({ pagina: p })} />}
          <h2 className="stat-kop">{pagina ? "Waar op deze pagina geklikt wordt" : "Meest geklikt op de hele site"}</h2>
          <Kliks kliks={data.kliks} />
          <div className="stat-beheer">
            <WachtwoordWijzigen />
            <form action={uitloggen}><button className="btn btn--ghost" type="submit">Uitloggen</button></form>
          </div>
        </div>
      </section>
    </>
  );
}

function Paginas({ paginas, url }: { paginas: PaginaCijfers[]; url: (pad: string) => string }) {
  return (
    <div className="lp-table-wrap">
      <table className="lp-table stat-table">
        <caption>
          Scrolldiepte: het deel van de bezoeken dat minstens zo ver in de inhoud kwam (zonder footer). Klik op een pagina voor de kliks op die pagina.
        </caption>
        <thead>
          <tr>
            <th scope="col">Pagina</th>
            <th scope="col" className="lp-num">Bezoeken</th>
            <th scope="col" className="lp-num">25%</th>
            <th scope="col" className="lp-num">50%</th>
            <th scope="col" className="lp-num">75%</th>
            <th scope="col" className="lp-num">Einde</th>
            <th scope="col" className="lp-num">Kliks</th>
          </tr>
        </thead>
        <tbody>
          {paginas.map((p) => (
            <tr key={p.pad}>
              <th scope="row"><Link href={url(p.pad)} prefetch={false}>{naam(p.pad)}</Link></th>
              <td className="lp-num">{num.format(p.bezoeken)}</td>
              {[p.s25, p.s50, p.s75, p.s100].map((s, i) => {
                const pct = deel(s, p.bezoeken);
                return <td key={i} className="lp-num" style={{ background: `color-mix(in srgb, var(--blue) ${pct * 0.3}%, var(--surface))` }}>{pct}%</td>;
              })}
              <td className="lp-num">{num.format(p.kliks)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Scroll({ p }: { p: PaginaCijfers }) {
  const stappen: [string, number][] = [["Een kwart", p.s25], ["De helft", p.s50], ["Driekwart", p.s75], ["Het einde", p.s100]];
  return (
    <>
      <h2 className="stat-kop">Hoe ver bezoekers komen</h2>
      <dl className="stat-bars">
        {stappen.map(([label, n]) => {
          const pct = deel(n, p.bezoeken);
          return (
            <div key={label}>
              <dt>{label}</dt>
              <dd><span className="stat-bar" style={{ width: `${pct * 0.7}%` }} aria-hidden="true" /> {pct}% <small>({num.format(n)})</small></dd>
            </div>
          );
        })}
      </dl>
    </>
  );
}

function Kliks({ kliks }: { kliks: Statistieken["kliks"] }) {
  if (!kliks.length) return <p className="lp-muted">Nog geen kliks in deze periode.</p>;
  return (
    <div className="lp-table-wrap">
      <table className="lp-table stat-table">
        <thead>
          <tr>
            <th scope="col">Knop of link</th>
            <th scope="col">Gaat naar</th>
            <th scope="col">Plek</th>
            <th scope="col" className="lp-num">Kliks</th>
          </tr>
        </thead>
        <tbody>
          {kliks.map((k) => (
            <tr key={`${k.plek}|${k.doel}|${k.label}`}>
              <th scope="row">{k.label}</th>
              <td className="stat-doel">{k.doel || "knop op de pagina"}</td>
              <td>{k.plek}</td>
              <td className="lp-num">{num.format(k.aantal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
