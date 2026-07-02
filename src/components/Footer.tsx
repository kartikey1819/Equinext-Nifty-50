import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-gray-100 bg-gray-50/60">
      <div className="container-page py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 max-w-sm text-sm text-gray-500">
              Equinext Strategies builds research-backed baskets of high-quality stocks,
              packaged as simple products so you can invest with conviction.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-ink">Explore</h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><Link href="/baskets" className="hover:text-brand-600">All Baskets</Link></li>
              <li><Link href="/stocks" className="hover:text-brand-600">Stock Universe</Link></li>
              <li><Link href="/about" className="hover:text-brand-600">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-ink">Legal</h4>
            <ul className="mt-3 space-y-2 text-sm text-gray-500">
              <li><span className="cursor-default">Disclosures</span></li>
              <li><span className="cursor-default">Privacy Policy</span></li>
              <li><span className="cursor-default">Terms of Use</span></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 border-t border-gray-200 pt-6 text-xs leading-relaxed text-gray-400">
          <p>
            © {new Date().getFullYear()} Equinext Strategies. For informational purposes only.
            Investments in securities markets are subject to market risks; read all related
            documents carefully before investing. Past performance is not indicative of future
            returns. This platform does not constitute investment advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
