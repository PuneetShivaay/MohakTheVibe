import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProducts, cloudinaryUrl } from "@/lib/catalog";
import { collections, getCollection, getProductsByCollection, nonEmptyCollections } from "@/lib/products";
import { cn } from "@/lib/utils";
import { CollectionTile, threeAcross } from "@/components/CollectionTiles";
import { LayeredImages } from "@/components/LayeredImages";
import { collectionCover, collectionCoverSource, ProductCard, productGridClass } from "@/components/ProductCard";
import { SeeAllCategories } from "@/components/SeeAllCategories";
import { FadeIn } from "@/components/FadeIn";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbJsonLd, socialMeta } from "@/lib/seo";
import { Reveal } from "@/components/Reveal";
import { Eyebrow, SectionHeading } from "@/components/SectionHeading";

type Params = { params: Promise<{ slug: string }> };

// Static export: one HTML page per collection, unknown slugs 404
export const dynamicParams = false;

export function generateStaticParams() {
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const collection = getCollection((await params).slug);
  if (!collection) return {};
  const title = `${collection.name} Earrings & Jewellery Collection`;
  const description = collection.description;
  const path = `/collections/${collection.slug}`;
  const products = await getProducts();
  const empty = getProductsByCollection(products, collection.slug).length === 0;
  return {
    title,
    description,
    alternates: { canonical: path },
    ...socialMeta({ title, description, path, image: collectionCover(collection, products) }),
    // A collection with no products yet should not appear in search results
    robots: empty ? { index: false, follow: true } : undefined,
  };
}

export default async function CollectionPage({ params }: Params) {
  const collection = getCollection((await params).slug);
  if (!collection) notFound();

  const products = await getProducts();
  const items = getProductsByCollection(products, collection.slug);
  const others = nonEmptyCollections(products).filter((c) => c.slug !== collection.slug);
  const cover = collectionCover(collection, products);
  // Small print: another piece from the collection, so it never repeats the cover
  const coverSource = collectionCoverSource(collection, products);
  const detailProduct = items.find((p) => p.image !== coverSource);
  const detail = detailProduct ? cloudinaryUrl(detailProduct.image, 600) : undefined;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Collections", path: "/#collections" },
          { name: collection.name, path: `/collections/${collection.slug}` },
        ])}
      />
      {/* Intro: text beside the cover photo */}
      <section className="pt-28 md:pt-36 pb-section px-6 md:px-12">
        <div className="max-w-site mx-auto grid md:grid-cols-2 gap-10 md:gap-20 items-center">
          <FadeIn>
            <nav aria-label="Breadcrumb" className="mb-8 text-eyebrow uppercase text-foreground/60">
              <Link href="/#collections" className="tap-area hover:text-brand-gold transition-colors">
                Collections
              </Link>
              <span className="mx-3 text-brand-gold">/</span>
              <span aria-current="page">{collection.name}</span>
            </nav>
            <Eyebrow className="mb-4">{collection.tagline}</Eyebrow>
            {/* Smaller on phones: a long single word such as "Contemporary" is wider than the screen at 56px */}
            <h1 className="font-headline text-display-xl max-sm:text-[2.75rem] break-words hyphens-auto">
              {collection.name}
            </h1>
            <p className="mt-8 max-w-md text-foreground/70 font-light leading-relaxed">{collection.description}</p>
            <p className="mt-6 text-eyebrow uppercase text-foreground/60">
              {items.length} {items.length === 1 ? "piece" : "pieces"}
            </p>
          </FadeIn>
          {cover && (
            <FadeIn delay={150} className="lg:mr-8 lg:mb-8">
              <LayeredImages
                main={cover}
                mainAlt={`${collection.name} collection`}
                detail={detail}
                detailAlt={detailProduct?.name}
                priority
              />
            </FadeIn>
          )}
        </div>
      </section>

      {/* Pieces */}
      <section className="py-section px-6 md:px-12 bg-card">
        <div className="max-w-site mx-auto">
          {items.length > 0 ? (
            <>
              <Reveal className="mb-14 md:mb-16">
                <SectionHeading eyebrow={collection.name} title={<>The <em>pieces</em></>} />
              </Reveal>
              <div className={cn("grid mx-auto gap-x-4 md:gap-x-8 gap-y-14", productGridClass(items.length))}>
                {items.map((product, i) => (
                  <Reveal key={product.id} delay={(i % 4) * 100}>
                    <ProductCard product={product} showCollection={false} />
                  </Reveal>
                ))}
              </div>
            </>
          ) : (
            <Reveal className="text-center">
              <SectionHeading
                eyebrow="Coming soon"
                title={
                  <>
                    New <em>{collection.name.toLowerCase()}</em> are on their way
                  </>
                }
                description="We are adding pieces to this collection. Meanwhile, browse our other categories."
              />
            </Reveal>
          )}
          <Reveal className="mt-16 md:mt-20 text-center">
            <SeeAllCategories prominent />
          </Reveal>
        </div>
      </section>

      {/* Other collections */}
      {others.length > 0 && (
        <section className="py-section px-6 md:px-12">
          <div className="max-w-site mx-auto">
            <Reveal className="mb-12">
              <SectionHeading align="left" eyebrow="Keep exploring" title={<>More <em>collections</em></>} />
            </Reveal>
            <div className="grid md:grid-cols-6 gap-4 md:gap-6">
              {others.map((c, i) => {
                const { span, wide } = threeAcross(i, others.length);
                return (
                  <Reveal key={c.slug} delay={(i % 3) * 120} className={span}>
                    <CollectionTile
                      collection={c}
                      count={getProductsByCollection(products, c.slug).length}
                      cover={collectionCover(c, products)}
                      wide={wide}
                    />
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
