/**
 * Type definitions for ABC Insurance Claims System
 */

// ============ AUTHENTICATION & RBAC ============

export type PermissionAction = 'read' | 'write' | 'approve' | 'reject' | 'delete' | 'edit' | 'assign' | 'reassign' | 'view';
export type ResourceType = 'claims' | 'documents' | 'workflow' | 'users' | 'reports';

export interface Permission {
  resource: ResourceType;
  actions: PermissionAction[];
}

export interface UserRole {
  id: string;
  name: 'admin' | 'adjuster' | 'viewer';
  permissions: Permission[];
  description: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  roles: UserRole[];
  permissions: Record<ResourceType, PermissionAction[]>;
  avatar?: string;
  lastLogin?: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  tokenExpiry: number | null;
}

// ============ CLAIMS & GRID ============

export type ClaimStatus = 'open' | 'pending' | 'approved' | 'rejected' | 'closed';
export type ClaimPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Claim {
  id: string;
  claimNumber: string;
  policyNumber: string;
  claimantName: string;
  claimantEmail: string;
  claimDate: Date;
  status: ClaimStatus;
  priority: ClaimPriority;
  amount: number;
  description: string;
  documentIds: string[];
  assignedTo?: string;
  createdAt: Date;
  updatedAt: Date;
  metadata?: Record<string, any>;
}

export interface GridFilter {
  status?: ClaimStatus[];
  priority?: ClaimPriority[];
  dateRange?: [Date, Date];
  assignedTo?: string[];
  search?: string;
}

export interface GridSort {
  column: keyof Claim;
  direction: 'asc' | 'desc';
}

export interface GridState {
  records: Claim[];
  filters: GridFilter;
  sorting: GridSort;
  pagination: {
    offset: number;
    limit: number;
    total: number;
    hasMore: boolean;
  };
  loading: boolean;
  error: string | null;
  selectedRows: Set<string>;
}

export interface GridParams {
  offset?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  filters?: Record<string, any>;
  search?: string;
}

// ============ DOCUMENTS ============

export type DocumentFormat = 'pdf' | 'image' | 'text';
export type AnnotationType = 'comment' | 'highlight' | 'redaction' | 'signature';

export interface DocumentMetadata {
  id: string;
  name: string;
  format: DocumentFormat;
  size: number; // in bytes
  pageCount: number;
  uploadedAt: Date;
  uploadedBy: string;
  checksum: string;
  mimeType: string;
}

export interface DocumentPage {
  pageNum: number;
  size: number;
  rendered?: boolean;
  cached?: boolean;
  thumbnail?: string;
}

export interface Annotation {
  id: string;
  type: AnnotationType;
  pageNum: number;
  content: string;
  author: string;
  createdAt: Date;
  updatedAt: Date;
  coordinates?: { x: number; y: number; width: number; height: number };
  replies?: AnnotationReply[];
}

export interface AnnotationReply {
  id: string;
  author: string;
  content: string;
  createdAt: Date;
}

export interface DocumentChunk {
  pageNum: number;
  data: ArrayBuffer;
  size: number;
  compressed: boolean;
}

export interface DocumentOperation {
  id: string;
  type: 'split' | 'merge' | 'delete' | 'add_annotation' | 'update_annotation';
  pages?: number[];
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error?: string;
  createdAt: Date;
  idempotencyKey: string;
}

export interface DocumentWorkspaceState {
  currentDocument: DocumentMetadata | null;
  pages: Map<number, DocumentPage>;
  annotations: Annotation[];
  operationQueue: DocumentOperation[];
  viewportPageRange: [number, number];
  syncStatus: 'idle' | 'syncing' | 'error' | 'conflict';
  cacheStats: {
    cachedPages: number;
    memoryUsage: number;
  };
}

// ============ API RESPONSES ============

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
  metadata?: {
    timestamp: number;
    version: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  offset: number;
  limit: number;
  hasMore: boolean;
}

// ============ CACHE & STORAGE ============

export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number;
}

export interface StorageKey {
  scope: 'session' | 'persistent';
  key: string;
}

// ============ UI STATE ============

export interface LoadingState {
  isLoading: boolean;
  progress?: number;
  message?: string;
}

export interface ErrorState {
  code: string;
  message: string;
  recoverable: boolean;
  details?: any;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

export interface ModalState {
  isOpen: boolean;
  type: 'confirm' | 'form' | 'alert' | 'custom';
  title: string;
  content?: string;
  payload?: any;
}

// ============ QUERY CACHE ============

export interface QueryCacheConfig {
  staleTime?: number;
  cacheTime?: number;
  retry?: number | ((failureCount: number, error: any) => boolean);
  refetchOnWindowFocus?: boolean;
  refetchOnMount?: boolean;
}

export interface InfiniteQueryParams {
  pageParam?: number;
}
