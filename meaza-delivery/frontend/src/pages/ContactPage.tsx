import React, { useState } from 'react';
import { ChevronDown, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

const FAQ_ITEMS = [
  {
    qEn: 'How long does QuickBite delivery take?',
    qAm: 'የ QuickBite የምግብ አቅርቦት ስንት ጊዜ ይወስዳል?',
    aEn: 'Most local partner kitchens prepare and deliver orders within 20 to 35 minutes depending on distance and kitchen prep time.',
    aAm: 'አብዛኛዎቹ አጋር ሬስቶራንቶች እንደ ርቀቱ እና እንደ ምግቡ ዝግጅት ከ 20 እስከ 35 ደቂቃ ውስጥ ያደርሳሉ።',
  },
  {
    qEn: 'Which payment methods are supported in Ethiopian Birr (ETB)?',
    qAm: 'በኢትዮጵያ ብር (ETB) የትኞቹ የክፍያ ዘዴዎች ይሰራሉ?',
    aEn: 'Cash on Delivery in ETB works immediately in preview mode. Digital gateways (cards, Telebirr) are wired to connect through Express REST endpoints.',
    aAm: 'ሲደርስ በጥሬ ገንዘብ (ETB) መክፈል አሁን ይሰራል። ካርድ እና ቴሌብር ከ Express API ጋር ሲገናኙ ይሰራሉ።',
  },
  {
    qEn: 'How do promo codes work at checkout?',
    qAm: 'የቅናሽ ኮዶች በክፍያ ወቅት እንዴት ይሰራሉ?',
    aEn: 'Visit the Deals page or enter a code like WELCOME50 or FREEDEL directly in your Shopping Cart before proceeding to checkout.',
    aAm: 'የቅናሾች ገጽን ይጎብኙ ወይም እንደ WELCOME50 እና FREEDEL ያሉ ኮዶችን በጋሪዎ ውስጥ ያስገቡ።',
  },
  {
    qEn: 'Can my restaurant or courier team join QuickBite?',
    qAm: 'ሬስቶራንቴ ወይም እንደ አድራሽ መቀላቀል እንችላለን?',
    aEn: 'Yes! Open the Partner With Us page and submit either the Restaurant Partner or Delivery Rider application form.',
    aAm: 'አዎ! "አጋር ይሁኑ" ገጽን በመክፈት የሬስቶራንት ወይም የአድራሽ ማመልከቻ ቅጹን መሙላት ይችላሉ።',
  },
];

export const ContactPage: React.FC = () => {
  const { session, submitSupportInquiry } = useApp();
  const { lang, t } = useLanguage();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const [name, setName] = useState(session?.user.name || '');
  const [email, setEmail] = useState(session?.user.email || '');
  const [topic, setTopic] = useState('Order Status');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 5) return;
    await submitSupportInquiry({
      name: name.trim(),
      email: email.trim(),
      topic,
      message: message.trim(),
    });
    setSent(true);
    setMessage('');
  };

  return (
    <div className="space-y-12">
      <div>
        <p className="font-hand text-2xl text-[#F97316] leading-none">{t.contact.eyebrow}</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1.5">
          {t.contact.title}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-2 max-w-2xl leading-relaxed">
          {t.contact.subtitle}
        </p>
      </div>

      {/* Support Channel Cards */}
      <div className="qb-stagger grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="qb-card-stack qb-icon-bounce-host bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
            <Phone className="w-5 h-5 qb-icon-bounce" />
          </div>
          <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB] pt-1">
            {t.contact.phoneTitle}
          </h2>
          <div className="font-mono text-sm font-semibold text-[#111827] dark:text-[#FFF7ED]">
            +251 911 800 220
          </div>
          <p className="text-xs text-gray-500 dark:text-[#9CA3AF]">{t.contact.phoneHours}</p>
        </div>

        <div className="qb-card-stack qb-icon-bounce-host bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
            <Mail className="w-5 h-5 qb-icon-bounce" />
          </div>
          <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB] pt-1">
            {t.contact.emailTitle}
          </h2>
          <div className="font-mono text-sm font-semibold text-[#111827] dark:text-[#FFF7ED]">
            support@quickbite.et
          </div>
          <p className="text-xs text-gray-500 dark:text-[#9CA3AF]">{t.contact.emailHours}</p>
        </div>

        <div className="qb-card-stack qb-icon-bounce-host bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl p-6 space-y-2 shadow-xs">
          <div className="w-10 h-10 rounded-xl bg-orange-50 dark:bg-orange-500/15 text-[#F97316] flex items-center justify-center">
            <MapPin className="w-5 h-5 qb-icon-bounce" />
          </div>
          <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F9FAFB] pt-1">
            {t.contact.zonesTitle}
          </h2>
          <p className="text-xs text-gray-600 dark:text-[#9CA3AF] leading-relaxed">
            {t.contact.zonesList}
          </p>
        </div>
      </div>

      {/* FAQ + Contact Form Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* FAQ Accordion */}
        <section className="lg:col-span-7 space-y-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">{t.contact.faqEyebrow}</p>
            <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
              {t.contact.faqTitle}
            </h2>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-2xl overflow-hidden shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4"
                  >
                    <span className="font-display text-sm sm:text-base font-bold text-[#111827] dark:text-[#F9FAFB]">
                      {lang === 'am' ? item.qAm : item.qEn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 dark:text-[#9CA3AF] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-sm text-gray-600 dark:text-[#9CA3AF] leading-relaxed border-t border-gray-100 dark:border-white/10 pt-3">
                      {lang === 'am' ? item.aAm : item.aEn}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Contact Support Form */}
        <section className="lg:col-span-5 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-7 shadow-xs space-y-4">
          <div>
            <p className="font-hand text-xl text-[#F97316] leading-none">
              {t.contact.formEyebrow}
            </p>
            <h2 className="font-display text-xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-1">
              {t.contact.formTitle}
            </h2>
          </div>

          {sent ? (
            <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-3">
              <h3 className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                {t.contact.sentTitle}
              </h3>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                {t.contact.sentBody}
              </p>
              <button
                type="button"
                onClick={() => setSent(false)}
                className="min-h-[40px] px-4 rounded-xl bg-[#111827] dark:bg-[#F97316] text-white text-xs font-semibold"
              >
                {t.contact.sendAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="sup-name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.checkout.fullName}
                </label>
                <input
                  id="sup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="qb-input-glow w-full min-h-[42px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sup-email" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.auth.emailLabel}
                </label>
                <input
                  id="sup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="qb-input-glow w-full min-h-[42px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sup-topic" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.contact.topicLabel}
                </label>
                <select
                  id="sup-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="qb-input-glow w-full min-h-[42px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 text-sm bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                >
                  <option value="Order Status">
                    {lang === 'am' ? 'የትዕዛዝ ሁኔታ' : 'Order Status'}
                  </option>
                  <option value="Promo & Billing">
                    {lang === 'am' ? 'ቅናሽ እና ክፍያ' : 'Promo & Billing'}
                  </option>
                  <option value="Delivery Area">
                    {lang === 'am' ? 'የአቅርቦት አካባቢ' : 'Delivery Area'}
                  </option>
                  <option value="Partnership">
                    {lang === 'am' ? 'አጋርነት' : 'Partnership'}
                  </option>
                </select>
              </div>

              <div>
                <label htmlFor="sup-msg" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="sup-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.contact.messagePlaceholder}
                  className="qb-input-glow w-full p-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press w-full min-h-[44px] rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Send className="w-4 h-4" />
                <span>{t.contact.sendMessage}</span>
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
