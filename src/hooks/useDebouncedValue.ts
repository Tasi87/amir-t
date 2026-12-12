// Imports
import { useEffect, useState } from "react";
//----------------------------

// Hook to debounce a value over a specified delay
//note generický typ pre každé vyhľadávanie, viem to použit vždy keď je potreba vyhľadávať.
export function useDebouncedValue<T>(value: T, delay: 300): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
