import { useQuery, useMutation, useInfiniteQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import { GridParams, Claim, DocumentMetadata, Annotation } from '@types/index';

// ============ QUERY KEYS ============

export const queryKeys = {
  claims: {
    all: ['claims'] as const,
    list: (params: GridParams) => [...queryKeys.claims.all, 'list', params] as const,
    detail: (id: string) => [...queryKeys.claims.all, 'detail', id] as const,
  },
  documents: {
    all: ['documents'] as const,
    metadata: (id: string) => [...queryKeys.documents.all, 'metadata', id] as const,
    page: (id: string, pageNum: number) => [...queryKeys.documents.all, 'page', id, pageNum] as const,
    annotations: (id: string) => [...queryKeys.documents.all, 'annotations', id] as const,
  },
};

// ============ CLAIMS QUERIES ============

export const useGetClaims = (
  offset: number = 0,
  limit: number = 50,
  filters?: Record<string, any>,
  sort?: { column: string; order: 'asc' | 'desc' }
) => {
  return useQuery({
    queryKey: queryKeys.claims.list({ offset, limit, filters, sort }),
    queryFn: () => apiClient.getClaims(offset, limit, filters, sort),
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
};

export const useGetClaimById = (id: string) => {
  return useQuery({
    queryKey: queryKeys.claims.detail(id),
    queryFn: () => apiClient.getClaimById(id),
    staleTime: 10 * 60 * 1000,
  });
};

export const useInfiniteGetClaims = (
  limit: number = 50,
  filters?: Record<string, any>,
  sort?: { column: string; order: 'asc' | 'desc' }
) => {
  return useInfiniteQuery({
    queryKey: queryKeys.claims.list({ limit, filters, sort }),
    queryFn: ({ pageParam = 0 }) => apiClient.getClaims(pageParam, limit, filters, sort),
    getNextPageParam: (lastPage) =>
      lastPage.hasMore ? lastPage.offset + lastPage.limit : undefined,
    staleTime: 5 * 60 * 1000,
  });
};

// ============ CLAIMS MUTATIONS ============

export const useCreateClaim = () => {
  return useMutation({
    mutationFn: (data: Partial<Claim>) => apiClient.createClaim(data),
  });
};

export const useUpdateClaim = () => {
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Claim> }) =>
      apiClient.updateClaim(id, data),
  });
};

export const useDeleteClaim = () => {
  return useMutation({
    mutationFn: (id: string) => apiClient.deleteClaim(id),
  });
};

export const useAssignClaim = () => {
  return useMutation({
    mutationFn: ({ claimId, userId }: { claimId: string; userId: string }) =>
      apiClient.assignClaim(claimId, userId),
  });
};

// ============ DOCUMENT QUERIES ============

export const useGetDocumentMetadata = (documentId: string) => {
  return useQuery({
    queryKey: queryKeys.documents.metadata(documentId),
    queryFn: () => apiClient.getDocumentMetadata(documentId),
    staleTime: 60 * 60 * 1000,
  });
};

export const useGetDocumentPage = (
  documentId: string,
  pageNum: number,
  enabled: boolean = true
) => {
  return useQuery({
    queryKey: queryKeys.documents.page(documentId, pageNum),
    queryFn: () => apiClient.getDocumentPage(documentId, pageNum, true),
    enabled,
    staleTime: Infinity,
  });
};

export const useGetAnnotations = (documentId: string) => {
  return useQuery({
    queryKey: queryKeys.documents.annotations(documentId),
    queryFn: () => apiClient.getAnnotations(documentId),
    staleTime: 2 * 60 * 1000,
  });
};

// ============ DOCUMENT MUTATIONS ============

export const useCreateAnnotation = () => {
  return useMutation({
    mutationFn: ({
      documentId,
      annotation,
    }: {
      documentId: string;
      annotation: Partial<Annotation>;
    }) => apiClient.createAnnotation(documentId, annotation),
  });
};

export const useUpdateAnnotation = () => {
  return useMutation({
    mutationFn: ({
      documentId,
      annotationId,
      data,
    }: {
      documentId: string;
      annotationId: string;
      data: Partial<Annotation>;
    }) => apiClient.updateAnnotation(documentId, annotationId, data),
  });
};

export const useDeleteAnnotation = () => {
  return useMutation({
    mutationFn: ({
      documentId,
      annotationId,
    }: {
      documentId: string;
      annotationId: string;
    }) => apiClient.deleteAnnotation(documentId, annotationId),
  });
};

export const useUpdateDocumentPage = () => {
  return useMutation({
    mutationFn: ({
      documentId,
      pageNum,
      operation,
      data,
    }: {
      documentId: string;
      pageNum: number;
      operation: string;
      data?: any;
    }) => apiClient.updateDocumentPage(documentId, pageNum, operation, data),
  });
};
