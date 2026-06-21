import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GridState, Claim, GridFilter, GridSort } from '@types/index';

const initialState: GridState = {
  records: [],
  filters: {},
  sorting: { column: 'createdAt', direction: 'desc' },
  pagination: { offset: 0, limit: 50, total: 0, hasMore: true },
  loading: false,
  error: null,
  selectedRows: new Set(),
};

const gridSlice = createSlice({
  name: 'grid',
  initialState,
  reducers: {
    fetchRecordsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchRecordsSuccess: (
      state,
      action: PayloadAction<{
        records: Claim[];
        total: number;
        offset: number;
        limit: number;
      }>
    ) => {
      state.records = action.payload.records;
      state.pagination.total = action.payload.total;
      state.pagination.offset = action.payload.offset;
      state.pagination.limit = action.payload.limit;
      state.pagination.hasMore = action.payload.offset + action.payload.limit < action.payload.total;
      state.loading = false;
    },
    fetchRecordsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    setFilters: (state, action: PayloadAction<GridFilter>) => {
      state.filters = action.payload;
      state.pagination.offset = 0; // Reset to first page
    },
    setSorting: (state, action: PayloadAction<GridSort>) => {
      state.sorting = action.payload;
      state.pagination.offset = 0; // Reset to first page
    },
    setPaginationOffset: (state, action: PayloadAction<number>) => {
      state.pagination.offset = action.payload;
    },
    selectRow: (state, action: PayloadAction<string>) => {
      state.selectedRows.add(action.payload);
    },
    deselectRow: (state, action: PayloadAction<string>) => {
      state.selectedRows.delete(action.payload);
    },
    selectAllRows: (state) => {
      state.records.forEach(record => state.selectedRows.add(record.id));
    },
    deselectAllRows: (state) => {
      state.selectedRows.clear();
    },
    updateRecord: (state, action: PayloadAction<Claim>) => {
      const index = state.records.findIndex(r => r.id === action.payload.id);
      if (index !== -1) {
        state.records[index] = action.payload;
      }
    },
    deleteRecord: (state, action: PayloadAction<string>) => {
      state.records = state.records.filter(r => r.id !== action.payload);
      state.pagination.total = Math.max(0, state.pagination.total - 1);
    },
  },
});

export const {
  fetchRecordsStart,
  fetchRecordsSuccess,
  fetchRecordsFailure,
  setFilters,
  setSorting,
  setPaginationOffset,
  selectRow,
  deselectRow,
  selectAllRows,
  deselectAllRows,
  updateRecord,
  deleteRecord,
} = gridSlice.actions;

// Selectors
export const selectRecords = (state: { grid: GridState }) => state.grid.records;
export const selectGridLoading = (state: { grid: GridState }) => state.grid.loading;
export const selectGridError = (state: { grid: GridState }) => state.grid.error;
export const selectGridFilters = (state: { grid: GridState }) => state.grid.filters;
export const selectGridSorting = (state: { grid: GridState }) => state.grid.sorting;
export const selectPagination = (state: { grid: GridState }) => state.grid.pagination;
export const selectSelectedRows = (state: { grid: GridState }) => state.grid.selectedRows;

export default gridSlice.reducer;
