import { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { AppRoute, CartItem, Order, PaymentMethod, PaymentStatus } from '../types';
import {
  BUSINESS_PHONE_DISPLAY,
  PAKISTAN_CITIES,
  WHATSAPP_BASE_URL,
  calculateShipping,
  formatPkr,
} from '../data/catalog';
import { ResilientImage } from './ResilientImage';

interface CheckoutPageProps {
  items: CartItem[];
  onClearCart: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function CheckoutPage({
  items,
  onClearCart,
  onNavigate,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Lahore');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Cash on Delivery');

  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const subtotalPkr = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const shippingPkr = calculateShipping(subtotalPkr);
  const totalPkr = subtotalPkr + shippingPkr;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanEmail = email.trim();
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanNotes = notes.trim();

    if (cleanName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (cleanPhone.length < 7) {
      setFormError('Please enter a valid Pakistani mobile number (e.g. 03001234567).');
      return;
    }
    if (cleanAddress.length < 5) {
      setFormError('Please enter your complete delivery street address.');
      return;
    }
    if (cleanCity.length < 2) {
      setFormError('Please specify your delivery city.');
      return;
    }
    if (items.length === 0) {
      setFormError('Your shopping bag is empty.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const timestampPart = Date.now().toString().slice(-4);
    const orderNumber = `EK-${timestampPart}${randomCode}`;
    const orderId = `ord-${Date.now()}-${randomCode}`;
    const currentUid = auth.currentUser?.uid || '';

    const paymentStatus: PaymentStatus =
      paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Awaiting Verification';

    const orderItems = items.slice(0, 20).map((item) => ({
      productId: item.productId,
      name: item.name.slice(0, 100),
      size: item.size.slice(0, 30),
      quantity: item.quantity,
      unitPrice: item.unitPricePkr,
    }));

    const payload = {
      orderNumber,
      userId: currentUid,
      customerName: cleanName.slice(0, 100),
      phone: cleanPhone.slice(0, 25),
      email: cleanEmail.slice(0, 120),
      address: cleanAddress.slice(0, 300),
      city: cleanCity.slice(0, 80),
      notes: cleanNotes.slice(0, 500),
      paymentMethod,
      paymentStatus,
      status: 'Pending' as const,
      items: orderItems,
      subtotalPkr,
      shippingPkr,
      totalPkr,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'orders', orderId), payload);
      setConfirmedOrder({
        id: orderId,
        orderNumber,
        userId: currentUid,
        customerName: payload.customerName,
        phone: payload.phone,
        email: payload.email,
        address: payload.address,
        city: payload.city,
        notes: payload.notes,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentStatus,
        status: 'Pending',
        items: orderItems,
        subtotalPkr,
        shippingPkr,
        totalPkr,
      });
      onClearCart();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${orderId}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (confirmedOrder) {
    const whatsappSummary = encodeURIComponent(
      `Assalam-o-Alaikum E.K PERFUMES, I placed order ${confirmedOrder.orderNumber} for ${formatPkr(
        confirmedOrder.totalPkr
      )} (${confirmedOrder.paymentMethod}) to ${confirmedOrder.city}.`
    );

    return (
      <div className="bg-[#F4EFE6] min-h-[75vh] py-12 lg:py-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="bg-white border border-[#171717]/10 p-6 sm:p-10">
            <div className="flex items-center gap-3 text-[#166534] mb-4">
              <CheckCircle2 className="w-6 h-6 shrink-0" aria-hidden="true" />
              <span className="text-xs font-semibold uppercase tracking-[0.12em]">
                Order Confirmed
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#171717] mb-2">
              Order {confirmedOrder.orderNumber} Received
            </h1>
            <p className="text-sm text-[#171717]/75 leading-relaxed mb-8">
              Thank you, {confirmedOrder.customerName}. Our dispatch team will verify your delivery details and confirm shipment on{' '}
              <span className="font-medium text-[#171717] tabular-nums">
                {confirmedOrder.phone}
              </span>
              .
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-5 bg-[#FAF7F2] border border-[#171717]/10 mb-8 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6829] mb-1.5">
                  Delivery Details
                </p>
                <p className="font-medium text-[#171717]">
                  {confirmedOrder.customerName}
                </p>
                <p className="text-[#171717]/75 mt-0.5">{confirmedOrder.address}</p>
                <p className="text-[#171717]/75">{confirmedOrder.city}, Pakistan</p>
                <p className="text-[#171717]/75 mt-1 tabular-nums">
                  Phone: {confirmedOrder.phone}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#8C6829] mb-1.5">
                  Payment &amp; Status
                </p>
                <p className="font-medium text-[#171717]">
                  {confirmedOrder.paymentMethod}
                </p>
                <p className="text-[#171717]/75 mt-0.5">
                  Order Status: {confirmedOrder.status}
                </p>
                <p className="text-[#171717]/75">
                  Payment Status: {confirmedOrder.paymentStatus}
                </p>
              </div>
            </div>

            {confirmedOrder.paymentMethod === 'Bank Transfer' && (
              <div className="p-4 bg-[#FAF7F2] border border-[#C9A15B]/50 text-xs text-[#171717]/85 leading-relaxed mb-8">
                <p className="font-semibold text-[#171717] mb-1">
                  Bank Transfer Verification Required
                </p>
                <p>
                  To complete your Bank Transfer order, please message us on WhatsApp ({BUSINESS_PHONE_DISPLAY}) with your Order Reference{' '}
                  <span className="font-mono font-semibold">{confirmedOrder.orderNumber}</span>{' '}
                  to receive verified account IBAN details and share your transfer receipt.
                </p>
              </div>
            )}

            <div className="space-y-3 mb-8">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#171717]/65">
                Order Summary
              </h2>
              <div className="divide-y divide-[#171717]/10 border-y border-[#171717]/10">
                {confirmedOrder.items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${idx}`}
                    className="py-3 flex items-center justify-between text-sm"
                  >
                    <div>
                      <span className="font-medium text-[#171717]">{item.name}</span>
                      <span className="text-[#171717]/60 ml-2">
                        ({item.size}) × {item.quantity}
                      </span>
                    </div>
                    <span className="font-medium tabular-nums">
                      {formatPkr(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="pt-2 space-y-1.5 text-sm">
                <div className="flex justify-between text-[#171717]/75">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatPkr(confirmedOrder.subtotalPkr)}</span>
                </div>
                <div className="flex justify-between text-[#171717]/75">
                  <span>Shipping</span>
                  <span className="tabular-nums">
                    {confirmedOrder.shippingPkr === 0
                      ? 'Free'
                      : formatPkr(confirmedOrder.shippingPkr)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-semibold text-[#171717] pt-2 border-t border-[#171717]/10">
                  <span>Total Payable (PKR)</span>
                  <span className="tabular-nums">{formatPkr(confirmedOrder.totalPkr)}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`${WHATSAPP_BASE_URL}?text=${whatsappSummary}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#C9A15B] text-[#171717] text-sm font-semibold hover:bg-[#D4AE6A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Confirm on WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onNavigate({ page: 'shop' })}
                className="px-6 py-3 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-[#F4EFE6] min-h-[70vh] flex items-center justify-center p-6">
        <div className="bg-white border border-[#171717]/10 p-10 text-center max-w-md w-full">
          <h1 className="font-display text-3xl font-semibold text-[#171717] mb-2">
            Your Shopping Bag Is Empty
          </h1>
          <p className="text-sm text-[#171717]/70 mb-6">
            Add a perfume to your bag before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ page: 'shop' })}
            className="px-6 py-3 bg-[#171717] text-white text-sm font-semibold hover:bg-[#171717]/90 transition-colors cursor-pointer"
          >
            Browse Perfumes
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#F4EFE6] py-10 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => onNavigate({ page: 'shop' })}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#171717]/75 hover:text-[#171717] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Return to Shop</span>
        </button>

        <h1 className="font-display text-4xl font-semibold text-[#171717] mb-8">
          Checkout
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Delivery & Payment Form */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-[#171717]/10 p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-semibold text-[#171717]">
                1. Delivery Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-name"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    maxLength={100}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Bilal Ahmed"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="checkout-phone"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Phone Number *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    maxLength={25}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="e.g. 0300-1234567"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="checkout-city"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    City *
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    list="pakistan-cities"
                    required
                    maxLength={80}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Select or enter city"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                  <datalist id="pakistan-cities">
                    {PAKISTAN_CITIES.map((c) => (
                      <option key={c} value={c} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label
                    htmlFor="checkout-email"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Email Address (Optional)
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="checkout-address"
                  className="block text-xs font-semibold text-[#171717] mb-1.5"
                >
                  Complete Delivery Address *
                </label>
                <textarea
                  id="checkout-address"
                  required
                  rows={2}
                  maxLength={300}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat no., Street, Sector/Block, Nearest Landmark"
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                />
              </div>

              <div>
                <label
                  htmlFor="checkout-notes"
                  className="block text-xs font-semibold text-[#171717] mb-1.5"
                >
                  Order Notes (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred delivery window or gift wrapping request"
                  className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white border border-[#171717]/10 p-6 sm:p-8 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[#171717]">
                2. Payment Method
              </h2>

              <div className="space-y-3">
                <label
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'Cash on Delivery'
                      ? 'bg-[#FAF7F2] border-[#171717]'
                      : 'border-[#171717]/15 hover:border-[#171717]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Cash on Delivery'}
                    onChange={() => setPaymentMethod('Cash on Delivery')}
                    className="mt-1 accent-[#171717]"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[#171717]">
                      Cash on Delivery (COD)
                    </span>
                    <span className="block text-xs text-[#171717]/70 mt-0.5">
                      Pay {formatPkr(totalPkr)} in cash to the courier upon delivery.
                    </span>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'Bank Transfer'
                      ? 'bg-[#FAF7F2] border-[#171717]'
                      : 'border-[#171717]/15 hover:border-[#171717]/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'Bank Transfer'}
                    onChange={() => setPaymentMethod('Bank Transfer')}
                    className="mt-1 accent-[#171717]"
                  />
                  <div>
                    <span className="block text-sm font-semibold text-[#171717]">
                      Bank Transfer (Manual Confirmation)
                    </span>
                    <span className="block text-xs text-[#171717]/70 mt-0.5">
                      Receive our verified business bank details on confirmation and verify payment via WhatsApp ({BUSINESS_PHONE_DISPLAY}).
                    </span>
                  </div>
                </label>

                {/* Non-operational digital gateways displayed transparently per PRD Section 4.5 */}
                <div className="p-4 border border-[#171717]/10 bg-[#F4EFE6]/60 opacity-75">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-[#171717]/70">
                      <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Easypaisa &amp; JazzCash Digital Checkout</span>
                    </div>
                    <span className="text-xs font-medium text-[#8C6829]">
                      Gateway Integration Pending
                    </span>
                  </div>
                  <p className="text-xs text-[#171717]/60 mt-1">
                    Instant mobile wallet payments will open once merchant gateway verification is completed.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <aside className="lg:col-span-5 bg-white border border-[#171717]/10 p-6 sm:p-8 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#171717] mb-5">
              Order Summary
            </h2>

            <div className="space-y-4 max-h-72 overflow-y-auto pr-1 mb-6">
              {items.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-3.5"
                >
                  <div className="w-14 h-14 bg-[#FAF7F2] border border-[#171717]/8 shrink-0 overflow-hidden">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.name}
                      fallbackTitle={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#171717] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#171717]/60">
                      {item.size} × {item.quantity}
                    </p>
                  </div>
                  <p className="text-sm font-medium text-[#171717] tabular-nums shrink-0">
                    {formatPkr(item.unitPricePkr * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-5 border-t border-[#171717]/10 space-y-2.5 text-sm">
              <div className="flex justify-between text-[#171717]/75">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium text-[#171717]">
                  {formatPkr(subtotalPkr)}
                </span>
              </div>
              <div className="flex justify-between text-[#171717]/75">
                <span>Delivery Charges</span>
                <span className="tabular-nums font-medium text-[#171717]">
                  {shippingPkr === 0 ? 'Free' : formatPkr(shippingPkr)}
                </span>
              </div>
              <div className="pt-3 border-t border-[#171717]/10 flex justify-between text-lg font-semibold text-[#171717]">
                <span>Final Payable Total</span>
                <span className="tabular-nums">{formatPkr(totalPkr)}</span>
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="mt-4 p-3 bg-[#FEE2E2] text-[#991B1B] text-xs font-medium"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-6 w-full py-3.5 bg-[#C9A15B] text-[#171717] text-sm font-semibold hover:bg-[#D4AE6A] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {isSubmitting
                ? 'Placing Order...'
                : `Confirm Order · ${formatPkr(totalPkr)}`}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#171717]/60">
              <ShieldCheck className="w-4 h-4 text-[#8C6829]" aria-hidden="true" />
              <span>Order stored securely for dispatch confirmation</span>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
