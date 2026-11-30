import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { CartLink } from "@/components/shop/CartLink";

export function SiteHeader() {
  return (
    <header className="header">
      <div className="container header__inner">
        <Logo />
        {/* Ordinateur : menu principal (masqué sur téléphone). */}
        <nav className="header__nav" aria-label="Menu principal">
          <Link href="/#packs">Les packs</Link>
          <Link href="/#papier">Fiches de poche</Link>
          <Link href="/quiz">Quiz gratuits</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
        <div className="header__actions">
          <Link href="/packs" className="header__packs">
            <Icon name="layers" />
            <span>Tous les packs</span>
          </Link>
          <CartLink />
        </div>
      </div>
    </header>
  );
}
