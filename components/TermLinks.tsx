import Link from "next/link";
import { termLinksFor } from "@/lib/glossary";

/** Korte regel met links naar kennisbankbegrippen, voor onder calculators en tools. */
export function TermLinks({ slugs, label = "Uitleg in de kennisbank" }: { slugs: string[]; label?: string }) {
  const terms = termLinksFor(slugs);
  if (!terms.length) return null;
  return (
    <p className="termlinks">
      <span className="termlinks__label">{label}:</span>{" "}
      {terms.map((t, i) => (
        <span key={t.slug}>
          {i > 0 && " · "}
          <Link href={t.href} title={t.short}>{t.term}</Link>
        </span>
      ))}
    </p>
  );
}
