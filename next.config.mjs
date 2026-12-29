// Samengevoegde pagina's: het oude adres verwijst blijvend door naar de pagina die het onderwerp nu behandelt.
const MERGED = [
  ["/kennisbank/nen-en-12464-1", "/artikelen/nen-en-12464-1/"],
  ["/kennisbank/ugr", "/artikelen/ugr-waarde/"],
  ["/kennisbank/t8-en-t5", "/artikelen/t5-of-t8-led-tl/"],
  ["/kennisbank/terugverdientijd", "/artikelen/terugverdientijd-led-verlichting/"],
  ["/kennisbank/energiebesparingsplicht", "/energiebesparingsplicht/"],
  ["/onderwerpen/kennisbank", "/kennisbank/"],
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  trailingSlash: true,
  poweredByHeader: false,
  async redirects() {
    return MERGED.map(([source, destination]) => ({ source, destination, statusCode: 301 }));
  },
  async headers() {
    // Downloads (whitepapers) niet laten indexeren: de pagina /whitepaper/ is de ingang.
    return [{ source: "/downloads/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] }];
  },
};

export default nextConfig;
