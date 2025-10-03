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
    console.error("[toSnakeCaseKeys] Input is not a valid object (null, non-object, or array), returning empty object:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  for (const kRaw in obj) {
    // Ensure kRaw is a string and a valid own property
    if (typeof kRaw !== 'string' || !Object.prototype.hasOwnProperty.call(obj, kRaw)) {
      console.warn(`[toSnakeCaseKeys] Skipping invalid or non-own key 'kRaw':`, kRaw, `(Type: ${typeof kRaw})`);
      continue;
    }

    const originalKey: string = kRaw;
    const originalValue = obj[originalKey];

    // Defensive check for originalKey before string operations
    if (typeof originalKey !== 'string' || originalKey === null || originalKey === undefined || originalKey.trim() === '') {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: originalKey is not a valid string! Type: ${typeof originalKey}, Value:`, originalKey);
      console.trace("Stack trace for non-string originalKey");
      continue; 
    }

    let snakeKey: string;
    try {
      const transformedKey = originalKey.replace(/([A-Z])/g, "_$1");
      
      // CRITICAL DEFENSE: Check if transformedKey is unexpectedly undefined before toLowerCase
      if (transformedKey === undefined) {
        console.error(`[toSnakeCaseKeys] CRITICAL ERROR: transformedKey is undefined after replace for key "${originalKey}"!`);
        console.trace("Stack trace for undefined transformedKey");
        snakeKey = originalKey.toLowerCase(); // Fallback to lowercasing originalKey
      } else {
        snakeKey = transformedKey.toLowerCase();
      }
      
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] ERROR transforming key "${originalKey}":`, keyError);
      console.trace("Stack trace for key transformation error");
      snakeKey = originalKey.toLowerCase(); // Fallback to original key, ensuring it's lowercased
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
  }
  return newObj;
};