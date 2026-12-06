export interface AdminUser { id: string; name: string; email: string; role: 'admin' }
export interface AuthResponse { token: string; user: AdminUser }
export type HospitalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export interface Hospital {
  id: string; slug: string; name: string; town: string; address: string | null; phone: string | null; email: string | null;
  pay_type: 'paybill' | 'till'; pay_number: string; pay_account: string | null;
  registration_fee_cents: number; commission_cents: number;
  status: HospitalStatus; status_reason: string | null; approved_at: string | null; created_at: string;
  owner: { name: string; email: string; phone: string | null } | null;
}
export type HospitalCounts = Record<HospitalStatus, number>;
export interface Notice { id: string; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string }
export interface NoticeList { items: Notice[]; unread: number }
