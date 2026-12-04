import React, { useState } from 'react';
import { Bike, CheckCircle2, Store } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';

export const PartnerPage: React.FC = () => {
  const { categories, partnerApplications, submitPartnerApplication } = useApp();
  const { lang, t, formatCategory } = useLanguage();

  const [tab, setTab] = useState<'restaurant' | 'rider'>('restaurant');
  const [applicantName, setApplicantName] = useState('');
  const [phone, setPhone] = useState('');
  const [cityArea, setCityArea] = useState('');
  const [businessOrVehicle, setBusinessOrVehicle] = useState('');
  const [categoryOrShift, setCategoryOrShift] = useState(categories[0]?.name || 'Traditional Wats');
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const switchTab = (next: 'restaurant' | 'rider') => {
    setTab(next);
    setSubmitted(false);
    setBusinessOrVehicle('');
    setCategoryOrShift(
      next === 'restaurant' ? categories[0]?.name || 'Traditional Wats' : 'Full-Time Day',
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (applicantName.trim().length < 2 || phone.trim().length < 7) return;

    const payload = {
      type: tab,
      applicantName: applicantName.trim(),
      phone: phone.trim(),
      cityArea: cityArea.trim() || 'Addis Ababa',
      businessOrVehicle:
        businessOrVehicle.trim() || (tab === 'restaurant' ? 'Partner Kitchen' : 'City E-Bike'),
      categoryOrShift,
      notes: notes.trim() || undefined,
    };

    await submitPartnerApplication(payload);
    setSubmitted(true);
    setApplicantName('');
    setPhone('');
    setCityArea('');
    setBusinessOrVehicle('');
    setNotes('');
  };

  return (
    <div className="space-y-12">
      {/* Split Hero */}
      <div className="qb-ambient-glow">
        <section className="qb-hero-mesh bg-gray-50/90 dark:bg-[#171E2B]/95 border border-gray-200/90 dark:border-white/10 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xs">
          <div className="lg:col-span-6 p-7 sm:p-10 flex flex-col justify-center qb-hero-stagger">
            <p className="font-hand text-2xl font-semibold text-[#F97316] leading-none">
              {t.partner.eyebrow}
            </p>
            <h1
              className="font-display text-3xl sm:text-4xl font-bold text-[#111827] dark:text-[#F9FAFB] mt-2.5 leading-[1.1]"
              style={{ textWrap: 'balance' }}
            >
              {t.partner.title}
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-[#9CA3AF] mt-3 leading-relaxed max-w-lg">
              {t.partner.subtitle}
            </p>

            <div className="mt-6 inline-flex p-1 bg-gray-200/80 dark:bg-[#0D1117] border border-transparent dark:border-white/10 rounded-xl self-start">
              <button
                type="button"
                onClick={() => switchTab('restaurant')}
                className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all duration-200 ${
                  tab === 'restaurant'
                    ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <Store className={`w-4 h-4 ${tab === 'restaurant' ? 'dark:text-white text-[#F97316]' : 'text-[#F97316]'}`} />
                <span>{t.partner.restaurantTab}</span>
              </button>
              <button
                type="button"
                onClick={() => switchTab('rider')}
                className={`min-h-[40px] px-4 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all duration-200 ${
                  tab === 'rider'
                    ? 'bg-white dark:bg-[#F97316] text-[#111827] dark:text-white shadow-xs'
                    : 'text-gray-600 dark:text-[#9CA3AF] hover:text-[#111827] dark:hover:text-white'
                }`}
              >
                <Bike className={`w-4 h-4 ${tab === 'rider' ? 'dark:text-white text-[#F97316]' : 'text-[#F97316]'}`} />
                <span>{t.partner.riderTab}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] bg-gray-100 dark:bg-[#0D1117]">
            <SafeImage
              src="/src/assets/images/injibara_delivery_rider_1796123348841.jpg"
              alt={t.partner.title}
              className="w-full h-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"
            />
          </div>
        </section>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl p-6 sm:p-8 shadow-xs space-y-5">
          <h2 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F9FAFB]">
            {tab === 'restaurant' ? t.partner.restFormTitle : t.partner.riderFormTitle}
          </h2>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-300 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>{t.partner.submittedTitle}</span>
              </div>
              <p className="text-sm text-emerald-900 dark:text-emerald-200 leading-relaxed">
                {t.partner.submittedSub}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="min-h-[42px] px-5 rounded-xl bg-[#111827] dark:bg-[#F97316] text-white text-xs font-semibold"
              >
                {t.partner.submitAnother}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="part-biz" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    {tab === 'restaurant' ? t.partner.kitchenName : t.partner.vehicleType}
                  </label>
                  <input
                    id="part-biz"
                    type="text"
                    required
                    value={businessOrVehicle}
                    onChange={(e) => setBusinessOrVehicle(e.target.value)}
                    placeholder={
                      tab === 'restaurant'
                        ? lang === 'am'
                          ? 'የዘንገና ሐይቅ ምግብ ቤት'
                          : 'Zengena Lake Grill'
                        : lang === 'am'
                          ? 'ኤሌክትሪክ ሞተር / ብስክሌት'
                          : 'Electric Scooter / E-Bike'
                    }
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="part-name" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    {tab === 'restaurant' ? t.partner.ownerName : t.partner.applicantName}
                  </label>
                  <input
                    id="part-name"
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    placeholder={lang === 'am' ? 'አበበ ከበደ' : 'Abebe Kebede'}
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="part-phone" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    {t.partner.phone}
                  </label>
                  <input
                    id="part-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+251 911 234 567"
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="part-city" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                    {t.partner.cityArea}
                  </label>
                  <input
                    id="part-city"
                    type="text"
                    required
                    value={cityArea}
                    onChange={(e) => setCityArea(e.target.value)}
                    placeholder={lang === 'am' ? 'እንጅባራ ማዕከል / ቦሌ' : 'Injibara Center / Bole'}
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="part-cat" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  {tab === 'restaurant' ? t.partner.category : t.partner.shiftPref}
                </label>
                {tab === 'restaurant' ? (
                  <select
                    id="part-cat"
                    value={categoryOrShift}
                    onChange={(e) => setCategoryOrShift(e.target.value)}
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 text-sm bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>
                        {formatCategory(c.name)}
                      </option>
                    ))}
                  </select>
                ) : (
                  <select
                    id="part-cat"
                    value={categoryOrShift}
                    onChange={(e) => setCategoryOrShift(e.target.value)}
                    className="qb-input-glow w-full min-h-[44px] px-3.5 rounded-xl border border-gray-300 dark:border-white/15 text-sm bg-white dark:bg-[#0D1117] text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                  >
                    <option value="Full-Time Day">
                      {lang === 'am' ? 'ሙሉ ቀን (08:00 – 17:00)' : 'Full-Time Day (08:00 – 17:00)'}
                    </option>
                    <option value="Evening Peak">
                      {lang === 'am' ? 'የምሽት ሰዓት (17:00 – 22:30)' : 'Evening Peak (17:00 – 22:30)'}
                    </option>
                    <option value="Weekends Only">
                      {lang === 'am' ? 'ቅዳሜ እና እሁድ ብቻ' : 'Weekends Only'}
                    </option>
                  </select>
                )}
              </div>

              <div>
                <label htmlFor="part-notes" className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5">
                  {t.partner.notes}
                </label>
                <textarea
                  id="part-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="qb-input-glow w-full p-3.5 rounded-xl border border-gray-300 dark:border-white/15 bg-white dark:bg-[#0D1117] text-sm text-[#111827] dark:text-[#F9FAFB] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="qb-btn-shine qb-btn-gradient-slide qb-btn-3d-press min-h-[46px] px-6 rounded-xl text-white text-sm font-semibold"
              >
                {t.partner.submitApplication}
              </button>
            </form>
          )}
        </div>

        {/* Recent Applications Preview List */}
        <aside className="lg:col-span-5 bg-white dark:bg-[#171E2B] border border-gray-200/90 dark:border-white/10 rounded-3xl p-6 shadow-xs space-y-4">
          <h3 className="font-display text-lg font-bold text-[#111827] dark:text-[#F9FAFB]">
            {t.partner.recentApplications}
          </h3>
          {partnerApplications.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-[#9CA3AF] leading-relaxed">
              {lang === 'am'
                ? 'እስካሁን የተላከ ማመልከቻ የለም። በግራ በኩል ያለውን ቅጽ ሲሞሉ እዚህ ይታያል።'
                : 'Submitted preview applications appear here for immediate review before connecting Express & MySQL.'}
            </p>
          ) : (
            <div className="space-y-3">
              {partnerApplications.map((app) => (
                <div
                  key={app.id}
                  className="qb-card-stack p-4 rounded-2xl bg-gray-50 dark:bg-[#0D1117] border border-gray-200/80 dark:border-white/10 space-y-1"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#F97316] uppercase">
                      {app.type === 'restaurant' ? t.partner.restaurantTab : t.partner.riderTab}
                    </span>
                    <span className="font-mono text-gray-400 dark:text-gray-500">
                      {new Date(app.submittedAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <div className="font-display font-bold text-[#111827] dark:text-[#F9FAFB]">
                    {app.businessOrVehicle}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-[#9CA3AF]">
                    {app.applicantName} · {app.cityArea}
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
