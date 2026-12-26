import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sharingApi, type AccountMember, type MemberRole } from '@/api/endpoints/sharing.api';
import type { ApiError } from '@/types/common.types';

const KNOWN_ERRORS = ['UserNotFound', 'AlreadyMember', 'CannotInviteOwner'];
const ROLES: MemberRole[] = ['Viewer', 'Editor'];
const field = 'min-h-[44px] rounded-lg border border-line bg-surface-raised px-3 text-sm text-white focus:outline-none focus:ring-2 focus:ring-accent-bright';

export const ShareAccountModal = ({ accountId, accountName, onClose, onChanged }: { accountId: string; accountName: string; onClose: () => void; onChanged: () => void }) => {
  const { t } = useTranslation('accounts');
  const [members, setMembers] = useState<AccountMember[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<MemberRole>('Viewer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    sharingApi.getMembers(accountId).then(setMembers).catch(() => setError(t('sharing.failed')));
  }, [accountId, t]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await action();
      setMembers(await sharingApi.getMembers(accountId));
      onChanged();
      return true;
    } catch (err) {
      const id = (err as ApiError).errorId;
      setError(t(id && KNOWN_ERRORS.includes(id) ? `sharing.error${id}` : 'sharing.failed'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="share-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-line bg-surface p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 id="share-title" className="text-xl font-bold">{t('sharing.title', { account: accountName })}</h2>
            <p className="mt-1 text-sm text-ink-muted">{t('sharing.hint')}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={t('sharing.close')} className="h-11 w-11 flex-none rounded-lg text-2xl text-ink-muted hover:text-ink">×</button>
        </div>

        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run(() => sharingApi.invite(accountId, email.trim(), role))) setEmail('');
          }}
        >
          <label className="min-w-[200px] flex-1 text-xs font-semibold text-ink-muted">
            {t('sharing.email')}
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={`${field} mt-1 w-full`} />
          </label>
          <label className="text-xs font-semibold text-ink-muted">
            {t('sharing.role')}
            <select value={role} onChange={(e) => setRole(e.target.value as MemberRole)} className={`${field} mt-1 block`}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{t(`sharing.role${r}`)}</option>
              ))}
            </select>
          </label>
          <button type="submit" disabled={busy} className="min-h-[44px] rounded-[10px] bg-accent px-4 text-sm font-bold text-white disabled:opacity-50">
            {t('sharing.invite')}
          </button>
        </form>
        <p className="mt-2 text-xs text-ink-faint">{t(`sharing.role${role}Hint`)}</p>
        {error && <p role="alert" className="mt-2 text-sm text-expense">{error}</p>}

        <ul className="mt-4">
          {members.length === 0 && <li className="border-t border-line py-3 text-sm text-ink-faint">{t('sharing.noMembers')}</li>}
          {members.map((member) => (
            <li key={member.userId} className="flex flex-wrap items-center gap-2 border-t border-line py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{member.name}</p>
                <p className="truncate text-xs text-ink-faint">
                  {member.email}
                  {member.status === 'Pending' && ` · ${t('sharing.pending')}`}
                </p>
              </div>
              <select aria-label={`${t('sharing.role')}: ${member.name}`} disabled={busy} value={member.role} onChange={(e) => run(() => sharingApi.setRole(accountId, member.userId, e.target.value as MemberRole))} className={field}>
                {ROLES.map((r) => (
                  <option key={r} value={r}>{t(`sharing.role${r}`)}</option>
                ))}
              </select>
              <button type="button" disabled={busy} onClick={() => run(() => sharingApi.remove(accountId, member.userId))} className="min-h-[44px] rounded-[10px] px-3 text-sm font-bold text-expense hover:bg-expense/10 disabled:opacity-50">
                {t('sharing.remove')}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
