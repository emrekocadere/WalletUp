import type { Account } from '@/types/model.types';

export const isOwnAccount = (account: Account) => !account.role || account.role === 'Owner';

export const canWriteTo = (account: Account) => account.role !== 'Viewer';
