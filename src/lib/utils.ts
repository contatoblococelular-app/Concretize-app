import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    console.error("[toSnakeCaseKeys] CRITICAL ERROR: Input is not a valid object. Received:", obj);
    return {};
  }

  const newObj: Record<string, any> = {};
  
  Object.keys(obj).forEach(originalKey => {
    // Final check: ensure originalKey is a non-empty string.
    if (typeof originalKey !== 'string' || originalKey.trim() === '') {
      console.warn(`[toSnakeCaseKeys] DEBUG: Skipping invalid or empty key:`, originalKey);
      return; // Skips this iteration of forEach
    }

    const originalValue = obj[originalKey];
    let snakeKey: string;

    try {
      // This is the only place where toLowerCase is called on a key.
      // We've already confirmed originalKey is a string.
      snakeKey = originalKey.replace(/([A-Z])/g, "_$1").toLowerCase();
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exception transforming key "${originalKey}":`, keyError);
      snakeKey = originalKey.toLowerCase(); // Fallback
    }

    let processedValue = originalValue;

    if (processedValue === undefined) {
      processedValue = null;
    } else if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
      processedValue = toSnakeCaseKeys(processedValue);
    } else if (Array.isArray(processedValue)) {
      processedValue = processedValue
        .map(item => {
          if (item === null || item === undefined) return null;
          if (typeof item === 'object') return toSnakeCaseKeys(item);
          return item;
        })
        .filter(item => item !== null);
    }

    newObj[snakeKey] = processedValue;
  });

  return newObj;
};