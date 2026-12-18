// Waits a short delay after typing stops before updating a value (used for search inputs).
import { useEffect, useState } from 'react';

/** Delay updating the returned value until `delayMs` has passed since the last change. */
export function useDebouncedValue(value, delayMs = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
