import Link from "next/link";

export default function NotFound() {
  return (
    <header className="page-head" data-meting-pad="/404/">
      <div className="wrap">
        <h1>Deze pagina bestaat niet.</h1>
        <p>Misschien is ze verplaatst. <Link href="/">Terug naar de homepage</Link>.</p>
      </div>
    </header>
  );
}
