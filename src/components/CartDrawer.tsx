import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { AppRoute, CartItem } from '../types';
import {
  FREE_SHIPPING_THRESHOLD_PKR,
  calculateShipping,
  formatPkr,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const shippingPkr = calculateShipping(subtotalPkr);
  const grandTotalPkr = subtotalPkr + shippingPkr;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_PKR - subtotalPkr
  );

  const handleCheckout = () => {
    onClose();
    onNavigate({ page: 'checkout' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#171717]/55 transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer Panel */}
      <aside className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        <div className="px-6 py-5 border-b border-[#171717]/10 flex items-center justify-between bg-[#171717] text-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#C9A15B]" aria-hidden="true" />
            <h2 className="font-display text-2xl font-semibold">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {items.length > 0 && (
          <div className="px-6 py-3 bg-[#F4EFE6] border-b border-[#171717]/10 text-xs text-[#171717]">
            {remainingForFreeShipping === 0 ? (
              <p className="font-medium text-[#166534]">
                Your order qualifies for complimentary nationwide delivery.
              </p>
            ) : (
              <p className="text-[#171717]/80">
                Add{' '}
                <span className="font-semibold tabular-nums text-[#171717]">
                  {formatPkr(remainingForFreeShipping)}
                </span>{' '}
                more for free shipping across Pakistan.
              </p>
            )}
          </div>
        )}

        {/* Items list */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag
                className="w-10 h-10 text-[#171717]/25 mb-3"
                aria-hidden="true"
              />
              <p className="font-display text-2xl font-semibold text-[#171717] mb-1">
                Your bag is empty
              </p>
              <p className="text-sm text-[#171717]/65 mb-6 max-w-xs">
                Explore our signature oud, amber, and floral fragrances to begin your order.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate({ page: 'shop' });
                }}
                className="px-6 py-2.5 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
              >
                Browse Perfumes
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#171717]/10 last:border-b-0"
              >
                <div className="w-20 h-20 bg-[#FAF7F2] shrink-0 overflow-hidden border border-[#171717]/8">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.name}
                    fallbackTitle={item.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-lg font-semibold text-[#171717] leading-tight truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs text-[#171717]/60 mt-0.5">
                        Size: {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveItem(item.productId, item.size)}
                      aria-label={`Remove ${item.name} (${item.size})`}
                      className="text-[#171717]/40 hover:text-[#991B1B] transition-colors p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#171717]/15 bg-[#FAF7F2]">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.size, -1)
                        }
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="p-1.5 text-[#171717] hover:bg-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateQuantity(item.productId, item.size, 1)
                        }
                        disabled={item.quantity >= item.maxStock}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="p-1.5 text-[#171717] hover:bg-white disabled:opacity-40 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-sm font-semibold text-[#171717] tabular-nums">
                      {formatPkr(item.unitPricePkr * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#171717]/10 bg-[#FAF7F2] space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#171717]/75">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#171717]">
                  {formatPkr(subtotalPkr)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#171717]/75">
                <span>Courier Shipping</span>
                <span className="tabular-nums font-medium text-[#171717]">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="pt-2 border-t border-[#171717]/10 flex items-center justify-between text-base font-semibold text-[#171717]">
                <span>Estimated Total</span>
                <span className="tabular-nums">{formatPkr(grandTotalPkr)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="w-full py-3.5 bg-[#C9A15B] text-[#171717] text-sm font-semibold hover:bg-[#D4AE6A] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
