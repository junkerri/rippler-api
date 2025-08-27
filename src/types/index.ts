export interface RippleReferral {
  id: number;
  referral_code: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  company?: string;
  position?: string;
  status: 'pending' | 'active' | 'inactive' | 'completed';
  notes?: string;
  created_at: Date;
  updated_at: Date;
}

export interface CreateReferralRequest {
  referral_code: string;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  company?: string;
  position?: string;
  notes?: string;
}

export interface UpdateReferralRequest {
  referral_code?: string;
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  company?: string;
  position?: string;
  status?: 'pending' | 'active' | 'inactive' | 'completed';
  notes?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface QueryFilters {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}
