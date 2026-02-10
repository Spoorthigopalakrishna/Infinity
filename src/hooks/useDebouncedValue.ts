import { useEffect, useState } from 'react';

// Minimal safe implementation (identity behavior) in case other files import this hook
export default function useDebouncedValue<T>(value: T, _delay = 300) {
  const [val, setVal] = useState<T>(value);
  useEffect(() => setVal(value), [value]);
  return val;
}