import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AppRoute, FragranceCategory, Product } from '../types';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  products: Product[];
  onNavigate: (route: AppRoute) => void;
  onAddToCart: (product: Product, size: string, unitPricePkr: number, maxStock: number) => void;
}

type PriceFilter = 'all' | 'under-4500' | '4500-7500' | 'above-7500';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

const CATEGORIES: ('All' | FragranceCategory)[] = [
  'All',
  'Oud & Woody',
  'Amber & Oriental',
  'Floral & Musk',
  'Fresh & Citrus',
  'Discovery Sets',
];

export function ShopPage({ products, onNavigate, onAddToCart }: ShopPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState<'All' | FragranceCategory>('All');
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeProducts = useMemo(
    () => products.filter((p) => p.isActive),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = activeProducts.filter((product) => {
      const matchesQuery =
        !q ||
        product.name.toLowerCase().includes(q) ||
        product.subtitle.toLowerCase().includes(q) ||
        product.category.toLowerCase().includes(q) ||
        product.notes.top.toLowerCase().includes(q) ||
        product.notes.heart.toLowerCase().includes(q) ||
        product.notes.base.toLowerCase().includes(q);

      const matchesCategory =
        category === 'All' || product.category === category;

      const startingPrice = product.basePricePkr;
      let matchesPrice = true;
      if (priceFilter === 'under-4500') matchesPrice = startingPrice < 4500;
      else if (priceFilter === '4500-7500')
        matchesPrice = startingPrice >= 4500 && startingPrice <= 7500;
      else if (priceFilter === 'above-7500') matchesPrice = startingPrice > 7500;

      return matchesQuery && matchesCategory && matchesPrice;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.basePricePkr - b.basePricePkr);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.basePricePkr - a.basePricePkr);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => {
        const aNew = a.collectionTag === 'New Arrival' ? 1 : 0;
        const bNew = b.collectionTag === 'New Arrival' ? 1 : 0;
        return bNew - aNew;
      });
    }
    return sorted;
  }, [activeProducts, searchQuery, category, priceFilter, sortBy]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategory('All');
    setPriceFilter('all');
    setSortBy('featured');
  };

  return (
    <div className="bg-[#F4EFE6] min-h-[75vh] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 pb-8 border-b border-[#171717]/10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-2">
            E.K PERFUMES Catalog
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171717]">
                Shop All Fragrances
              </h1>
              <p className="text-sm text-[#171717]/70 mt-2">
                Explore extraits de parfum, floral blends, and discovery sets priced in PKR.
              </p>
            </div>
            <p className="text-xs text-[#171717]/65 tabular-nums">
              Showing {filteredProducts.length} of {activeProducts.length} fragrances
            </p>
          </div>
        </div>

        {/* Search, Filter & Sort Controls */}
        <div className="bg-white border border-[#171717]/10 p-4 sm:p-5 mb-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6 relative">
              <Search
                className="w-4 h-4 text-[#171717]/45 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by perfume name or note (e.g. Oud, Saffron, Rose)..."
                aria-label="Search perfumes"
                className="w-full pl-10 pr-9 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] placeholder:text-[#171717]/45 focus:outline-none focus:border-[#171717]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#171717]/50 hover:text-[#171717] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3">
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                aria-label="Filter by price range"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
              >
                <option value="all">All Prices (PKR)</option>
                <option value="under-4500">Under PKR 4,500</option>
                <option value="4500-7500">PKR 4,500 – PKR 7,500</option>
                <option value="above-7500">Above PKR 7,500</option>
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Newest Arrivals</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  category === cat
                    ? 'bg-[#171717] text-white'
                    : 'bg-[#F4EFE6] text-[#171717]/75 hover:text-[#171717]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#171717]/10 p-12 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#171717] mb-2">
              No fragrances match your current filter
            </h2>
            <p className="text-sm text-[#171717]/65 mb-6">
              Try clearing your search keyword or adjusting the category and price range.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="px-6 py-2.5 bg-[#171717] text-white text-sm font-medium hover:bg-[#171717]/90 transition-colors cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={(slug) => onNavigate({ page: 'product', slug })}
                onAddToCart={onAddToCart}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
