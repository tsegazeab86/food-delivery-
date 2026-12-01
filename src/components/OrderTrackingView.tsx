import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  MapPin,
  MessageSquare,
  PackageCheck,
  Phone,
  Send,
  StepForward,
} from 'lucide-react';
import type { Language, Order, OrderStatus } from '../types/delivery';
import { t } from '../data/translations';

interface OrderTrackingViewProps {
  lang: Language;
  orders: Order[];
  activeOrderId: string | null;
  onSelectOrder: (id: string) => void;
  onAdvanceOrder: (id: string) => Promise<void>;
  onSendMessage: (id: string, text: string) => Promise<void>;
  onExploreRestaurants: () => void;
}

const STAGES: OrderStatus[] = ['confirmed', 'preparing', 'picked_up', 'delivered'];

export const OrderTrackingView: React.FC<OrderTrackingViewProps> = ({
  lang,
  orders,
  activeOrderId,
  onSelectOrder,
  onAdvanceOrder,
  onSendMessage,
  onExploreRestaurants,
}) => {
  const copy = t(lang);
  const [chatText, setChatText] = useState('');
  const [sending, setSending] = useState(false);

  if (orders.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="max-w-xl mx-auto my-8 bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgba(28,22,19,0.08)]"
      >
        <div className="h-44 w-full relative overflow-hidden">
          <img
            src="/src/assets/images/injibara_delivery_rider_1796123348841.jpg"
            alt={copy.orderTrackingTitle}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"
          />
          <div className="absolute bottom-3 left-5 text-white text-xs font-medium">
            {copy.heroKicker}
          </div>
        </div>
        <div className="p-7 text-center">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F7F5F0] flex items-center justify-center text-[#C83A1E] mb-3">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-[#1C1613]">{copy.noOrdersTitle}</h2>
          <p className="text-sm text-zinc-500 mt-1.5">{copy.noOrdersDesc}</p>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            type="button"
            onClick={onExploreRestaurants}
            className="mt-6 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white text-sm font-semibold transition-colors"
          >
            {copy.heroCta}
          </motion.button>
        </div>
      </motion.div>
    );
  }

  const order = orders.find((o) => o.id === activeOrderId) || orders[0];
  const activeStageIndex = STAGES.indexOf(order.status);

  // Interpolate courier position along Injibara route SVG (Central Menaharia x:46,y:56 -> destination)
  const restPt = { x: 46, y: 56 };
  const destPt = { x: order.address.coords.x || 80, y: order.address.coords.y || 28 };
  const routeRatio =
    order.status === 'confirmed'
      ? 0.05
      : order.status === 'preparing'
        ? 0.14
        : order.status === 'delivered'
          ? 1
          : Math.min(0.95, Math.max(0.22, (order.progress - 40) / 60));

  const courierX = restPt.x + (destPt.x - restPt.x) * routeRatio;
  const courierY =
    restPt.y + (destPt.y - restPt.y) * routeRatio - Math.sin(routeRatio * Math.PI) * 12;

  const stageLabel = (st: OrderStatus) => {
    switch (st) {
      case 'confirmed':
        return copy.statusConfirmed;
      case 'preparing':
        return copy.statusPreparing;
      case 'picked_up':
        return copy.statusPickedUp;
      case 'delivered':
        return copy.statusDelivered;
    }
  };

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatText.trim() || sending) return;
    setSending(true);
    try {
      await onSendMessage(order.id, chatText.trim());
      setChatText('');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {orders.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {orders.map((o) => (
            <motion.button
              key={o.id}
              whileTap={{ scale: 0.97 }}
              type="button"
              onClick={() => onSelectOrder(o.id)}
              className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                o.id === order.id
                  ? 'bg-[#1C1613] text-white shadow-sm'
                  : 'bg-white text-zinc-700 shadow-xs hover:bg-zinc-50'
              }`}
            >
              <span className="font-mono">#{o.orderNumber}</span> · {o.restaurantName[lang]}
            </motion.button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Map + Live Status + Courier */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-[0_2px_16px_rgba(28,22,19,0.06)]">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-zinc-500">
                  #{order.orderNumber} · {order.restaurantName[lang]}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#1C1613] mt-1">
                  {stageLabel(order.status)}
                </h2>
              </div>
              <div className="text-left sm:text-right">
                <div className="text-xs text-zinc-500">{copy.estimatedArrival}</div>
                <div className="text-xl font-bold font-mono tabular-nums text-[#C83A1E]">
                  {order.status === 'delivered'
                    ? copy.statusDelivered
                    : `${order.etaMinutes} ${copy.minutesShort}`}
                </div>
              </div>
            </div>

            {/* Animated 4-step Progress Stepper */}
            <div className="mt-6 grid grid-cols-4 gap-2">
              {STAGES.map((st, idx) => {
                const done = idx <= activeStageIndex;
                const Icon =
                  st === 'confirmed'
                    ? CheckCircle2
                    : st === 'preparing'
                      ? ChefHat
                      : st === 'picked_up'
                        ? Bike
                        : PackageCheck;
                return (
                  <div key={st} className="space-y-2">
                    <div className="h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: done ? 1 : 0 }}
                        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                        style={{ originX: 0 }}
                        className="h-full w-full bg-[#15803D]"
                      />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          done ? 'text-[#15803D]' : 'text-zinc-400'
                        }`}
                      />
                      <span
                        className={`text-[11px] sm:text-xs font-medium leading-tight ${
                          done ? 'text-[#1C1613]' : 'text-zinc-400'
                        }`}
                      >
                        {stageLabel(st)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Injibara & Lake Zengena Route Map */}
            <div className="mt-6 rounded-2xl overflow-hidden border border-zinc-200/80 bg-[#EFF2EC] relative">
              <svg
                viewBox="0 0 100 90"
                className="w-full h-56 sm:h-64 block"
                aria-label="Injibara live delivery route"
              >
                <rect width="100" height="90" fill="#EFF2EC" />
                {/* Lake Zengena Crater in SW */}
                <ellipse
                  cx="16"
                  cy="74"
                  rx="11"
                  ry="8.5"
                  fill="#BFDBFE"
                  stroke="#93C5FD"
                  strokeWidth="0.8"
                />
                <text x="16" y="75" textAnchor="middle" fontSize="2.7" fill="#1E40AF" fontWeight="600">
                  {lang === 'am' ? 'ዘንገና ሐይቅ' : 'Zengena'}
                </text>

                {/* Main Bahir Dar - Kosober - Addis Highway */}
                <path
                  d="M 10 10 Q 44 38 56 50 T 92 82"
                  stroke="#DEDAD0"
                  strokeWidth="3"
                  fill="none"
                />
                {/* University & Kosober Connector Roads */}
                <path
                  d="M 18 34 L 86 24 M 40 12 L 50 86"
                  stroke="#E5E1D8"
                  strokeWidth="1.6"
                  fill="none"
                />
                {/* Menaharia Roundabout */}
                <circle cx="52" cy="48" r="3.5" fill="#FFFFFF" stroke="#CFCBC0" strokeWidth="1" />

                {/* Curved delivery route */}
                <path
                  d={`M ${restPt.x} ${restPt.y} Q ${(restPt.x + destPt.x) / 2} ${
                    Math.min(restPt.y, destPt.y) - 16
                  } ${destPt.x} ${destPt.y}`}
                  stroke="#C83A1E"
                  strokeWidth="1.6"
                  strokeDasharray="3 2"
                  fill="none"
                  opacity="0.55"
                />

                {/* Kitchen Pin */}
                <g transform={`translate(${restPt.x}, ${restPt.y})`}>
                  <circle r="4" fill="#1C1613" />
                  <circle r="1.5" fill="#FFFFFF" />
                </g>

                {/* Destination Pin */}
                <g transform={`translate(${destPt.x}, ${destPt.y})`}>
                  <circle r="4.3" fill="#15803D" />
                  <circle r="1.6" fill="#FFFFFF" />
                </g>

                {/* Animated Live Courier Marker */}
                <motion.g
                  animate={{ x: courierX, y: courierY }}
                  transition={{ type: 'spring', stiffness: 120, damping: 20 }}
                >
                  <circle r="6.5" fill="#C83A1E" fillOpacity="0.2" />
                  <circle r="3.8" fill="#C83A1E" stroke="#FFFFFF" strokeWidth="1.2" />
                </motion.g>
              </svg>

              <div className="px-4 py-2.5 bg-white/95 border-t border-zinc-200/80 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                  <span className="font-medium text-[#1C1613]">{order.address.label[lang]}</span>
                </div>
                {order.status !== 'delivered' && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onAdvanceOrder(order.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1C1613] hover:bg-[#2F2520] text-white font-medium text-xs transition-colors"
                  >
                    <StepForward className="w-3.5 h-3.5" />
                    <span>{copy.advanceStageDev}</span>
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* Courier Info & Chat with Injibara Rider Photo */}
          <div className="bg-white rounded-2xl p-5 space-y-4 shadow-[0_2px_16px_rgba(28,22,19,0.06)]">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <img
                  src="/src/assets/images/injibara_delivery_rider_1796123348841.jpg"
                  alt={order.courier.name[lang]}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover ring-2 ring-[#F7F5F0]"
                />
                <div>
                  <div className="text-sm font-bold text-[#1C1613]">
                    {order.courier.name[lang]} ·{' '}
                    <span className="font-mono font-medium text-zinc-600">
                      ★ {order.courier.rating.toFixed(1)}
                    </span>
                  </div>
                  <div className="text-xs text-zinc-500">
                    {order.courier.vehicle[lang]} ·{' '}
                    <span className="font-mono">{order.courier.plate}</span>
                  </div>
                </div>
              </div>
              <a
                href={`tel:${order.courier.phone.replace(/\s+/g, '')}`}
                className="min-h-[44px] px-3.5 rounded-xl border border-zinc-200 hover:bg-[#F7F5F0] text-xs font-semibold text-zinc-800 flex items-center gap-2 shrink-0 transition-colors"
              >
                <Phone className="w-4 h-4 text-[#15803D]" />
                <span className="font-mono hidden sm:inline">{order.courier.phone}</span>
              </a>
            </div>

            <div className="border-t border-zinc-100 pt-4">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-700 mb-3">
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{copy.messageCourier}</span>
              </div>

              <div className="space-y-2 max-h-44 overflow-y-auto bg-[#F7F5F0] rounded-xl p-3">
                {order.messages.map((m) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18 }}
                    className={`flex flex-col ${
                      m.sender === 'customer' ? 'items-end' : 'items-start'
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                        m.sender === 'customer'
                          ? 'bg-[#1C1613] text-white'
                          : 'bg-white shadow-xs text-[#1C1613]'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[10px] font-mono text-zinc-400 mt-0.5 px-1">
                      {m.timestamp}
                    </span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 mt-2.5">
                {[copy.quickMsg1, copy.quickMsg2, copy.quickMsg3].map((q) => (
                  <motion.button
                    key={q}
                    whileTap={{ scale: 0.96 }}
                    type="button"
                    onClick={() => onSendMessage(order.id, q)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F7F5F0] hover:bg-zinc-200 text-xs text-zinc-700 transition-colors"
                  >
                    {q}
                  </motion.button>
                ))}
              </div>

              <form onSubmit={handleChatSubmit} className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={chatText}
                  onChange={(e) => setChatText(e.target.value)}
                  placeholder={copy.chatPlaceholder}
                  className="flex-1 min-h-[44px] rounded-xl border border-zinc-200 bg-white px-3.5 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#C83A1E]/30 focus:border-[#C83A1E]"
                />
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="submit"
                  disabled={sending}
                  aria-label={copy.send}
                  className="min-w-[44px] min-h-[44px] px-4 rounded-xl bg-[#C83A1E] hover:bg-[#A62E17] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">{copy.send}</span>
                </motion.button>
              </form>
            </div>
          </div>
        </div>

        {/* Right column: Itemized Receipt */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-5 sm:p-6 shadow-[0_2px_16px_rgba(28,22,19,0.06)]">
          <h3 className="text-base font-bold text-[#1C1613] pb-3 border-b border-zinc-200">
            {copy.receiptTitle}
          </h3>

          <div className="divide-y divide-zinc-100 my-3">
            {order.items.map((item, i) => (
              <div key={i} className="py-3 flex justify-between gap-3 text-sm">
                <div>
                  <div className="font-medium text-[#1C1613]">
                    <span className="font-mono text-xs text-zinc-500 mr-1.5">
                      {item.quantity}×
                    </span>
                    {item.name[lang]}
                  </div>
                  {item.addons.length > 0 && (
                    <div className="text-xs text-zinc-500 mt-0.5">
                      + {item.addons.map((a) => a[lang]).join(', ')}
                    </div>
                  )}
                  {item.note && (
                    <div className="text-xs text-zinc-400 italic mt-0.5">“{item.note}”</div>
                  )}
                </div>
                <div className="font-mono text-sm font-medium text-[#1C1613] tabular-nums whitespace-nowrap">
                  {item.lineTotal} {copy.currency}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-200 pt-3 space-y-2 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>{copy.subtotal}</span>
              <span className="font-mono tabular-nums">
                {order.subtotal} {copy.currency}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>{copy.deliveryFee}</span>
              <span className="font-mono tabular-nums">
                {order.deliveryFee === 0
                  ? copy.freeDelivery
                  : `${order.deliveryFee} ${copy.currency}`}
              </span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>{copy.serviceFee}</span>
              <span className="font-mono tabular-nums">
                {order.serviceFee} {copy.currency}
              </span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#15803D]">
                <span>{copy.discount}</span>
                <span className="font-mono tabular-nums">
                  -{order.discount} {copy.currency}
                </span>
              </div>
            )}
            {order.tip > 0 && (
              <div className="flex justify-between text-zinc-600">
                <span>{copy.driverTip}</span>
                <span className="font-mono tabular-nums">
                  {order.tip} {copy.currency}
                </span>
              </div>
            )}
            <div className="flex justify-between text-base font-bold text-[#1C1613] pt-2 border-t border-zinc-200">
              <span>{copy.total}</span>
              <span className="font-mono tabular-nums">
                {order.total} {copy.currency}
              </span>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <span>{copy.paymentMethod}</span>
            <span className="font-semibold text-zinc-800">
              {order.paymentMethod === 'telebirr'
                ? copy.payTelebirr
                : order.paymentMethod === 'cbebirr'
                  ? copy.payCbe
                  : copy.payCash}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
