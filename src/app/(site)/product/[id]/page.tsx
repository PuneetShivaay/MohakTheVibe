import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { cloudinaryUrl, getProducts } from "@/lib/catalog";
import {
  type Category,
  getCategory,
  getCollection,
  getProduct,
  getRelatedProducts,
  productImages,
  productPath,
} from "@/lib/products";
import { breadcrumbJsonLd, productDescription, productJsonLd, socialMeta } from "@/lib/seo";
import { BRAND_PROMISES, SHIPPING_LINK, SITE_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { FadeIn } from "@/components/FadeIn";
import { JsonLd } from "@/components/JsonLd";
import { MobileBuyBar } from "@/components/MobileBuyBar";
import { ProductCard, marketplaceLinks, productGridClass, quietLink } from "@/components/ProductCard";
import { ProductGallery } from "@/components/ProductGallery";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { GiftButton } from "@/components/GiftButton";
import { WishlistButton } from "@/components/WishlistButton";

type Params = { params: Promise<{ id: string }> };

function Breadcrumb({ category, className }: { category?: Category; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn("text-eyebrow uppercase text-foreground/60", className)}>
      <Link href="/" className="tap-area hover:text-brand-gold transition-colors">
        Home
      </Link>
      {category && (
        <>
          <span className="mx-3 text-brand-gold">/</span>
          <Link href={`/shop/${category.slug}`} className="tap-area hover:text-brand-gold transition-colors">
            {category.name}
          </Link>
        </>
      )}
    </nav>
  );
}

// Static export: one HTML page per active product in the sheet, unknown ids 404
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const product = getProduct(await getProducts(), (await params).id);
  if (!product) return {};
  const category = getCategory(product.category);
  const title = product.name;
  const description = productDescription(product, category?.name ?? "jewellery");
  const path = productPath(product.id);
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMeta({ title, description, path, image: cloudinaryUrl(product.image, 1200) }),
  };
}

export default async function ProductPage({ params }: Params) {
  const products = await getProducts();
  const product = getProduct(products, (await params).id);
  if (!product) notFound();

  const category = getCategory(product.category);
  const collection = getCollection(product.collection);
  const related = getRelatedProducts(products, product);
  const links = marketplaceLinks(product);
  const hasListings = Object.values(product.links ?? {}).some(Boolean);
  const askText = encodeURIComponent(`Hi Mohak, I have a question about "${product.name}".`);

  return (
    <>
      <JsonLd data={productJsonLd(product, category?.name ?? "Jewellery")} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          ...(category ? [{ name: category.name, path: `/shop/${category.slug}` }] : []),
          { name: product.name, path: productPath(product.id) },
        ])}
      />

      {/* Gallery beside the details; details stay in view while the photos scroll on desktop */}
      <section className="pt-28 md:pt-36 pb-section px-6 md:px-12">
        {/* Phones stack the gallery first, so the breadcrumb moves above it; desktop keeps it in the details column.
            Only one copy is ever displayed, so screen readers meet a single breadcrumb. */}
        <Breadcrumb category={category} className="md:hidden max-w-site mx-auto mb-6" />
        <div className="max-w-site mx-auto grid md:grid-cols-2 gap-10 md:gap-16 lg:gap-20 items-start">
          <FadeIn>
            <ProductGallery images={productImages(product)} alt={product.name} />
          </FadeIn>

          <FadeIn delay={150} className="md:sticky md:top-28">
            <Breadcrumb category={category} className="hidden md:block mb-8" />

            {collection && (
              <Link
                href={`/collections/${collection.slug}`}
                className="tap-area inline-block mb-4 text-eyebrow uppercase text-brand-gold hover:text-foreground transition-colors"
              >
                {collection.name}
              </Link>
            )}
            <h1 className="font-headline text-display-sm md:text-display">{product.name}</h1>
            <p className="mt-4 font-headline text-2xl">{product.price}</p>
            {/* Same numbers as the aggregateRating structured data, which Google requires to be visible */}
            {product.rating && (
              <p
                className="mt-3 flex items-center gap-2 text-sm text-foreground/60"
                aria-label={`Rated ${product.rating.value} out of 5 from ${product.rating.count} ratings`}
              >
                <Star aria-hidden className="h-3.5 w-3.5 fill-brand-gold text-brand-gold" strokeWidth={1.25} />
                <span className="text-foreground">{product.rating.value.toFixed(1)}</span>
                <span aria-hidden>·</span>
                <span>
                  {product.rating.count.toLocaleString("en-IN")} {product.rating.count === 1 ? "rating" : "ratings"}
                </span>
              </p>
            )}

            {product.description && (
              <p className="mt-8 max-w-md text-foreground/70 font-light leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            )}

            {(product.material || product.size) && (
              <dl className="mt-8 max-w-md grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 text-sm">
                {product.material && (
                  <>
                    <dt className="text-eyebrow uppercase text-brand-gold self-center">Material</dt>
                    <dd className="text-foreground/70 font-light">{product.material}</dd>
                  </>
                )}
                {product.size && (
                  <>
                    <dt className="text-eyebrow uppercase text-brand-gold self-center">Size</dt>
                    <dd className="text-foreground/70 font-light">{product.size}</dd>
                  </>
                )}
              </dl>
            )}

            {/* First listing is the main button, the rest are outlined. On phones MobileBuyBar takes over when
                these scroll out of view. */}
            <div id="buy-buttons" className="mt-10 flex flex-col sm:flex-row flex-wrap gap-3">
              {links.map((link, i) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${hasListings ? "Buy on" : ""} ${link.label} (opens in a new tab)`.trim()}
                  className={cn(
                    "text-center text-eyebrow uppercase px-8 py-4 transition-colors",
                    i === 0
                      ? "bg-cta hover:bg-cta/90 text-cta-foreground"
                      : "border border-brand-gold/50 hover:border-brand-gold hover:text-brand-gold"
                  )}
                >
                  {hasListings ? `Buy on ${link.label}` : link.label}
                </a>
              ))}
              <WishlistButton
                id={product.id}
                name={product.name}
                withLabel
                className="text-eyebrow uppercase px-8 py-4 border border-brand-gold/50 hover:border-brand-gold hover:text-brand-gold"
              />
              <GiftButton
                id={product.id}
                name={product.name}
                className="text-eyebrow uppercase px-8 py-4 border border-brand-gold/50 hover:border-brand-gold hover:text-brand-gold"
              />
            </div>
            <p className="mt-4 text-sm text-foreground/60 font-light">
              Sending it as a gift? We wrap it and courier it anywhere in India,{" "}
              <Link href="/gifting" className={`text-foreground ${quietLink}`}>
                with no price on the parcel
              </Link>
              .
            </p>
            {hasListings && (
              <p className="mt-2 text-sm text-foreground/60 font-light">
                Delivery and returns are handled by the store you buy on.{" "}
                <Link href={SHIPPING_LINK.href} className={`text-foreground ${quietLink}`}>
                  How it works
                </Link>
              </p>
            )}
            {hasListings && (
              <p className="mt-6 text-sm text-foreground/60 font-light">
                Questions about this piece?{" "}
                <a
                  href={`${SITE_LINKS.whatsappChat}?text=${askText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`text-foreground ${quietLink}`}
                >
                  Ask us on WhatsApp
                </a>
              </p>
            )}

            <ul className="mt-10 pt-8 border-t border-border grid grid-cols-2 gap-4">
              {BRAND_PROMISES.map((promise) => (
                <li key={promise} className="flex items-center gap-3 text-eyebrow uppercase text-foreground/70">
                  <span aria-hidden className="w-1 h-1 rotate-45 bg-brand-gold" />
                  {promise}
                </li>
              ))}
            </ul>
          </FadeIn>
        </div>
      </section>

      <MobileBuyBar
        targetId="buy-buttons"
        id={product.id}
        name={product.name}
        price={product.price}
        action={{ label: hasListings ? `Buy on ${links[0].label}` : links[0].label, href: links[0].href }}
      />

      {related.length > 0 && (
        <section className="py-section px-6 md:px-12 bg-card">
          <div className="max-w-site mx-auto">
            <Reveal className="mb-14 md:mb-16">
              <SectionHeading eyebrow="Keep exploring" title={<>You may also <em>like</em></>} />
            </Reveal>
            <div className={cn("grid mx-auto gap-x-4 md:gap-x-8 gap-y-14", productGridClass(related.length))}>
              {related.map((item, i) => (
                <Reveal key={item.id} delay={i * 100}>
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
