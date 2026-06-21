/**
 * Common utility functions
 */

export const DateUtils = {
  /**
   * Format date for display
   */
  format(date: Date | string, format: string = 'MMM DD, YYYY'): string {
    // Simple implementation - use date-fns in real app
    const d = new Date(date);
    return d.toLocaleDateString();
  },

  /**
   * Get relative time (e.g., "2 hours ago")
   */
  getRelativeTime(date: Date | string): string {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return d.toLocaleDateString();
  },
};

export const NumberUtils = {
  /**
   * Format number as currency
   */
  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(value);
  },

  /**
   * Format bytes as human-readable
   */
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  },
};

export const ValidationUtils = {
  /**
   * Validate email
   */
  isValidEmail(email: string): boolean {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  /**
   * Validate claim number format
   */
  isValidClaimNumber(claimNumber: string): boolean {
    return /^CLM-\d{4}-\d{5}$/.test(claimNumber);
  },
};

export const StorageUtils = {
  /**
   * Safe localStorage access
   */
  getItem<T>(key: string, defaultValue?: T): T | undefined {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch {
      return defaultValue;
    }
  },

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('localStorage error:', error);
    }
  },

  removeItem(key: string): void {
    localStorage.removeItem(key);
  },
};
