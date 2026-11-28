"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Gift, Heart, Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { useGiftBox } from "@/hooks/use-gift-box";
import { useWishlist } from "@/hooks/use-wishlist";
import { cn } from "@/lib/utils";
import { GIFT_BOX_LINK, GIFTING_LINK, MARKETPLACES, NAV_LINKS, navLinksRight, PAGE_LINKS, SITE_LINKS } from "@/lib/site";

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="text-eyebrow uppercase hover:text-brand-gold transition-colors">
      {label}
    </Link>
  );
}

// Count badge shared by the wishlist heart and the gift box icon
const badgeClass =
  "absolute -top-2 -right-2.5 min-w-4 h-4 px-1 rounded-full bg-brand-copper text-white text-[0.6875rem] leading-4 text-center";

// `journal`: show the Journal link (the layout passes true once an article is published).
// Gifting is the gift icon beside the heart on the bar; in the mobile menu it is a text entry.
// The full link row needs about 1280px, so below that the menu button is used (laptops included).
export function Navbar({ journal = false }: { journal?: boolean }) {
  const rightLinks = navLinksRight(journal);
  const allLinks = [...NAV_LINKS.left, GIFTING_LINK, ...rightLinks];
  const giftBox = useGiftBox();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = React.useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const wishlist = useWishlist();

  // Only the home page has a full-bleed hero to sit over; other pages get the solid bar
  const overHero = pathname === "/" && !isScrolled && !mobileMenuOpen;

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Lock page scroll and allow Escape to close while the mobile menu is open
  React.useEffect(() => {
    if (!mobileMenuOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={cn(
          "fixed top-0 inset-x-0 z-[100] transition-all duration-500 ease-out-soft",
          overHero
            ? "bg-transparent text-white py-5 md:py-7"
            : "bg-background/90 text-foreground backdrop-blur-md border-b border-border py-3"
        )}
      >
        <nav
          aria-label="Main"
          className="max-w-site mx-auto px-6 md:px-12 grid grid-cols-[1fr_auto_1fr] items-center"
        >
          {/* Left: desktop links, mobile menu button */}
          <div className="flex items-center gap-8">
            <button
              type="button"
              className="xl:hidden -ml-3 p-3 hover:text-brand-gold transition-colors"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X className="h-5 w-5" strokeWidth={1.25} /> : <Menu className="h-5 w-5" strokeWidth={1.25} />}
            </button>
            <div className="hidden xl:flex items-center gap-8">
              {NAV_LINKS.left.map((link) => (
                <NavLink key={link.href} {...link} />
              ))}
            </div>
          </div>

          {/* Centre: logo mark */}
          <Link href="/" aria-label="Mohak – The Vibe, home" onClick={() => setMobileMenuOpen(false)}>
            <BrandLogo compact />
          </Link>

          {/* Right: desktop links, gift box (all sizes); wishlist and theme from xl, in the menu below that */}
          <div className="flex items-center justify-end gap-8">
            <div className="hidden xl:flex items-center gap-8">
              {rightLinks.map((link) => (
                <NavLink key={link.href} {...link} />
              ))}
            </div>
            <Link
              href={giftBox.count > 0 ? GIFT_BOX_LINK.href : GIFTING_LINK.href}
              onClick={() => setMobileMenuOpen(false)}
              aria-label={`Gifting${giftBox.count ? `, ${giftBox.count} in your gift box` : ""}`}
              title={giftBox.count > 0 ? "Your gift box" : "Gifting"}
              // Invisible ::after gives the 16px icon a ~44px touch area
              className="relative hover:text-brand-gold transition-colors after:absolute after:-inset-3.5 after:content-['']"
            >
              <Gift className="w-4 h-4" strokeWidth={1.25} />
              {giftBox.count > 0 && (
                <span aria-hidden className={badgeClass}>
                  {giftBox.count}
                </span>
              )}
            </Link>
            <Link
              href={PAGE_LINKS.wishlist}
              onClick={() => setMobileMenuOpen(false)}
              aria-label={`Wishlist${wishlist.ids.length ? `, ${wishlist.ids.length} saved` : ""}`}
              // Invisible ::after gives the 16px icon a ~44px touch area. Below xl the wishlist lives in the menu.
              className="relative hidden xl:block hover:text-brand-gold transition-colors after:absolute after:-inset-3.5 after:content-['']"
            >
              <Heart className="w-4 h-4" strokeWidth={1.25} />
              {wishlist.ids.length > 0 && (
                <span aria-hidden className={badgeClass}>
                  {wishlist.ids.length}
                </span>
              )}
            </Link>
            {/* Below xl the theme switch lives in the menu */}
            <ThemeToggle className="hidden xl:inline-flex" />
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-0 z-[99] bg-background xl:hidden transition-all duration-500 ease-out-soft",
          mobileMenuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none invisible"
        )}
      >
        <div className="flex flex-col h-full pt-28 pb-12 px-6 sm:px-12 overflow-y-auto">
          <nav aria-label="Mobile" className="flex flex-col">
            {allLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-headline text-display-sm border-b border-border py-5 hover:text-brand-gold transition-colors"
              >
                {link.label}
                {link.href === GIFTING_LINK.href && giftBox.count > 0 && (
                  <span className="ml-3 align-middle font-body text-sm text-brand-gold">{giftBox.count} in your box</span>
                )}
              </Link>
            ))}
            <Link
              href={PAGE_LINKS.wishlist}
              onClick={() => setMobileMenuOpen(false)}
              className="font-headline text-display-sm border-b border-border py-5 hover:text-brand-gold transition-colors"
            >
              Wishlist
              {wishlist.ids.length > 0 && (
                <span className="ml-3 align-middle font-body text-sm text-brand-gold">{wishlist.ids.length} saved</span>
              )}
            </Link>
            <ThemeToggle labelled />
          </nav>

          <div className="mt-auto pt-12 space-y-8">
            <div>
              <p className="text-eyebrow uppercase text-brand-gold mb-4">Also available on</p>
              <div className="flex gap-6 text-sm">
                {MARKETPLACES.map((m) => (
                  <a key={m.label} href={m.href} target="_blank" rel="noopener noreferrer" className="tap-area border-b border-foreground/30 pb-0.5 hover:text-brand-gold hover:border-brand-gold transition-colors">
                    {m.label}
                  </a>
                ))}
              </div>
            </div>
            <div>
              <p className="text-eyebrow uppercase text-brand-gold mb-4">Connect</p>
              <div className="flex gap-6 text-sm">
                <a href={SITE_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="tap-area border-b border-foreground/30 pb-0.5 hover:text-brand-gold hover:border-brand-gold transition-colors">
                  Instagram
                </a>
                <a href={SITE_LINKS.youtube} target="_blank" rel="noopener noreferrer" className="tap-area border-b border-foreground/30 pb-0.5 hover:text-brand-gold hover:border-brand-gold transition-colors">
                  YouTube
                </a>
                <a href={SITE_LINKS.whatsappChat} target="_blank" rel="noopener noreferrer" className="tap-area border-b border-foreground/30 pb-0.5 hover:text-brand-gold hover:border-brand-gold transition-colors">
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
