import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell site-header__inner">
        <Link href="/" className="brand">
          Melbon
        </Link>
        <nav className="nav">
          <Link href="/">Archive</Link>
          <Link href="/#about">About</Link>
          <Link href="/admin">Admin</Link>
        </nav>
      </div>
    </header>
  );
}
