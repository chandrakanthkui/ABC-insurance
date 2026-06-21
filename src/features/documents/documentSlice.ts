import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { DocumentWorkspaceState, DocumentMetadata, Annotation, DocumentOperation, DocumentPage } from '@types/index';

const initialState: DocumentWorkspaceState = {
  currentDocument: null,
  pages: new Map(),
  annotations: [],
  operationQueue: [],
  viewportPageRange: [0, 0],
  syncStatus: 'idle',
  cacheStats: {
    cachedPages: 0,
    memoryUsage: 0,
  },
};

const documentSlice = createSlice({
  name: 'document',
  initialState,
  reducers: {
    setCurrentDocument: (state, action: PayloadAction<DocumentMetadata>) => {
      state.currentDocument = action.payload;
      state.pages.clear();
      state.annotations = [];
      state.operationQueue = [];
    },
    addPageToCache: (state, action: PayloadAction<DocumentPage>) => {
      state.pages.set(action.payload.pageNum, action.payload);
      state.cacheStats.cachedPages = state.pages.size;
    },
    removePageFromCache: (state, action: PayloadAction<number>) => {
      state.pages.delete(action.payload);
      state.cacheStats.cachedPages = state.pages.size;
    },
    clearPageCache: (state) => {
      state.pages.clear();
      state.cacheStats = { cachedPages: 0, memoryUsage: 0 };
    },
    setViewportRange: (state, action: PayloadAction<[number, number]>) => {
      state.viewportPageRange = action.payload;
    },
    addAnnotation: (state, action: PayloadAction<Annotation>) => {
      state.annotations.push(action.payload);
    },
    updateAnnotation: (state, action: PayloadAction<Annotation>) => {
      const index = state.annotations.findIndex(a => a.id === action.payload.id);
      if (index !== -1) {
        state.annotations[index] = action.payload;
      }
    },
    deleteAnnotation: (state, action: PayloadAction<string>) => {
      state.annotations = state.annotations.filter(a => a.id !== action.payload);
    },
    queueOperation: (state, action: PayloadAction<DocumentOperation>) => {
      state.operationQueue.push(action.payload);
    },
    updateOperationStatus: (
      state,
      action: PayloadAction<{ operationId: string; status: DocumentOperation['status']; error?: string }>
    ) => {
      const operation = state.operationQueue.find(op => op.id === action.payload.operationId);
      if (operation) {
        operation.status = action.payload.status;
        if (action.payload.error) {
          operation.error = action.payload.error;
        }
      }
    },
    removeOperation: (state, action: PayloadAction<string>) => {
      state.operationQueue = state.operationQueue.filter(op => op.id !== action.payload);
    },
    setSyncStatus: (state, action: PayloadAction<DocumentWorkspaceState['syncStatus']>) => {
      state.syncStatus = action.payload;
    },
    clearDocument: (state) => {
      state.currentDocument = null;
      state.pages.clear();
      state.annotations = [];
      state.operationQueue = [];
      state.cacheStats = { cachedPages: 0, memoryUsage: 0 };
    },
  },
});

export const {
  setCurrentDocument,
  addPageToCache,
  removePageFromCache,
  clearPageCache,
  setViewportRange,
  addAnnotation,
  updateAnnotation,
  deleteAnnotation,
  queueOperation,
  updateOperationStatus,
  removeOperation,
  setSyncStatus,
  clearDocument,
} = documentSlice.actions;

// Selectors
export const selectCurrentDocument = (state: { document: DocumentWorkspaceState }) =>
  state.document.currentDocument;
export const selectDocumentAnnotations = (state: { document: DocumentWorkspaceState }) =>
  state.document.annotations;
export const selectOperationQueue = (state: { document: DocumentWorkspaceState }) =>
  state.document.operationQueue;
export const selectViewportPageRange = (state: { document: DocumentWorkspaceState }) =>
  state.document.viewportPageRange;
export const selectSyncStatus = (state: { document: DocumentWorkspaceState }) =>
  state.document.syncStatus;
export const selectCacheStats = (state: { document: DocumentWorkspaceState }) =>
  state.document.cacheStats;

export default documentSlice.reducer;
