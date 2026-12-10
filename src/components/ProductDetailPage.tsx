import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  Share2,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { AppRoute, Product } from '../types';
import {
  FREE_SHIPPING_THRESHOLD_PKR,
  STANDARD_SHIPPING_PKR,
  formatPkr,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  product: Product | undefined;
  relatedProducts: Product[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (
    product: Product,
    size: string,
    unitPricePkr: number,
    maxStock: number,
    quantity?: number
  ) => void;
  onBuyNow: (
    product: Product,
    size: string,
    unitPricePkr: number,
    maxStock: number,
    quantity: number
  ) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  onNavigate,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product && product.variants.length > 0) {
      const available =
        product.variants.find((v) => v.stock > 0) || product.variants[0];
      setSelectedSize(available.size);
      setQuantity(1);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="bg-[#F4EFE6] min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-white border border-[#171717]/10 p-10 text-center max-w-md w-full">
          <h1 className="font-display text-3xl font-semibold text-[#171717] mb-3">
            Fragrance Not Found
          </h1>
          <p className="text-sm text-[#171717]/70 mb-6">
            This perfume may have been discontinued or moved. Browse our current collection in the shop.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="px-6 py-3 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
          >
            Back to Shop
          </button>
        </div>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.size === selectedSize) ||
    product.variants[0];
  const currentStock = activeVariant?.stock ?? 0;
  const isOutOfStock = currentStock <= 0;

  const handleCopyShareUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      setCopiedLink(false);
    }
  };

  const handleAdd = () => {
    if (!activeVariant || isOutOfStock) return;
    onAddToCart(
      product,
      activeVariant.size,
      activeVariant.pricePkr,
      activeVariant.stock,
      quantity
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleBuy = () => {
    if (!activeVariant || isOutOfStock) return;
    onBuyNow(
      product,
      activeVariant.size,
      activeVariant.pricePkr,
      activeVariant.stock,
      quantity
    );
  };

  return (
    <div className="bg-[#F4EFE6] py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#171717]/80 hover:text-[#171717] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Shop</span>
          </button>

          <button
            type="button"
            onClick={handleCopyShareUrl}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-[#171717]/15 text-xs font-medium text-[#171717] hover:border-[#171717] transition-colors cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#8C6829]" aria-hidden="true" />
                <span>Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Share Perfume</span>
              </>
            )}
          </button>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="bg-white border border-[#171717]/10 grid grid-cols-1 lg:grid-cols-12">
          {/* Left: Product Image */}
          <div className="lg:col-span-6 bg-[#FAF7F2] lg:border-r border-[#171717]/10">
            <div className="aspect-[4/3] lg:h-full w-full overflow-hidden">
              <ResilientImage
                src={product.imageUrl}
                alt={`${product.name} — ${product.concentration}`}
                fallbackTitle={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right: Contiguous Purchase Details */}
          <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#8C6829] font-medium mb-3">
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>{product.concentration}</span>
                <span aria-hidden="true">·</span>
                <span>{product.collectionTag}</span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171717] leading-tight">
                {product.name}
              </h1>
              <p className="text-base text-[#171717]/70 mt-2">
                {product.subtitle}
              </p>

              <div className="mt-6 pb-6 border-b border-[#171717]/10 flex items-baseline justify-between gap-4">
                <p className="text-2xl sm:text-3xl font-semibold text-[#171717] tabular-nums">
                  {formatPkr(activeVariant ? activeVariant.pricePkr : product.basePricePkr)}
                </p>
                <p
                  className={`text-xs font-semibold ${
                    isOutOfStock
                      ? 'text-[#991B1B]'
                      : currentStock <= 8
                      ? 'text-[#9A5B13]'
                      : 'text-[#166534]'
                  }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : currentStock <= 8
                    ? `Low Stock · Only ${currentStock} left`
                    : `In Stock · ${currentStock} bottles available`}
                </p>
              </div>

              {/* Bottle Size Selector */}
              <div className="mt-6">
                <span className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#171717]/70 mb-2.5">
                  Select Bottle Size
                </span>
                <div className="flex flex-wrap gap-2.5">
                  {product.variants.map((variant) => {
                    const active = variant.size === activeVariant?.size;
                    return (
                      <button
                        key={variant.size}
                        type="button"
                        onClick={() => {
                          setSelectedSize(variant.size);
                          setQuantity(1);
                        }}
                        className={`px-4 py-2.5 text-sm font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#171717] text-white border-[#171717]'
                            : 'bg-[#FAF7F2] text-[#171717] border-[#171717]/15 hover:border-[#171717]'
                        }`}
                      >
                        <span>{variant.size}</span>
                        <span className="ml-2 text-xs opacity-80 tabular-nums">
                          ({formatPkr(variant.pricePkr)})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Purchase Actions */}
              <div className="mt-6 space-y-3">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="inline-flex items-center border border-[#171717]/20 bg-[#FAF7F2]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={isOutOfStock || quantity <= 1}
                      aria-label="Decrease quantity"
                      className="p-3 text-[#171717] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-4 text-sm font-semibold tabular-nums">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(currentStock || 1, q + 1))
                      }
                      disabled={isOutOfStock || quantity >= currentStock}
                      aria-label="Increase quantity"
                      className="p-3 text-[#171717] hover:bg-white disabled:opacity-40 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleAdd}
                    className={`flex-1 min-w-[170px] inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                      isOutOfStock
                        ? 'bg-[#171717]/15 text-[#171717]/40 cursor-not-allowed'
                        : 'bg-[#C9A15B] text-[#171717] hover:bg-[#D4AE6A]'
                    }`}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={isOutOfStock}
                    onClick={handleBuy}
                    className={`flex-1 min-w-[150px] px-6 py-3.5 text-sm font-semibold transition-colors cursor-pointer ${
                      isOutOfStock
                        ? 'bg-[#171717]/10 text-[#171717]/40 cursor-not-allowed'
                        : 'bg-[#171717] text-white hover:bg-[#171717]/90'
                    }`}
                  >
                    Buy Now
                  </button>
                </div>
              </div>

              {/* Description & Fragrance Pyramid */}
              <div className="mt-8 pt-6 border-t border-[#171717]/10 space-y-5">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8C6829] mb-2">
                    Fragrance Story
                  </h2>
                  <p className="text-sm text-[#171717]/80 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#8C6829] mb-3">
                    Scent Pyramid Notes
                  </h2>
                  <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#FAF7F2] p-4 border border-[#171717]/8">
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#171717]/55">
                        Top Notes
                      </dt>
                      <dd className="text-xs text-[#171717] mt-1 leading-relaxed">
                        {product.notes.top}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#171717]/55">
                        Heart Notes
                      </dt>
                      <dd className="text-xs text-[#171717] mt-1 leading-relaxed">
                        {product.notes.heart}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#171717]/55">
                        Base Notes
                      </dt>
                      <dd className="text-xs text-[#171717] mt-1 leading-relaxed">
                        {product.notes.base}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Delivery Info */}
            <div className="pt-5 border-t border-[#171717]/10 flex items-start gap-3 text-xs text-[#171717]/75">
              <Truck className="w-4 h-4 text-[#8C6829] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                Cash on Delivery across Pakistan in 2–4 working days. Standard courier fee {formatPkr(STANDARD_SHIPPING_PKR)} · Free shipping on orders of {formatPkr(FREE_SHIPPING_THRESHOLD_PKR)} or more.
              </p>
            </div>
          </div>
        </div>

        {/* Related Fragrances */}
        {relatedProducts.length > 0 && (
          <section className="mt-16">
            <h2 className="font-display text-3xl font-semibold text-[#171717] mb-6">
              You May Also Appreciate
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
              {relatedProducts.slice(0, 3).map((item) => (
                <ProductCard
                  key={item.id}
                  product={item}
                  onSelectProduct={(slug) => onNavigate({ page: 'product', slug })}
                  onAddToCart={(p, s, pr, st) => onAddToCart(p, s, pr, st, 1)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
