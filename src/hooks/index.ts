import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '@store/store';
import { PermissionAction, ResourceType } from '@types/index';
import { selectHasPermission, selectUser } from '@features/auth/authSlice';

/**
 * Hook to check if user has specific permission
 */
export const usePermission = (resource: ResourceType, action: PermissionAction): boolean => {
  return useSelector((state: RootState) => selectHasPermission(state, resource, action));
};

/**
 * Hook to check if user has a required permission or allow access when no permission is required
 */
export const useHasPermission = (
  requiredPermission?: { resource: ResourceType; action: PermissionAction }
): boolean => {
  return useSelector((state: RootState) =>
    requiredPermission ? selectHasPermission(state, requiredPermission.resource, requiredPermission.action) : true
  );
};

/**
 * Hook to get current user
 */
export const useUser = () => {
  return useSelector((state: RootState) => selectUser(state));
};

/**
 * Hook to get all user permissions
 */
export const useUserPermissions = () => {
  return useSelector((state: RootState) => selectUser(state)?.permissions);
};

/**
 * Hook for safe dispatch
 */
export const useAppDispatch = () => {
  return useDispatch<AppDispatch>();
};

/**
 * Hook for debounced callback
 */
export const useDebounce = <T extends (...args: any[]) => any>(
  callback: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  const timeoutRef = React.useRef<NodeJS.Timeout>();

  return React.useCallback(
    (...args: Parameters<T>) => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        callback(...args);
      }, delay);
    },
    [callback, delay]
  );
};

/**
 * Hook for async data fetching
 */
export const useFetchData = <T,>(
  fetchFn: () => Promise<T>,
  dependencies: any[] = []
) => {
  const [data, setData] = React.useState<T | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<Error | null>(null);

  const fetch = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchFn();
      setData(result);
    } catch (err) {
      setError(err instanceof Error ? err : new Error(String(err)));
    } finally {
      setLoading(false);
    }
  }, dependencies);

  React.useEffect(() => {
    fetch();
  }, [fetch]);

  return { data, loading, error, refetch: fetch };
};

/**
 * Hook to manage local storage
 */
export const useLocalStorage = <T,>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = React.useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const setValue = React.useCallback(
    (value: T | ((val: T) => T)) => {
      try {
        const valueToStore = value instanceof Function ? value(storedValue) : value;
        setStoredValue(valueToStore);
        window.localStorage.setItem(key, JSON.stringify(valueToStore));
      } catch (error) {
        console.error('localStorage error:', error);
      }
    },
    [key, storedValue]
  );

  return [storedValue, setValue] as const;
};

/**
 * Hook for previous value
 */
export const usePrevious = <T,>(value: T): T | undefined => {
  const ref = React.useRef<T>();

  React.useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
};

/**
 * Hook to handle visibility change
 */
export const useWindowFocus = (callback: (isFocused: boolean) => void) => {
  React.useEffect(() => {
    const handleFocus = () => callback(true);
    const handleBlur = () => callback(false);

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
    };
  }, [callback]);
};

/**
 * Hook for handling resize events
 */
export const useWindowSize = () => {
  const [windowSize, setWindowSize] = React.useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  React.useEffect(() => {
    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return windowSize;
};
