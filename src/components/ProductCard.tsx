import { useState } from 'react';
import { Check, ShoppingBag } from 'lucide-react';
import { Product } from '../types';
import { formatPkr } from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  onSelectProduct: (slug: string) => void;
  onAddToCart: (product: Product, size: string, unitPricePkr: number, maxStock: number) => void;
}

export function ProductCard({
  product,
  onSelectProduct,
  onAddToCart,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const defaultVariant =
    product.variants.find((v) => v.stock > 0) || product.variants[0];
  const isOutOfStock = product.totalStock <= 0 || !defaultVariant || defaultVariant.stock <= 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock || !defaultVariant) return;
    onAddToCart(product, defaultVariant.size, defaultVariant.pricePkr, defaultVariant.stock);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-white border border-[#171717]/8 flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelectProduct(product.slug)}
        className="block w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15B] cursor-pointer"
      >
        <div className="aspect-[4/3] w-full overflow-hidden bg-[#FAF7F2]">
          <ResilientImage
            src={product.imageUrl}
            alt={`${product.name} — ${product.subtitle}`}
            fallbackTitle={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      </button>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/60 mb-1.5">
            <span className="truncate">
              {product.category} · {product.concentration}
            </span>
            {isOutOfStock ? (
              <span className="text-[#991B1B] font-medium shrink-0">Out of Stock</span>
            ) : (
              <span className="text-[#8C6829] font-medium shrink-0">{product.collectionTag}</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelectProduct(product.slug)}
            className="text-left block w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-2xl font-semibold text-[#171717] leading-snug">
              {product.name}
            </h3>
          </button>

          <p className="text-sm text-[#171717]/70 mt-1 line-clamp-1">
            {product.subtitle}
          </p>
        </div>

        <div className="pt-3 border-t border-[#171717]/8 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] text-[#171717]/55">
              {defaultVariant ? defaultVariant.size : 'Signature'}
            </span>
            <span className="text-base font-semibold text-[#171717] tabular-nums">
              {formatPkr(defaultVariant ? defaultVariant.pricePkr : product.basePricePkr)}
            </span>
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#171717] ${
              isOutOfStock
                ? 'bg-[#171717]/10 text-[#171717]/40 cursor-not-allowed'
                : justAdded
                ? 'bg-[#171717] text-[#C9A15B]'
                : 'bg-[#C9A15B] text-[#171717] hover:bg-[#D4AE6A]'
            }`}
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add to Cart</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
