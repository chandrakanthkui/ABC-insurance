import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { ApiResponse, PaginatedResponse, Claim, DocumentMetadata, Annotation } from '@types/index';
import { createDummyPdfArrayBuffer } from '@utils/dummyPdf';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '30000');
const USE_MOCK_API = import.meta.env.VITE_ENABLE_MOCK_API !== 'false';
const TOTAL_MOCK_CLAIMS = 20000;

async function fetchMockDocumentPage(): Promise<ArrayBuffer> {
  const response = await fetch('/mock-document.pdf');
  if (!response.ok) {
    throw new Error(`Failed to fetch mock PDF: ${response.status}`);
  }
  return response.arrayBuffer();
}
const MOCK_STATUSES = ['open', 'pending', 'approved', 'rejected', 'closed'] as const;
const MOCK_PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

function createMockClaim(index: number): Claim {
  const status = MOCK_STATUSES[index % MOCK_STATUSES.length];
  const priority = MOCK_PRIORITIES[index % MOCK_PRIORITIES.length];
  return {
    id: `claim-${index}`,
    claimNumber: `CLM-2026-${String(index + 1).padStart(5, '0')}`,
    policyNumber: `POL-${String(index + 1000).padStart(8, '0')}`,
    claimantName: `Claimant ${index + 1}`,
    claimantEmail: `claimant${index + 1}@example.com`,
    claimDate: new Date(Date.now() - index * 3600 * 1000),
    status,
    priority,
    amount: 1000 + ((index * 73) % 49000),
    description: `Mock claim generated for performance testing: claim ${index + 1}.`,
    documentIds: [`doc-${index + 1}`],
    assignedTo: index % 5 === 0 ? `user-${index % 10}` : undefined,
    createdAt: new Date(Date.now() - index * 3600 * 1000),
    updatedAt: new Date(Date.now() - index * 1800 * 1000),
    metadata: { simulated: true },
  };
}

function generateMockClaims(
  offset: number,
  limit: number,
  filters?: Record<string, any>,
  sort?: { column: string; order: 'asc' | 'desc' }
): PaginatedResponse<Claim> {
  let items = Array.from({ length: TOTAL_MOCK_CLAIMS }, (_, index) => createMockClaim(index));

  if (filters?.search) {
    const query = String(filters.search).toLowerCase();
    items = items.filter((claim) =>
      claim.claimNumber.toLowerCase().includes(query) ||
      claim.claimantName.toLowerCase().includes(query) ||
      claim.status.toLowerCase().includes(query)
    );
  }

  if (sort?.column) {
    const priorityRank = { low: 1, medium: 2, high: 3, critical: 4 } as const;
    const getSortValue = (item: Claim) => {
      const value = (item as any)[sort.column];
      if (sort.column === 'priority') {
        return priorityRank[value as keyof typeof priorityRank] ?? 0;
      }
      if (value instanceof Date) {
        return value.getTime();
      }
      return String(value).toLowerCase();
    };

    items.sort((a, b) => {
      const valueA = getSortValue(a);
      const valueB = getSortValue(b);

      if (valueA === valueB) return 0;
      const comparison = valueA > valueB ? 1 : -1;
      return sort.order === 'asc' ? comparison : -comparison;
    });
  }

  const paged = items.slice(offset, offset + limit);

  return {
    data: paged,
    total: items.length,
    offset,
    limit,
    hasMore: offset + paged.length < items.length,
  };
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor
    this.client.interceptors.request.use((config) => {
      const token = localStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add response interceptor
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Handle token refresh or redirect to login
          localStorage.removeItem('authToken');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  private async request<T>(config: AxiosRequestConfig): Promise<T> {
    try {
      const response = await this.client.request<ApiResponse<T>>(config);
      return response.data.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  private handleError(error: any): Error {
    if (error.response) {
      const message = error.response.data?.error || error.message;
      return new Error(`API Error: ${error.response.status} - ${message}`);
    } else if (error.request) {
      return new Error('Network Error: No response from server');
    } else {
      return new Error(`Request Error: ${error.message}`);
    }
  }

  // ============ CLAIMS ENDPOINTS ============

  async getClaims(
    offset: number = 0,
    limit: number = 50,
    filters?: Record<string, any>,
    sort?: { column: string; order: 'asc' | 'desc' }
  ): Promise<PaginatedResponse<Claim>> {
    if (USE_MOCK_API) {
      return new Promise((resolve) => {
        window.setTimeout(() => {
          resolve(generateMockClaims(offset, limit, filters, sort));
        }, 150);
      });
    }

    return this.request({
      method: 'GET',
      url: '/claims',
      params: {
        offset,
        limit,
        ...filters,
        ...(sort && { sortBy: sort.column, sortOrder: sort.order }),
      },
    });
  }

  async getClaimById(id: string): Promise<Claim> {
    return this.request({
      method: 'GET',
      url: `/claims/${id}`,
    });
  }

  async createClaim(data: Partial<Claim>): Promise<Claim> {
    return this.request({
      method: 'POST',
      url: '/claims',
      data,
    });
  }

  async updateClaim(id: string, data: Partial<Claim>): Promise<Claim> {
    return this.request({
      method: 'PATCH',
      url: `/claims/${id}`,
      data,
    });
  }

  async deleteClaim(id: string): Promise<void> {
    return this.request({
      method: 'DELETE',
      url: `/claims/${id}`,
    });
  }

  async assignClaim(claimId: string, userId: string): Promise<Claim> {
    return this.request({
      method: 'POST',
      url: `/claims/${claimId}/assign`,
      data: { userId },
    });
  }

  // ============ DOCUMENT ENDPOINTS ============

  async getDocumentMetadata(documentId: string): Promise<DocumentMetadata> {
    if (USE_MOCK_API) {
      return new Promise((resolve) => {
        window.setTimeout(() => {
          resolve({
            id: documentId,
            name: `Sample Document ${documentId}`,
            format: 'pdf',
            size: 1024 * 512,
            pageCount: 1,
            uploadedAt: new Date(),
            uploadedBy: 'system',
            checksum: 'mock-checksum',
            mimeType: 'application/pdf',
          });
        }, 100);
      });
    }

    return this.request({
      method: 'GET',
      url: `/documents/${documentId}/metadata`,
    });
  }

  async getDocumentPage(
    documentId: string,
    pageNum: number,
    chunk?: boolean
  ): Promise<ArrayBuffer> {
    if (USE_MOCK_API) {
      return fetchMockDocumentPage();
    }

    const response = await this.client.get(
      `/documents/${documentId}/pages/${pageNum}`,
      {
        params: { chunk },
        responseType: 'arraybuffer',
      }
    );
    return response.data;
  }

  getDocumentDownloadUrl(documentId: string): string {
    if (USE_MOCK_API) {
      return '/mock-document.pdf';
    }

    return `${API_BASE_URL}/documents/${documentId}/download`;
  }

  async updateDocumentPage(
    documentId: string,
    pageNum: number,
    operation: string,
    data?: any
  ): Promise<DocumentMetadata> {
    return this.request({
      method: 'PATCH',
      url: `/documents/${documentId}/pages/${pageNum}`,
      data: { operation, ...data },
    });
  }

  async deleteDocumentPage(documentId: string, pageNum: number): Promise<DocumentMetadata> {
    return this.request({
      method: 'DELETE',
      url: `/documents/${documentId}/pages/${pageNum}`,
    });
  }

  // ============ ANNOTATION ENDPOINTS ============

  async getAnnotations(documentId: string): Promise<Annotation[]> {
    if (USE_MOCK_API) {
      return Promise.resolve([
        {
          id: `mock-annotation-${documentId}-1`,
          type: 'comment',
          pageNum: 1,
          content: 'This is a mocked annotation.',
          author: 'system',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]);
    }

    return this.request({
      method: 'GET',
      url: `/documents/${documentId}/annotations`,
    });
  }

  async createAnnotation(documentId: string, annotation: Partial<Annotation>): Promise<Annotation> {
    if (USE_MOCK_API) {
      return Promise.resolve({
        id: annotation.id || `mock-annotation-${Date.now()}`,
        type: annotation.type || 'comment',
        pageNum: annotation.pageNum || 1,
        content: annotation.content || '',
        author: annotation.author || 'system',
        createdAt: annotation.createdAt || new Date(),
        updatedAt: annotation.updatedAt || new Date(),
        ...annotation,
      } as Annotation);
    }

    return this.request({
      method: 'POST',
      url: `/documents/${documentId}/annotations`,
      data: annotation,
    });
  }

  async updateAnnotation(
    documentId: string,
    annotationId: string,
    data: Partial<Annotation>
  ): Promise<Annotation> {
    if (USE_MOCK_API) {
      return Promise.resolve({
        id: annotationId,
        type: data.type || 'comment',
        pageNum: data.pageNum || 1,
        content: data.content || '',
        author: data.author || 'system',
        createdAt: data.createdAt || new Date(),
        updatedAt: new Date(),
        ...data,
      } as Annotation);
    }

    return this.request({
      method: 'PATCH',
      url: `/documents/${documentId}/annotations/${annotationId}`,
      data,
    });
  }

  async deleteAnnotation(documentId: string, annotationId: string): Promise<void> {
    if (USE_MOCK_API) {
      return Promise.resolve();
    }

    return this.request({
      method: 'DELETE',
      url: `/documents/${documentId}/annotations/${annotationId}`,
    });
  }

  // ============ AUTH ENDPOINTS ============

  async login(email: string, password: string) {
    return this.request({
      method: 'POST',
      url: '/auth/login',
      data: { email, password },
    });
  }

  async logout(): Promise<void> {
    return this.request({
      method: 'POST',
      url: '/auth/logout',
    });
  }

  async refreshToken(): Promise<{ token: string; expiresIn: number }> {
    return this.request({
      method: 'POST',
      url: '/auth/refresh',
    });
  }
}

export const apiClient = new ApiClient();
