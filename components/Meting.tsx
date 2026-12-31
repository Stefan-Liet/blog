"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { MAX_KLIKS, SCROLL_STAPPEN, schoonPad, type Klik, type Meting as Bericht } from "@/lib/meting";

/**
 * Telt bezoeken, scrolldiepte en kliks per pagina, zonder te weten wie er kijkt: geen cookies, geen opslag in de
 * browser, geen bezoeker-ID. Alles gaat in één bericht weg zodra de bezoeker de pagina verlaat of de tab wegklikt.
 *
 * Wat iemand intypt, wordt nooit gemeten. Staat er ingevulde tekst op een knop, geef die dan een vaste naam met
 * data-meting="...". Met data-meting-pad="..." krijgt een pagina een vaste naam in de cijfers (zie not-found.tsx).
 */
export function Meting() {
  const path = usePathname();
  useEffect(() => volgPagina(path), [path]);
  return null;
}

function volgPagina(path: string) {
  const pad = document.querySelector<HTMLElement>("[data-meting-pad]")?.dataset.metingPad ?? schoonPad(path);
  if (navigator.webdriver || pad.startsWith("/statistieken/")) return;

  let gezien = document.visibilityState === "visible"; // Een tab die op de achtergrond blijft, is geen bezoek.
  let gemeld = false;
  let diepte = 0;
  let gemeldeDiepte = 0;
  let kliks: Klik[] = [];
  let frame = 0;

  // Diepte binnen de inhoud, dus zonder footer: 100% is het einde van de pagina zelf.
  const meetDiepte = () => {
    frame = 0;
    const r = document.getElementById("inhoud")?.getBoundingClientRect();
    if (r && r.height > 0) diepte = Math.max(diepte, Math.min(100, Math.round(((window.innerHeight - r.top) / r.height) * 100)));
  };
  const onScroll = () => {
    frame ||= requestAnimationFrame(meetDiepte);
  };
  // Ook zonder scrollen is er al een deel in beeld; even wachten tot de pagina haar echte hoogte heeft.
  const eersteMeting = window.setTimeout(meetDiepte, 1000);

  const onClick = (e: MouseEvent) => {
    const el = e.target instanceof Element ? e.target.closest<HTMLElement>("a[href], button, summary") : null;
    if (el && (e.type === "click" || (e.button === 1 && el.tagName === "A")) && kliks.length < MAX_KLIKS) kliks.push(beschrijf(el));
  };

  const verstuur = () => {
    if (!gezien) return;
    const scroll = SCROLL_STAPPEN.filter((s) => s > gemeldeDiepte && s <= diepte);
    if (gemeld && !scroll.length && !kliks.length) return;
    const bericht: Bericht = { pad, bezoek: !gemeld, scroll, kliks };
    navigator.sendBeacon("/api/meting/", new Blob([JSON.stringify(bericht)], { type: "application/json" }));
    gemeld = true;
    gemeldeDiepte = Math.max(gemeldeDiepte, diepte);
    kliks = [];
  };
  const onVisibility = () => (document.visibilityState === "visible" ? (gezien = true) : verstuur());

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pagehide", verstuur);
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("click", onClick, true);
  document.addEventListener("auxclick", onClick, true);
  return () => {
    clearTimeout(eersteMeting);
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pagehide", verstuur);
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("click", onClick, true);
    document.removeEventListener("auxclick", onClick, true);
    verstuur();
  };
}

function beschrijf(el: HTMLElement): Klik {
  const kop = el.querySelector("h2, h3, h4")?.textContent;
  const label = (el.dataset.meting || kop || el.textContent || el.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
  return { plek: plek(el), label: label.slice(0, 80) || "(afbeelding)", doel: el instanceof HTMLAnchorElement ? doel(el) : "" };
}

function plek(el: Element) {
  if (el.closest("header.nav")) return "Menu";
  if (el.closest(".sticky-cta")) return "Vaste knop";
  if (el.closest("footer.footer")) return "Footer";
  return el.closest(".promo") ? "Reclameblok" : "Pagina";
}

/** Waar een link heen gaat, zonder zoekopdracht: daar kunnen persoonlijke codes in staan. */
function doel(a: HTMLAnchorElement) {
  if (a.protocol === "mailto:") return "E-mail";
  if (a.protocol === "tel:") return "Telefoon";
  if (a.origin !== location.origin) return (a.host + a.pathname).slice(0, 200);
  if (/\.[a-z0-9]+$/i.test(a.pathname)) return a.pathname;
  const zelfdePagina = schoonPad(a.pathname) === schoonPad(location.pathname);
  return zelfdePagina && a.hash ? a.hash : schoonPad(a.pathname);
}
