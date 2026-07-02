import Link from "next/link";
import { Logo } from "./Logo";

const links = [
  { href: "/baskets", label: "Baskets" },
  { href: "/stocks", label: "Stocks" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-100 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <nav className="container-page flex h-16 items-center justify-between">
        <Logo />
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-gray-50 hover:text-ink"
            >
              {l.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin" className="hidden text-sm font-medium text-gray-400 hover:text-gray-600 sm:inline">
            Admin
          </Link>
          <Link href="/baskets" className="btn-primary">
            Explore Baskets
          </Link>
        </div>
      </nav>
    </header>
  );
}
