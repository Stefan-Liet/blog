import type { Metadata } from "next";
import Link from "next/link";
import { Poppins } from "next/font/google";
import { Logo } from "@/components/Logo";
import { clusters, site } from "@/lib/site";
import "./themes/pro.css";
import "./globals.css";

const brand = Poppins({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-brand-src", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { siteName: site.name, locale: "nl_NL", type: "website" },
  alternates: { canonical: "/" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={brand.variable}>
      <body>
        <a className="skip" href="#inhoud">Naar de inhoud</a>
        <header className="nav">
          <div className="wrap nav__inner">
            <Link href="/" className="nav__brand" aria-label="Lampenwijzer, naar de homepage">
              <Logo size={36} withTagline />
            </Link>
            <div className="nav__tools">
              <Link className="nav__quiet" href="/producten/">Producten vergelijken</Link>
              <Link className="btn btn--amber nav__cta" href="/lichtplan/">Gratis lichtplan</Link>
            </div>
          </div>
          <nav className="menubar" aria-label="Hoofdmenu">
            <ul className="wrap nav__links">
              <li><Link href="/onderwerpen/overstappen-op-led/">Overstappen op LED</Link></li>
              <li><Link href="/onderwerpen/toepassingen/">Toepassingen</Link></li>
              <li><Link href="/onderwerpen/kennisbank/">Kennisbank</Link></li>
              <li><Link href="/producten/">Producten</Link></li>
              <li><Link href="/calculators/led-besparing/">Calculator</Link></li>
              <li><Link href="/lichtplan/">Lichtplan</Link></li>
            </ul>
          </nav>
        </header>

        <main id="inhoud">{children}</main>

        <footer className="footer">
          <div className="wrap">
            <div className="footer__mast">
              <Logo size={40} tone="inverse" withTagline />
              <p className="footer__tag">{site.tagline}</p>
            </div>
            <div className="footer__cols">
              <div>
                <h2 className="footer__head">Onderwerpen</h2>
                <ul>
                  {clusters.map((c) => (
                    <li key={c.slug}><Link href={`/onderwerpen/${c.slug}/`}>{c.title}</Link></li>
                  ))}
                </ul>
              </div>
              <div>
                <h2 className="footer__head">Tools</h2>
                <ul>
                  <li><Link href="/producten/">Producten vergelijken</Link></li>
                  <li><Link href="/calculators/led-besparing/">LED-besparingscalculator</Link></li>
                  <li><Link href="/lichtplan/">Gratis lichtplan</Link></li>
                </ul>
              </div>
              <div>
                <h2 className="footer__head">Over</h2>
                <ul>
                  <li><Link href="/over/">Over Lampenwijzer</Link></li>
                  <li><Link href="/huisstijl/">Huisstijl en logo</Link></li>
                  <li><Link href="/privacy/">Privacyverklaring</Link></li>
                </ul>
              </div>
            </div>
            <p className="footer__legal">
              Lampenwijzer is een initiatief van {site.owner}. Waar we producten van {site.owner} of het eigen merk Lighto
              noemen, staat dat erbij. Lees <Link href="/over/">hoe we werken</Link>.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
