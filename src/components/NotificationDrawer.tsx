import React from 'react';
import { Bell, CheckCheck, ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useLanguage } from '../context/LanguageContext';
import { useRouter } from '../context/RouterContext';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const { notifications, unreadNotificationCount, markNotificationRead, markAllNotificationsRead } =
    useApp();
  const { lang, t } = useLanguage();
  const { navigate } = useRouter();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={t.notifications.title}>
      <div className="fixed inset-0 bg-black/45 backdrop-blur-xs" onClick={onClose} />
      <aside className="animate-drawer-enter relative z-10 w-full max-w-md bg-white h-full shadow-2xl border-l border-gray-200 flex flex-col">
        <div className="px-5 py-4 border-b border-gray-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-orange-50 text-[#F97316] flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-[#111827]">
                {t.notifications.title}
              </h2>
              <p className="text-xs text-gray-500 font-mono tabular-nums">
                {unreadNotificationCount} {lang === 'am' ? 'ያልተነበቡ' : 'unread'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {unreadNotificationCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="text-xs font-semibold text-[#F97316] hover:text-[#EA580C] inline-flex items-center gap-1 whitespace-nowrap"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>{t.notifications.markAllRead}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="min-w-[36px] min-h-[36px] rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:text-[#111827]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-sm text-gray-500">{t.notifications.empty}</div>
          ) : (
            notifications.map((n) => (
              <article
                key={n.id}
                onClick={() => markNotificationRead(n.id)}
                className={`rounded-2xl p-4 border transition-colors cursor-pointer space-y-1.5 ${
                  n.read
                    ? 'bg-white border-gray-200/80'
                    : 'bg-orange-50/50 border-orange-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[#111827]">
                    {lang === 'am' ? n.titleAm : n.titleEn}
                  </h3>
                  {!n.read && (
                    <span className="text-[11px] font-semibold text-[#F97316] shrink-0">
                      {lang === 'am' ? 'አዲስ' : 'New'}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-600 leading-relaxed">
                  {lang === 'am' ? n.messageAm : n.messageEn}
                </p>
                <div className="pt-1 flex items-center justify-between text-[11px] text-gray-400">
                  <span className="font-mono">
                    {new Date(n.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {n.linkTo && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        markNotificationRead(n.id);
                        navigate(n.linkTo!);
                        onClose();
                      }}
                      className="text-xs font-semibold text-[#111827] hover:text-[#F97316] inline-flex items-center gap-1"
                    >
                      <span>{t.notifications.viewLink}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </aside>
    </div>
  );
};
