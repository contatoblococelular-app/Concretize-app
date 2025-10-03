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
    console.error("[toSnakeCaseKeys] CRITICAL ERROR: Input is not a valid object (null, non-object, or array), returning empty object:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  for (const kRaw in obj) {
    console.log(`[toSnakeCaseKeys] DEBUG: Raw key in loop: "${kRaw}" (Type: ${typeof kRaw})`); // Log the raw key
    
    // Ensure kRaw is a string and a valid own property
    if (typeof kRaw !== 'string' || !Object.prototype.hasOwnProperty.call(obj, kRaw)) {
      console.warn(`[toSnakeCaseKeys] DEBUG: Skipping invalid or non-own key 'kRaw':`, kRaw, `(Type: ${typeof kRaw})`);
      continue;
    }

    const originalKey: string = String(kRaw).trim(); // Ensure key is a trimmed string
    
    // If the key is empty after trimming, skip it
    if (originalKey === '') {
      console.warn("[toSnakeCaseKeys] DEBUG: Skipping empty key after trim.");
      continue;
    }

    const originalValue = obj[kRaw]; // Access value using the original kRaw

    let snakeKey: string;
    try {
      const transformedKey = originalKey.replace(/([A-Z])/g, "_$1");
      
      // CRITICAL DEFENSE: Check if transformedKey is unexpectedly undefined or null before toLowerCase
      if (transformedKey === undefined || transformedKey === null) {
        console.error(`[toSnakeCaseKeys] CRITICAL ERROR: transformedKey is undefined or null after replace for key "${originalKey}"!`);
        console.trace("Stack trace for undefined/null transformedKey");
        
        // Assert that originalKey is indeed a string before calling toLowerCase
        console.assert(typeof originalKey === 'string', `[toSnakeCaseKeys] ASSERTION FAILED: originalKey is not a string before fallback toLowerCase! Type: ${typeof originalKey}, Value:`, originalKey);
        snakeKey = originalKey.toLowerCase(); // Fallback to lowercasing originalKey
      } else {
        // Assert that transformedKey is indeed a string before calling toLowerCase
        console.assert(typeof transformedKey === 'string', `[toSnakeCaseKeys] ASSERTION FAILED: transformedKey is not a string before toLowerCase! Type: ${typeof transformedKey}, Value:`, transformedKey);
        snakeKey = transformedKey.toLowerCase();
      }
      
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exception transforming key "${originalKey}":`, keyError);
      console.trace("Stack trace for key transformation error");
      
      // Assert that originalKey is indeed a string before calling toLowerCase
      console.assert(typeof originalKey === 'string', `[toSnakeCaseKeys] ASSERTION FAILED: originalKey is not a string before exception fallback toLowerCase! Type: ${typeof originalKey}, Value:`, originalKey);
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