// ─── User & Auth Types ─────────────────────────────────────────────────────

export type Role = 'ADMIN' | 'OWNER' | 'STAFF' | 'TENANT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  profilePhoto?: string;
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role?: Role;
}

// ─── Property & Room Types ─────────────────────────────────────────────────

export type RoomStatus = 'AVAILABLE' | 'OCCUPIED' | 'MAINTENANCE';

export interface Property {
  id: string;
  ownerId: string;
  name: string;
  address: string;
  description?: string;
  photos: string[];
  createdAt: string;
}

export interface Room {
  id: string;
  propertyId: string;
  roomNumber: string;
  type: string;
  price: number;
  status: RoomStatus;
  photos: string[];
  amenities: string[];
  createdAt: string;
}

// ─── Tenant & Lease Types ──────────────────────────────────────────────────

export type LeaseStatus = 'ACTIVE' | 'ENDED' | 'PENDING';

export interface Tenant {
  id: string;
  userId: string;
  roomId: string;
  leaseStart: string;
  leaseEnd: string;
  status: LeaseStatus;
  user?: User;
  room?: Room;
}

// ─── Payment Types ─────────────────────────────────────────────────────────

export type PaymentStatus = 'PAID' | 'PENDING' | 'OVERDUE' | 'FAILED';
export type PaymentMethod = 'GCASH' | 'PAYMAYA' | 'CARD' | 'BANK_TRANSFER' | 'MANUAL';

export interface Payment {
  id: string;
  tenantId: string;
  amount: number;
  status: PaymentStatus;
  method?: PaymentMethod;
  dueDate: string;
  paidAt?: string;
  receiptUrl?: string;
  createdAt: string;
}

// ─── Maintenance Types ─────────────────────────────────────────────────────

export type MaintenanceStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface MaintenanceRequest {
  id: string;
  tenantId: string;
  roomId: string;
  title: string;
  description: string;
  status: MaintenanceStatus;
  photos: string[];
  assignedTo?: string;
  resolutionNote?: string;
  cost?: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Communication Types ───────────────────────────────────────────────────

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  sentAt: string;
  read: boolean;
}

export interface Announcement {
  id: string;
  propertyId: string;
  title: string;
  body: string;
  createdAt: string;
}

// ─── API Response Wrapper ──────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
