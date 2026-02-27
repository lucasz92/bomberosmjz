export type PaymentStatus = 'pending' | 'paid';
export type SyncStatus = 'synced' | 'local';

export interface Member {
  id: number;
  name: string;
  address: string;
  amount: number;
  paid: boolean;
  sync_status: SyncStatus;
  created_at?: string;
}

export interface ImportRow {
  name: string;
  address: string;
  amount: number;
}
