import { apiClient } from '../client/axios.client';
import type { Result, ResultT } from '@/types/common.types';

export type MemberRole = 'Viewer' | 'Editor';

export interface AccountMember {
  userId: string;
  name: string;
  email: string;
  role: MemberRole;
  status: 'Pending' | 'Accepted';
}

export interface Invitation {
  accountId: string;
  accountName: string;
  ownerName: string;
  ownerEmail: string;
  role: MemberRole;
}

export const sharingApi = {
  getInvitations: async (): Promise<Invitation[]> => {
    const { data } = await apiClient.get<ResultT<Invitation[]>>('/Account/invitations');
    return data.value ?? [];
  },
  accept: async (accountId: string): Promise<void> => {
    await apiClient.post<Result>(`/Account/${accountId}/invitation/accept`);
  },
  /** Declines a pending invitation or leaves a shared account. */
  leave: async (accountId: string): Promise<void> => {
    await apiClient.delete<Result>(`/Account/${accountId}/membership`);
  },
  getMembers: async (accountId: string): Promise<AccountMember[]> => {
    const { data } = await apiClient.get<ResultT<AccountMember[]>>(`/Account/${accountId}/members`);
    return data.value ?? [];
  },
  invite: async (accountId: string, email: string, role: MemberRole): Promise<void> => {
    await apiClient.post<Result>(`/Account/${accountId}/members`, { email, role });
  },
  setRole: async (accountId: string, userId: string, role: MemberRole): Promise<void> => {
    await apiClient.put<Result>(`/Account/${accountId}/members/${userId}`, { role });
  },
  remove: async (accountId: string, userId: string): Promise<void> => {
    await apiClient.delete<Result>(`/Account/${accountId}/members/${userId}`);
  },
};
