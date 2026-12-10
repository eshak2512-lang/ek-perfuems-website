import { MessageCircle, Phone } from 'lucide-react';
import { AppRoute } from '../types';
import { BUSINESS_PHONE_DISPLAY, WHATSAPP_BASE_URL } from '../data/catalog';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#171717] text-white border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold tracking-[0.14em] text-white mb-4">
              E.K PERFUMES
            </p>
            <p className="text-sm text-white/75 leading-relaxed max-w-sm mb-6">
              Fine extraits de parfum and signature blends crafted for lasting presence across Pakistan. Delivered nationwide with Cash on Delivery.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href={`tel:+92${BUSINESS_PHONE_DISPLAY.slice(1)}`}
                className="inline-flex items-center gap-2 text-sm text-[#C9A15B] hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                <span className="tabular-nums">{BUSINESS_PHONE_DISPLAY}</span>
              </a>
              <span className="text-white/25" aria-hidden="true">·</span>
              <a
                href={WHATSAPP_BASE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm text-white/85 hover:text-[#C9A15B] transition-colors"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>WhatsApp Order Desk</span>
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A15B] mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'home' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Home
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Shop Collection
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Contact &amp; Support
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'admin' })}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Store Admin
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A15B] mb-4">
              Pakistan Delivery &amp; Connect
            </h3>
            <p className="text-sm text-white/75 leading-relaxed mb-4">
              Nationwide courier dispatch within 2–4 working days. Free shipping on orders of PKR 6,000 and above.
            </p>
            <div className="text-xs text-white/60 space-y-1">
              <p>Customer Care: {BUSINESS_PHONE_DISPLAY} (Daily, 11:00 AM – 9:00 PM PKT)</p>
              <p>Business Email &amp; Official Social Channels: Available via Contact Desk</p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/55">
          <p>© {new Date().getFullYear()} E.K PERFUMES. All rights reserved.</p>
          <p>Prices displayed in Pakistani Rupee (PKR)</p>
        </div>
      </div>
    </footer>
  );
}
