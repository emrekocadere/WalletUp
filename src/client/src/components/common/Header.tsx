import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { authApi } from '@/api/endpoints/auth.api';
import { logout } from '@/store/slices/authSlice';
import { FeedbackModal } from './FeedbackModal';
import { Toast } from './Toast';
import { Icon, ICONS } from './Icon';

const NAV_ITEMS = [
  { to: '/dashboard', labelKey: 'nav.dashboard', icon: ICONS.home },
  { to: '/accounts', labelKey: 'nav.accounts', icon: ICONS.card },
  { to: '/transactions', labelKey: 'nav.transactions', icon: ICONS.swap },
  { to: '/goals', labelKey: 'nav.goals', icon: ICONS.target },
  { to: '/recurring', labelKey: 'nav.recurring', icon: ICONS.repeat },
  { to: '/reports', labelKey: 'nav.reports', icon: ICONS.chart },
];

// The mobile bar holds the first three destinations; the rest live under "More".
const BAR_ITEMS = NAV_ITEMS.slice(0, 3);
const MORE_ITEMS = NAV_ITEMS.slice(3);

const linkClass = (active: boolean) =>
  `flex w-full items-center gap-3 min-h-[44px] px-3 rounded-[10px] text-sm transition-colors ${
    active
      ? 'bg-surface-raised text-ink font-bold'
      : 'text-ink-muted font-medium hover:bg-surface-raised hover:text-ink'
  }`;

const tabClass = (active: boolean) =>
  `flex flex-col items-center justify-center gap-1 min-h-[52px] min-w-0 flex-1 text-xs font-bold ${
    active ? 'text-accent-soft' : 'text-ink-muted'
  }`;

export const Header = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(`${path}/`);
  const isMoreActive = [...MORE_ITEMS.map(({ to }) => to), '/settings'].some(isActive);

  useEffect(() => {
    if (!isMoreOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsMoreOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMoreOpen]);

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      dispatch(logout());
      navigate('/login');
    }
  };

  const navLink = ({ to, labelKey, icon }: (typeof NAV_ITEMS)[number]) => (
    <Link key={to} to={to} aria-current={isActive(to) ? 'page' : undefined} className={linkClass(isActive(to))}>
      <Icon path={icon} className={isActive(to) ? 'text-accent-soft' : undefined} />
      <span>{t(labelKey)}</span>
    </Link>
  );

  const tabLink = ({ to, labelKey, icon }: (typeof NAV_ITEMS)[number]) => (
    <Link key={to} to={to} aria-current={isActive(to) ? 'page' : undefined} className={tabClass(isActive(to))}>
      <Icon path={icon} size={20} />
      <span className="max-w-full truncate">{t(labelKey)}</span>
    </Link>
  );

  const secondaryActions = (
    <>
      {navLink({ to: '/settings', labelKey: 'nav.settings', icon: ICONS.sliders })}
      <button
        type="button"
        onClick={() => {
          setIsMoreOpen(false);
          setIsFeedbackModalOpen(true);
        }}
        className={linkClass(false)}
      >
        <Icon path={ICONS.chat} />
        <span>{t('nav.feedback')}</span>
      </button>
      <button type="button" onClick={handleLogout} className={linkClass(false)}>
        <Icon path={ICONS.logout} />
        <span>{t('nav.logout')}</span>
      </button>
    </>
  );

  return (
    <>
      <aside className="hidden lg:flex fixed left-0 top-0 h-screen w-64 flex-col overflow-y-auto border-r border-line bg-side z-40">
        <Link to="/dashboard" className="flex items-center px-5 py-5">
          <img src="/Logo2.svg" alt="WalletUp" className="h-10 w-24 object-cover" />
        </Link>
        <nav aria-label={t('nav.menu')} className="flex-1 px-3 space-y-0.5">
          {NAV_ITEMS.map(navLink)}
        </nav>
        <div className="px-3 py-3 border-t border-line space-y-0.5">{secondaryActions}</div>
      </aside>

      {isMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/60" onClick={() => setIsMoreOpen(false)}>
          <nav
            id="more-menu"
            aria-label={t('nav.more')}
            className="absolute inset-x-3 bottom-24 max-h-[70vh] overflow-y-auto rounded-2xl border border-line bg-surface p-2 space-y-0.5"
            onClick={(event) => {
              event.stopPropagation();
              if ((event.target as HTMLElement).closest('a')) setIsMoreOpen(false);
            }}
          >
            {MORE_ITEMS.map(navLink)}
            {secondaryActions}
          </nav>
        </div>
      )}

      <nav
        data-bottom-nav
        aria-label={t('nav.menu')}
        className="lg:hidden fixed inset-x-0 bottom-0 z-50 flex items-center border-t border-line bg-side px-0.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]"
      >
        {BAR_ITEMS.slice(0, 2).map(tabLink)}
        <Link
          to="/transactions?add=1"
          aria-label={t('nav.addTransaction')}
          className="mx-0.5 flex h-14 w-14 flex-none items-center justify-center rounded-2xl bg-accent text-white"
        >
          <Icon path={ICONS.plus} size={26} />
        </Link>
        {BAR_ITEMS.slice(2).map(tabLink)}
        <button
          type="button"
          onClick={() => setIsMoreOpen((open) => !open)}
          aria-expanded={isMoreOpen}
          aria-controls="more-menu"
          className={tabClass(isMoreOpen || isMoreActive)}
        >
          <Icon path={ICONS.more} size={20} />
          <span className="max-w-full truncate">{t('nav.more')}</span>
        </button>
      </nav>

      <FeedbackModal
        isOpen={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        onShowToast={(message, type) => setToast({ message, type })}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </>
  );
};
