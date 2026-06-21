/**
 * Grid Performance Utilities
 * - Virtual scrolling helpers
 * - Debounced search
 * - Server-side pagination
 */

export const GridUtils = {
  /**
   * Calculate visible range for virtual scrolling
   */
  calculateVisibleRange(
    scrollTop: number,
    containerHeight: number,
    itemHeight: number,
    overscan: number = 5
  ): { startIndex: number; endIndex: number } {
    const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
    const endIndex = Math.ceil((scrollTop + containerHeight) / itemHeight) + overscan;

    return { startIndex, endIndex };
  },

  /**
   * Debounce function for search/filter
   */
  debounce<T extends (...args: any[]) => any>(func: T, delay: number): T {
    let timeoutId: NodeJS.Timeout;

    return ((...args: any[]) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    }) as T;
  },

  /**
   * Build query parameters for pagination
   */
  buildPaginationParams(offset: number, limit: number, filters?: Record<string, any>) {
    const params = new URLSearchParams();
    params.append('offset', String(offset));
    params.append('limit', String(limit));

    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          value.forEach((v) => params.append(`filter[${key}]`, String(v)));
        } else if (value !== null && value !== undefined) {
          params.append(`filter[${key}]`, String(value));
        }
      });
    }

    return params.toString();
  },

  /**
   * Estimate memory usage of records
   */
  estimateMemoryUsage(records: any[]): number {
    const sizePerRecord = JSON.stringify(records[0] || {}).length;
    return records.length * sizePerRecord;
  },
};
