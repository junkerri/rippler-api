import { z } from 'zod';

// ============================================================================
// ENUMS
// ============================================================================

export enum ProviderStatus {
  PENDING = 'PENDING',
  LIVE = 'LIVE',
  REJECTED = 'REJECTED'
}

export enum RippleStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum ModerationAction {
  APPROVE = 'APPROVE',
  REJECT = 'REJECT',
  EDIT = 'EDIT',
  MERGE = 'MERGE'
}

// ============================================================================
// BASE MODELS
// ============================================================================

export interface BaseModel {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Provider extends BaseModel {
  name: string;
  slug: string;
  category: string;
  neighborhood: string;
  status: ProviderStatus;
  approvedRippleCount: number;
}

export interface Ripple extends BaseModel {
  providerId: string;
  userId: string;
  comment: string;
  proofUrl?: string;
  spendAmount?: number;
  status: RippleStatus;
  rejectionReason?: string;
}

export interface ModerationLog extends BaseModel {
  rippleId?: string;
  providerId?: string;
  action: ModerationAction;
  actorUserId: string;
  reason?: string;
}

// ============================================================================
// API REQUEST/RESPONSE TYPES
// ============================================================================

// Provider Types
export interface CreateProviderRequest {
  name: string;
  category: string;
  neighborhood: string;
}

export interface UpdateProviderRequest {
  name?: string;
  category?: string;
  neighborhood?: string;
}

export interface ProviderResponse extends Provider {
  ripples?: RippleResponse[];
}

export interface ProviderListResponse {
  providers: ProviderResponse[];
  total: number;
  page: number;
  limit: number;
}

// Ripple Types
export interface CreateRippleRequest {
  providerName: string;
  providerCategory: string;
  providerNeighborhood: string;
  comment: string;
  proofUrl?: string;
  spendAmount?: number;
}

export interface RippleResponse extends Ripple {
  provider: Provider;
}

export interface RippleListResponse {
  ripples: RippleResponse[];
  total: number;
  page: number;
  limit: number;
}

// Moderation Types
export interface ApproveRippleRequest {
  reason?: string;
}

export interface RejectRippleRequest {
  reason: string;
}

export interface MergeProvidersRequest {
  sourceProviderId: string;
  targetProviderId: string;
  reason?: string;
}

// Impact Types
export interface UserImpactResponse {
  totalRipples: number;
  totalSpend: number;
  categoryBreakdown: Array<{
    category: string;
    count: number;
    spend: number;
  }>;
}

export interface CommunityImpactResponse {
  totalRipples: number;
  totalProviders: number;
  categoryBreakdown: Array<{
    category: string;
    count: number;
  }>;
  neighborhoodBreakdown: Array<{
    neighborhood: string;
    count: number;
  }>;
}

// ============================================================================
// QUERY PARAMETER TYPES
// ============================================================================

export interface ProviderQueryParams {
  page?: number;
  limit?: number;
  category?: string;
  neighborhood?: string;
  q?: string;
}

export interface AdminRippleQueryParams {
  page?: number;
  limit?: number;
  status?: RippleStatus;
  providerId?: string;
  dateRange?: {
    start: Date;
    end: Date;
  };
}

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

export const createRippleSchema = z.object({
  providerName: z.string().min(1, 'Provider name is required'),
  providerCategory: z.string().min(1, 'Provider category is required'),
  providerNeighborhood: z.string().min(1, 'Provider neighborhood is required'),
  comment: z.string().min(1, 'Comment is required').max(1000, 'Comment too long'),
  proofUrl: z.string().url('Invalid proof URL').optional(),
  spendAmount: z.number().positive('Spend amount must be positive').optional()
});

export const approveRippleSchema = z.object({
  reason: z.string().max(500, 'Reason too long').optional()
});

export const rejectRippleSchema = z.object({
  reason: z.string().min(1, 'Rejection reason is required').max(500, 'Reason too long')
});

export const updateProviderSchema = z.object({
  name: z.string().min(1, 'Provider name is required').optional(),
  category: z.string().min(1, 'Provider category is required').optional(),
  neighborhood: z.string().min(1, 'Provider neighborhood is required').optional()
});

export const mergeProvidersSchema = z.object({
  sourceProviderId: z.string().min(1, 'Source provider ID is required'),
  targetProviderId: z.string().min(1, 'Target provider ID is required'),
  reason: z.string().max(500, 'Reason too long').optional()
});

// ============================================================================
// UTILITY TYPES
// ============================================================================

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthUser {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

// ============================================================================
// ERROR TYPES
// ============================================================================

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(400, message);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(401, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(403, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(404, message);
  }
}
