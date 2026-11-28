import Link from "next/link";
import { Instagram, Linkedin, Mail, MapPin, MessageCircle, Phone, Youtube } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { FooterWordmark } from "./FooterWordmark";
import { getProducts } from "@/lib/catalog";
import { hasJournal } from "@/lib/journal";
import { nonEmptyCollections } from "@/lib/products";
import { CONTACT, GIFTING_LINK, LEGAL_LINKS, MARKETPLACES, navLinksRight, SHOP_LINKS, SITE_LINKS, TRUST_POINTS } from "@/lib/site";

const columnTitle = "text-eyebrow uppercase text-brand-gold mb-5";
// Taller on phones so stacked links are thumb-sized
const columnLink = "inline-block py-2.5 md:py-1 text-sm text-foreground/70 hover:text-brand-gold transition-colors";

export async function Footer() {
  const year = new Date().getFullYear();
  const collections = nonEmptyCollections(await getProducts());

  return (
    <footer className="bg-background border-t border-border pt-10 md:pt-12 pb-8 px-6 md:px-12 overflow-hidden">
      {/* Trust line */}
      <ul className="max-w-site mx-auto flex flex-col sm:flex-row sm:flex-wrap items-center justify-center gap-x-10 gap-y-2 pb-8 mb-10 border-b border-border text-eyebrow uppercase text-foreground/70 text-center">
        {TRUST_POINTS.map((point) => (
          <li key={point} className="flex items-center gap-3">
            <span aria-hidden className="w-1 h-1 rounded-full bg-brand-gold" />
            {point}
          </li>
        ))}
      </ul>

      {/* Four columns on desktop (brand and contact, shop, collections, company) so no list is stacked under
          another; the tallest column sets the height. Phones: brand full width, then two columns. */}
      <div className="max-w-site mx-auto grid gap-x-6 gap-y-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr] pb-10 border-b border-border">
        {/* Brand and contact */}
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <BrandLogo className="items-start" />
          <p className="mt-5 max-w-xs text-sm text-foreground/70 font-light leading-relaxed">
            Handpicked jewellery for the woman who wears her vibe with confidence.
          </p>
          <div className="mt-5 flex gap-5">
            <a href={SITE_LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Mohak on Instagram" className="-m-2 p-2 text-brand-gold hover:opacity-70 transition-opacity">
              <Instagram className="w-5 h-5" strokeWidth={1.25} />
            </a>
            <a href={SITE_LINKS.youtube} target="_blank" rel="noopener noreferrer" aria-label="Mohak on YouTube" className="-m-2 p-2 text-brand-gold hover:opacity-70 transition-opacity">
              <Youtube className="w-5 h-5" strokeWidth={1.25} />
            </a>
            <a href={SITE_LINKS.linkedin} target="_blank" rel="noopener noreferrer" aria-label="Mohak on LinkedIn" className="-m-2 p-2 text-brand-gold hover:opacity-70 transition-opacity">
              <Linkedin className="w-5 h-5" strokeWidth={1.25} />
            </a>
            <a href={SITE_LINKS.whatsappChat} target="_blank" rel="noopener noreferrer" aria-label="Chat with Mohak on WhatsApp" className="-m-2 p-2 text-brand-gold hover:opacity-70 transition-opacity">
              <MessageCircle className="w-5 h-5" strokeWidth={1.25} />
            </a>
          </div>

          <p className={`${columnTitle} mt-8`}>Get in touch</p>
          <ul className="space-y-2 text-sm text-foreground/70">
            <li className="flex items-start gap-3">
              <MapPin aria-hidden className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" strokeWidth={1.25} />
              <span>{CONTACT.location}</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone aria-hidden className="w-4 h-4 text-brand-gold shrink-0" strokeWidth={1.25} />
              <a href={CONTACT.phoneHref} className="inline-block py-1 hover:text-brand-gold transition-colors">
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail aria-hidden className="w-4 h-4 text-brand-gold shrink-0" strokeWidth={1.25} />
              <a href={`mailto:${CONTACT.email}`} className="inline-block py-1 hover:text-brand-gold transition-colors break-all">
                {CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        {/* Shop */}
        <nav aria-label="Footer shop">
          <p className={columnTitle}>Shop</p>
          <ul className="space-y-0.5">
            {[...SHOP_LINKS, GIFTING_LINK].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={columnLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Marketplaces: one link per line, same rhythm as the other columns */}
          <p className={`${columnTitle} mt-8`}>Also available on</p>
          <ul className="space-y-0.5">
            {MARKETPLACES.map((m) => (
              <li key={m.label}>
                <a href={m.href} target="_blank" rel="noopener noreferrer" className={columnLink}>
                  {m.label}
                </a>
              </li>
            ))}
            <li>
              <a href={SITE_LINKS.whatsappCatalog} target="_blank" rel="noopener noreferrer" className={columnLink}>
                WhatsApp
              </a>
            </li>
          </ul>
        </nav>

        {/* Collections */}
        <nav aria-label="Footer collections">
          <p className={columnTitle}>Collections</p>
          <ul className="space-y-0.5">
            {collections.map((c) => (
              <li key={c.slug}>
                <Link href={`/collections/${c.slug}`} className={columnLink}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Company */}
        <nav aria-label="Footer company" className="col-span-2 md:col-span-3 lg:col-span-1">
          <p className={columnTitle}>Company</p>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-0.5 lg:block lg:space-y-0.5">
            {[...navLinksRight(hasJournal()), ...LEGAL_LINKS].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={columnLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Oversized faded wordmark, animated on scroll */}
      <FooterWordmark />
      {/* !leading: a plain leading-* class loses to the label style's own line height */}
      <p className="relative z-10 max-w-site mx-auto mt-4 text-center text-eyebrow !leading-[1.9] uppercase text-foreground/50">
        © {year} Mohak – The Vibe.
        {CONTACT.gstin && <span className="block sm:inline sm:ml-3">GSTIN {CONTACT.gstin}.</span>}{" "}
        Developed by{" "}
        <a
          href={SITE_LINKS.developer}
          target="_blank"
          rel="noopener noreferrer"
          className="tap-area text-foreground/70 no-underline px-1 hover:text-brand-gold transition-colors"
        >
          Otical
        </a>
      </p>
    </footer>
  );
}
