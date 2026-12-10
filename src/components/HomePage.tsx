import { useMemo, useState } from 'react';
import { ArrowRight, Star } from 'lucide-react';
import { AppRoute, Product, Review } from '../types';
import {
  BUSINESS_PHONE_DISPLAY,
  FREE_SHIPPING_THRESHOLD_PKR,
  HERO_IMAGE_PATH,
  formatPkr,
} from '../data/catalog';
import { ProductCard } from './ProductCard';
import { ResilientImage } from './ResilientImage';

interface HomePageProps {
  products: Product[];
  reviews: Review[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, size: string, unitPricePkr: number, maxStock: number) => void;
}

type ShelfFilter = 'All' | 'Featured' | 'Best Seller' | 'New Arrival';

export function HomePage({
  products,
  reviews,
  onNavigate,
  onAddToCart,
}: HomePageProps) {
  const [shelfFilter, setShelfFilter] = useState<ShelfFilter>('All');

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const displayedProducts = useMemo(() => {
    const filtered =
      shelfFilter === 'All'
        ? activeProducts
        : activeProducts.filter((p) => p.collectionTag === shelfFilter);
    return (filtered.length > 0 ? filtered : activeProducts).slice(0, 6);
  }, [activeProducts, shelfFilter]);

  const publishedReviews = useMemo(
    () => reviews.filter((r) => r.isPublished).slice(0, 3),
    [reviews]
  );

  const filterTabs: { label: string; value: ShelfFilter }[] = [
    { label: 'All Signatures', value: 'All' },
    { label: 'Featured', value: 'Featured' },
    { label: 'Best Sellers', value: 'Best Seller' },
    { label: 'New Arrivals', value: 'New Arrival' },
  ];

  return (
    <div>
      {/* Section 1: Editorial Split Hero */}
      <section className="bg-[#171717] text-white">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 px-4 sm:px-8 lg:px-12 py-14 lg:py-20 flex flex-col justify-center">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#C9A15B] mb-4">
              Fine Fragrances · Pakistan
            </p>
            <h1
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.08] tracking-tight text-white mb-5"
              style={{ textWrap: 'balance' }}
            >
              Signature Extraits Crafted for Lasting Presence
            </h1>
            <p className="text-base text-white/80 leading-relaxed max-w-xl mb-8">
              Discover small-batch oud, amber, and floral perfumes formulated for depth and longevity in Pakistan&apos;s climate—priced transparently in PKR with nationwide Cash on Delivery.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop' })}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#C9A15B] text-[#171717] text-sm font-semibold whitespace-nowrap hover:bg-[#D6B16E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() =>
                  onNavigate({
                    page: 'product',
                    slug: 'signature-discovery-coffret',
                  })
                }
                className="inline-flex items-center px-6 py-3.5 border border-white/25 text-white text-sm font-medium whitespace-nowrap hover:border-[#C9A15B] hover:text-[#C9A15B] transition-colors cursor-pointer"
              >
                Explore Discovery Set
              </button>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-white/70">
              <span>Cash on Delivery Nationwide</span>
              <span aria-hidden="true">·</span>
              <span>Free Delivery Over {formatPkr(FREE_SHIPPING_THRESHOLD_PKR)}</span>
              <span aria-hidden="true">·</span>
              <span>Order Desk: {BUSINESS_PHONE_DISPLAY}</span>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[320px] lg:min-h-[540px] relative bg-[#222222]">
            <ResilientImage
              src={HERO_IMAGE_PATH}
              alt="E.K PERFUMES luxury fragrance bottles on warm travertine stone"
              fallbackTitle="E.K PERFUMES"
              className="w-full h-full lg:h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Section 2: Curated Collection Shelf */}
      <section className="py-16 lg:py-20 bg-[#F4EFE6]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-2">
                The Collection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717]">
                Curated House Fragrances
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="Filter collection highlights"
              className="flex flex-wrap items-center gap-1.5 bg-white p-1 border border-[#171717]/10"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.value}
                  role="tab"
                  aria-selected={shelfFilter === tab.value}
                  type="button"
                  onClick={() => setShelfFilter(tab.value)}
                  className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    shelfFilter === tab.value
                      ? 'bg-[#171717] text-white'
                      : 'text-[#171717]/70 hover:text-[#171717]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'shop' })}
              className="inline-flex items-center gap-2 px-7 py-3 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
            >
              <span>View Full Collection</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Section 3: Why Choose E.K PERFUMES & Verified Reviews */}
      <section className="py-16 lg:py-20 bg-white border-t border-[#171717]/8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-2">
              The E.K Standard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mb-3">
              Why Choose E.K PERFUMES
            </h2>
            <p className="text-base text-[#171717]/70 leading-relaxed">
              Every flacon is blended, rested, and sealed for authentic projection and straightforward ordering across Pakistan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <div className="p-6 bg-[#FAF7F2] border border-[#171717]/8">
              <p className="text-xs font-semibold text-[#8C6829] mb-2">01. Longevity</p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mb-2">
                Extrait Strength
              </h3>
              <p className="text-sm text-[#171717]/75 leading-relaxed">
                High-concentration aromatic oils blended to endure 8–12 hours on fabric and skin.
              </p>
            </div>

            <div className="p-6 bg-[#FAF7F2] border border-[#171717]/8">
              <p className="text-xs font-semibold text-[#8C6829] mb-2">02. Convenience</p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mb-2">
                Nationwide COD
              </h3>
              <p className="text-sm text-[#171717]/75 leading-relaxed">
                Pay in cash at your doorstep anywhere in Karachi, Lahore, Islamabad, and beyond.
              </p>
            </div>

            <div className="p-6 bg-[#FAF7F2] border border-[#171717]/8">
              <p className="text-xs font-semibold text-[#8C6829] mb-2">03. Transparency</p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mb-2">
                Clear PKR Pricing
              </h3>
              <p className="text-sm text-[#171717]/75 leading-relaxed">
                Honest bottle sizes from 30ml to 100ml with no hidden charges at checkout.
              </p>
            </div>

            <div className="p-6 bg-[#FAF7F2] border border-[#171717]/8">
              <p className="text-xs font-semibold text-[#8C6829] mb-2">04. Concierge</p>
              <h3 className="font-display text-2xl font-semibold text-[#171717] mb-2">
                Direct Support
              </h3>
              <p className="text-sm text-[#171717]/75 leading-relaxed">
                Need scent guidance or order updates? Reach us directly on {BUSINESS_PHONE_DISPLAY}.
              </p>
            </div>
          </div>

          {/* Adjacent Customer Reviews */}
          <div className="pt-12 border-t border-[#171717]/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-1">
                  Client Impressions
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717]">
                  Verified Customer Reviews
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate({ page: 'contact' })}
                className="text-sm font-medium text-[#171717] underline underline-offset-4 hover:text-[#8C6829] transition-colors cursor-pointer self-start sm:self-auto"
              >
                Share your feedback
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {publishedReviews.map((review) => (
                <blockquote
                  key={review.id}
                  className="p-6 bg-[#F4EFE6] border border-[#171717]/8 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div
                      className="flex items-center gap-1 text-[#C9A15B] mb-3"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: Math.min(5, Math.max(1, review.rating)) }).map(
                        (_, idx) => (
                          <Star
                            key={idx}
                            className="w-4 h-4 fill-current"
                            aria-hidden="true"
                          />
                        )
                      )}
                    </div>
                    <p className="text-sm text-[#171717]/85 leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <footer className="pt-4 border-t border-[#171717]/10 text-xs">
                    <p className="font-semibold text-[#171717]">
                      {review.customerName}
                    </p>
                    <p className="text-[#171717]/60 mt-0.5">
                      {review.city} · {review.productName}
                    </p>
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
