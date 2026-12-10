import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { AppRoute } from '../types';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  currentRoute,
  onNavigate,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; route: AppRoute; isActive: boolean }[] = [
    { label: 'Home', route: { page: 'home' }, isActive: currentRoute.page === 'home' },
    {
      label: 'Shop',
      route: { page: 'shop' },
      isActive: currentRoute.page === 'shop' || currentRoute.page === 'product',
    },
    { label: 'Contact', route: { page: 'contact' }, isActive: currentRoute.page === 'contact' },
    { label: 'Admin', route: { page: 'admin' }, isActive: currentRoute.page === 'admin' },
  ];

  const handleNavClick = (route: AppRoute) => {
    setMobileOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#171717] text-white border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick({ page: 'home' })}
          className="font-display text-xl sm:text-2xl font-semibold tracking-[0.14em] text-white whitespace-nowrap shrink-0 hover:text-[#C9A15B] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15B]"
        >
          E.K PERFUMES
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.route)}
              className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A15B] ${
                item.isActive
                  ? 'text-[#C9A15B]'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              {item.label}
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-px bg-[#C9A15B]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open shopping bag with ${cartCount} items`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#C9A15B] text-[#171717] text-sm font-semibold whitespace-nowrap shrink-0 hover:bg-[#D6B16E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ShoppingBag className="w-4 h-4" aria-hidden="true" />
            <span>Cart</span>
            <span className="tabular-nums">({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-white/90 hover:text-[#C9A15B] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden bg-[#171717] border-t border-white/10 px-4 py-4 flex flex-col gap-1"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => handleNavClick(item.route)}
              className={`text-left px-3 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                item.isActive
                  ? 'text-[#C9A15B] bg-white/5'
                  : 'text-white/85 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      )}
    </header>
  );
}
