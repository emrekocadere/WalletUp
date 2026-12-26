import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sharingApi, type Invitation } from '@/api/endpoints/sharing.api';

export const InvitationsBanner = ({ onAccepted }: { onAccepted: () => void }) => {
  const { t } = useTranslation('accounts');
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    // Invitations are optional on a page: a failure here must not break it.
    sharingApi.getInvitations().then(setInvitations).catch((err) => console.error('Failed to fetch invitations:', err));
  }, []);

  const answer = async (accountId: string, accept: boolean) => {
    setBusy(accountId);
    setFailed(false);
    try {
      await (accept ? sharingApi.accept(accountId) : sharingApi.leave(accountId));
      setInvitations((list) => list.filter((i) => i.accountId !== accountId));
      if (accept) onAccepted();
    } catch (err) {
      console.error('Failed to answer invitation:', err);
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  if (invitations.length === 0) return null;

  return (
    <section aria-label={t('sharing.invitations')} className="space-y-2">
      {invitations.map((invitation) => (
        <div key={invitation.accountId} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <div className="min-w-0">
            <p className="text-sm font-bold">{t('sharing.invitedYou', { name: invitation.ownerName, account: invitation.accountName })}</p>
            <p className="text-xs text-ink-muted">
              {invitation.ownerEmail} · {t(`sharing.role${invitation.role}`)}
            </p>
          </div>
          <div className="flex gap-2">
            <button type="button" disabled={busy !== null} onClick={() => answer(invitation.accountId, true)} className="min-h-[44px] rounded-[10px] bg-accent px-4 text-sm font-bold text-white disabled:opacity-50">
              {t('sharing.accept')}
            </button>
            <button type="button" disabled={busy !== null} onClick={() => answer(invitation.accountId, false)} className="min-h-[44px] rounded-[10px] border border-line px-4 text-sm font-bold disabled:opacity-50">
              {t('sharing.decline')}
            </button>
          </div>
        </div>
      ))}
      {failed && <p role="alert" className="text-sm text-expense">{t('sharing.failed')}</p>}
    </section>
  );
};
