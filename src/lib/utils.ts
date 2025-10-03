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
    console.error("[toSnakeCaseKeys] CRITICAL ERROR: Input is not a valid object (null, non-object, or array). Received:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  
  // Use Object.keys to get only enumerable string-keyed properties
  Object.keys(obj).forEach(key => {
    console.log(`[toSnakeCaseKeys] DEBUG: Processing key: "${key}" (Type: ${typeof key}) for object:`, obj);

    // Defensive check: ensure key is a string and not empty after trimming
    if (typeof key !== 'string' || key.trim() === '') {
      console.warn(`[toSnakeCaseKeys] WARNING: Skipping invalid or empty key:`, key, `(Type: ${typeof key})`);
      return; // Skip this key
    }

    const originalValue = obj[key];
    let snakeKey: string;

    try {
      // This is the primary place where toLowerCase is called on a key.
      // If 'key' is a string, 'replace' returns a string, and 'toLowerCase' on a string is safe.
      snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exception transforming key "${key}":`, keyError);
      // Fallback: ensure it's a string before toLowerCase, though Object.keys should guarantee this.
      snakeKey = String(key).toLowerCase(); 
    }

    let processedValue = originalValue;

    if (processedValue === undefined) {
      processedValue = null; // Convert undefined to null for database compatibility
    } else if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
      // Recursively process nested objects
      processedValue = toSnakeCaseKeys(processedValue);
    } else if (Array.isArray(processedValue)) {
      // Process arrays: filter out null/undefined/empty strings, and recursively process nested objects
      processedValue = processedValue.map(item => {
        if (item === null || item === undefined || (typeof item === 'string' && item.trim() === '')) {
          return null; // Filter out null, undefined, and empty strings
        }
        if (typeof item === 'object' && item !== null) {
          return toSnakeCaseKeys(item); // Recursively process objects within arrays
        }
        return String(item).trim(); // Ensure all elements are trimmed strings
      }).filter(item => item !== null); // Remove nulls after mapping
    }

    newObj[snakeKey] = processedValue;
  });

  return newObj;
};