import { useCallback, useEffect, useMemo, useState } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { auth, db } from './firebase';
import { AppRoute, CartItem, Product, Review } from './types';
import { DEFAULT_PRODUCTS, DEFAULT_REVIEWS, formatPkr } from './data/catalog';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ShopPage } from './components/ShopPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { ContactPage } from './components/ContactPage';
import { AdminDashboard } from './components/AdminDashboard';

const CART_STORAGE_KEY = 'ek_perfumes_cart_v1';

function parseRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/shop') return { page: 'shop' };
  if (path === '/checkout') return { page: 'checkout' };
  if (path === '/contact') return { page: 'contact' };
  if (path === '/admin') return { page: 'admin' };
  if (path.startsWith('/product/')) {
    const slug = decodeURIComponent(path.slice('/product/'.length));
    if (slug) return { page: 'product', slug };
  }
  return { page: 'home' };
}

function routeToPath(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '/';
    case 'shop':
      return '/shop';
    case 'product':
      return `/product/${encodeURIComponent(route.slug)}`;
    case 'checkout':
      return '/checkout';
    case 'contact':
      return '/contact';
    case 'admin':
      return '/admin';
  }
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseRouteFromLocation());
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(DEFAULT_REVIEWS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore invalid local storage
    }
    return [];
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartNotice, setCartNotice] = useState<string>('');

  // Persist cart in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  // Listen to browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setRoute(parseRouteFromLocation());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  // Load storefront products from Firestore (falls back to curated DEFAULT_PRODUCTS until seeded)
  const fetchStorefrontProducts = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'products'),
        where('isActive', '==', true),
        limit(50)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const loaded = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Product, 'id'>),
        }));
        setProducts(loaded);
      } else {
        setProducts(DEFAULT_PRODUCTS);
      }
    } catch {
      setProducts(DEFAULT_PRODUCTS);
    }
  }, []);

  const fetchStorefrontReviews = useCallback(async () => {
    try {
      const q = query(
        collection(db, 'reviews'),
        where('isPublished', '==', true),
        limit(12)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const loaded = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Review, 'id'>),
        }));
        setReviews(loaded);
      } else {
        setReviews(DEFAULT_REVIEWS);
      }
    } catch {
      setReviews(DEFAULT_REVIEWS);
    }
  }, []);

  useEffect(() => {
    void fetchStorefrontProducts();
    void fetchStorefrontReviews();
  }, [fetchStorefrontProducts, fetchStorefrontReviews]);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const nextPath = routeToPath(nextRoute);
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // SEO document title updates per route
  useEffect(() => {
    if (route.page === 'home') {
      document.title = 'E.K PERFUMES — Luxury Fragrances in Pakistan';
    } else if (route.page === 'shop') {
      document.title = 'Shop Perfumes | E.K PERFUMES';
    } else if (route.page === 'product') {
      const match = products.find((p) => p.slug === route.slug);
      document.title = match
        ? `${match.name} (${formatPkr(match.basePricePkr)}) | E.K PERFUMES`
        : 'Perfume Details | E.K PERFUMES';
    } else if (route.page === 'checkout') {
      document.title = 'Checkout | E.K PERFUMES';
    } else if (route.page === 'contact') {
      document.title = 'Contact Us (03343410757) | E.K PERFUMES';
    } else if (route.page === 'admin') {
      document.title = 'Store Admin | E.K PERFUMES';
    }
  }, [route, products]);

  const handleAddToCart = useCallback(
    (
      product: Product,
      size: string,
      unitPricePkr: number,
      maxStock: number,
      quantity = 1
    ) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === size
        );
        if (idx > -1) {
          const updated = [...prev];
          const existingItem = updated[idx];
          updated[idx] = {
            ...existingItem,
            quantity: Math.min(maxStock, existingItem.quantity + quantity),
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name: product.name,
            subtitle: product.subtitle,
            imageUrl: product.imageUrl,
            size,
            unitPricePkr,
            quantity: Math.min(maxStock, quantity),
            maxStock,
          },
        ];
      });
      setCartNotice(`${product.name} (${size}) added to your bag.`);
    },
    []
  );

  useEffect(() => {
    if (!cartNotice) return;
    const timer = window.setTimeout(() => setCartNotice(''), 2800);
    return () => window.clearTimeout(timer);
  }, [cartNotice]);

  const handleBuyNow = useCallback(
    (
      product: Product,
      size: string,
      unitPricePkr: number,
      maxStock: number,
      quantity: number
    ) => {
      handleAddToCart(product, size, unitPricePkr, maxStock, quantity);
      navigate({ page: 'checkout' });
    },
    [handleAddToCart, navigate]
  );

  const handleUpdateCartQuantity = useCallback(
    (productId: string, size: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.productId !== productId || item.size !== size) return item;
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(item.maxStock, nextQty) };
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const handleRemoveCartItem = useCallback((productId: string, size: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.size === size))
    );
  }, []);

  const handleClearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const activeProduct =
    route.page === 'product'
      ? products.find((p) => p.slug === route.slug)
      : undefined;

  const relatedProducts = useMemo(() => {
    if (!activeProduct) return [];
    return products.filter(
      (p) => p.id !== activeProduct.id && p.isActive
    );
  }, [activeProduct, products]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F4EFE6] text-[#171717]">
        <Navbar
          currentRoute={route}
          onNavigate={navigate}
          cartCount={totalCartCount}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main className="flex-1">
          {route.page === 'home' && (
            <HomePage
              products={products}
              reviews={reviews}
              onNavigate={navigate}
              onAddToCart={handleAddToCart}
            />
          )}

          {route.page === 'shop' && (
            <ShopPage
              products={products}
              onNavigate={navigate}
              onAddToCart={handleAddToCart}
            />
          )}

          {route.page === 'product' && (
            <ProductDetailPage
              product={activeProduct}
              relatedProducts={relatedProducts}
              onNavigate={navigate}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
            />
          )}

          {route.page === 'checkout' && (
            <CheckoutPage
              items={cart}
              onClearCart={handleClearCart}
              onNavigate={navigate}
            />
          )}

          {route.page === 'contact' && <ContactPage />}

          {route.page === 'admin' && (
            <AdminDashboard
              user={user}
              authReady={authReady}
              onProductsChanged={fetchStorefrontProducts}
              onReviewsChanged={fetchStorefrontReviews}
            />
          )}
        </main>

        <Footer onNavigate={navigate} />

        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cart}
          onUpdateQuantity={handleUpdateCartQuantity}
          onRemoveItem={handleRemoveCartItem}
          onNavigate={navigate}
        />

        {/* Non-blocking Cart Toast */}
        {cartNotice && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-40 bg-[#171717] text-white px-5 py-3.5 shadow-xl border border-[#C9A15B]/40 flex items-center gap-4 text-xs"
          >
            <span>{cartNotice}</span>
            <button
              type="button"
              onClick={() => {
                setCartNotice('');
                setIsCartOpen(true);
              }}
              className="font-semibold text-[#C9A15B] hover:underline whitespace-nowrap cursor-pointer"
            >
              View Bag
            </button>
          </div>
        )}
      </div>
    </ErrorBoundary>
  );
}
