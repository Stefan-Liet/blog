import type { Metadata } from "next";
import Link from "next/link";
import { PlanCanvas } from "@/components/lichtplan/PlanCanvas";
import { Disclaimer, EbpNote, Installation, Method, PlanTotals, PrintHeader, Quote, RoomSummary, Warnings } from "@/components/lichtplan/PlanReport";
import { PrintButton } from "@/components/lichtplan/PrintButton";
import { loadPlan } from "@/lib/lichtplan/store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Uw lichtplan", robots: { index: false, follow: false } };

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }> }) {
  const { id } = await params;
  const { t } = await searchParams;
  const data = await loadPlan(id, t ?? "");

  if (!data) {
    return (
      <header className="page-head">
        <div className="wrap">
          <h1>Lichtplan niet gevonden</h1>
          <p>
            Deze link klopt niet of is verlopen. Gebruik de link uit uw e-mail, of <Link href="/lichtplan/">maak een nieuw lichtplan</Link>.
          </p>
        </div>
      </header>
    );
  }

  const date = new Date(data.created_at).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" });
  return (
    <>
      <header className="page-head">
        <div className="wrap">
          <h1>Lichtplan {data.company}</h1>
          <p>Gemaakt op {date} voor {data.name}. Status: {data.status}.</p>
          <p className="lp-actions"><PrintButton /> <Link className="btn btn--ghost" href="/lichtplan/">Nieuw lichtplan</Link></p>
        </div>
      </header>
      <section className="section lp-section">
        <div className="wrap lp-result">
          <PrintHeader title={`Lichtplan ${data.company}`} sub={`Indicatief lichtplan · ${date}`} />
          <PlanTotals plan={data.plan} />
          <EbpNote plan={data.plan} />
          <div className="lp-canvas lp-canvas--result">
            <PlanCanvas input={data.input} mode="view" plan={data.plan} label="Lichtplan: armaturen op de plattegrond" />
          </div>
          <h3>Lichtplan per ruimte</h3>
          <RoomSummary plan={data.plan} detail />
          <Installation plan={data.plan} />
          <h3>Indicatieve offerte</h3>
          <Quote plan={data.plan} />
          <Warnings plan={data.plan} />
          <Method plan={data.plan} kwhPrice={data.input.settings.kwhPrice} current={data.input.settings.current} />
          <Disclaimer />
        </div>
      </section>
    </>
  );
}
