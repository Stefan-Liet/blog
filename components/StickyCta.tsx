"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

/** Vaste knop onderaan op mobiel, overal behalve in de lichtplantool zelf. */
export function StickyCta() {
  const path = usePathname() ?? "";
  if (path.startsWith("/lichtplan")) return null;
  return (
    <>
      <div className="sticky-cta-spacer" aria-hidden="true" />
      <div className="sticky-cta">
        <Link className="btn btn--amber" href="/lichtplan/">Maak gratis een lichtplan</Link>
      </div>
    </>
  );
}
