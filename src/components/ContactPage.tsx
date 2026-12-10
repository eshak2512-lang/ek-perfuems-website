import { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { BUSINESS_PHONE_DISPLAY, WHATSAPP_BASE_URL } from '../data/catalog';

export function ContactPage() {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = name.trim();
    const cleanContact = contact.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (cleanContact.length < 5) {
      setErrorMsg('Please enter your phone number or email address.');
      return;
    }
    if (cleanMessage.length < 5) {
      setErrorMsg('Please write a short message.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);
    const inquiryId = `inq-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;

    try {
      await setDoc(doc(db, 'inquiries', inquiryId), {
        name: cleanName.slice(0, 100),
        contact: cleanContact.slice(0, 120),
        message: cleanMessage.slice(0, 1500),
        status: 'New',
        createdAt: serverTimestamp(),
      });
      setSubmitted(true);
      setName('');
      setContact('');
      setMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${inquiryId}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappGreeting = encodeURIComponent(
    'Assalam-o-Alaikum E.K PERFUMES, I would like assistance choosing a fragrance.'
  );

  return (
    <div className="bg-[#F4EFE6] py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#8C6829] mb-2">
            Customer Concierge
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#171717] mb-3">
            Contact E.K PERFUMES
          </h1>
          <p className="text-base text-[#171717]/75 leading-relaxed">
            Reach out for fragrance recommendations, gift set inquiries, bulk orders, or delivery updates anywhere in Pakistan.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Direct Contact Channels */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-[#171717] text-white p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#C9A15B] mb-2">
                Direct Order &amp; Support Line
              </p>
              <p className="font-display text-3xl font-semibold tabular-nums mb-4">
                {BUSINESS_PHONE_DISPLAY}
              </p>
              <p className="text-sm text-white/75 leading-relaxed mb-6">
                Available daily from 11:00 AM to 9:00 PM PKT for telephone orders, Cash on Delivery verification, and scent consultations.
              </p>

              <div className="flex flex-wrap gap-3">
                <a
                  href={`tel:+92${BUSINESS_PHONE_DISPLAY.slice(1)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-[#171717] text-xs font-semibold hover:bg-[#F4EFE6] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Call Now</span>
                </a>

                <a
                  href={`${WHATSAPP_BASE_URL}?text=${whatsappGreeting}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#C9A15B] text-[#171717] text-xs font-semibold hover:bg-[#D4AE6A] transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Message on WhatsApp</span>
                </a>
              </div>
            </div>

            <div className="bg-white border border-[#171717]/10 p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-[#8C6829] mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-semibold text-[#171717]">
                    Business Email &amp; Social Channels
                  </h2>
                  <p className="text-xs text-[#171717]/70 mt-1 leading-relaxed">
                    Official email and Instagram / Facebook handles will be published here once finalized. Until then, please use WhatsApp ({BUSINESS_PHONE_DISPLAY}) or the inquiry form for the fastest response.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7 bg-white border border-[#171717]/10 p-6 sm:p-8">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#171717] mb-2">
              Send a Message
            </h2>
            <p className="text-sm text-[#171717]/65 mb-6">
              Our team responds to all store inquiries within one business day.
            </p>

            {submitted ? (
              <div className="p-6 bg-[#FAF7F2] border border-[#171717]/10">
                <div className="flex items-center gap-2.5 text-[#166534] mb-2">
                  <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  <span className="text-sm font-semibold">Message Received</span>
                </div>
                <p className="text-sm text-[#171717]/75 mb-4">
                  Thank you for contacting E.K PERFUMES. We will reach back to you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2 bg-[#171717] text-white text-xs font-semibold hover:bg-[#171717]/90 cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Your Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    maxLength={100}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full name"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-info"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Phone Number or Email *
                  </label>
                  <input
                    id="contact-info"
                    type="text"
                    required
                    maxLength={120}
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="e.g. 0300-1234567 or email@example.com"
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-semibold text-[#171717] mb-1.5"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={4}
                    maxLength={1500}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask about fragrance notes, bottle sizes, order status, or gifting..."
                    className="w-full px-3.5 py-2.5 bg-[#FAF7F2] border border-[#171717]/15 text-sm text-[#171717] focus:outline-none focus:border-[#171717]"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-xs text-[#991B1B] font-medium">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-7 py-3 bg-[#C9A15B] text-[#171717] text-sm font-semibold hover:bg-[#D4AE6A] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
