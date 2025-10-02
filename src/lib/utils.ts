import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  // Explicitly check for null, non-object, or array inputs
  if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) {
    console.error("[toSnakeCaseKeys] Input is not a valid object (null, non-object, or array), returning empty object:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  for (const k in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      console.log(`[toSnakeCaseKeys] DEBUG: Raw key 'k' from for...in:`, k, `(Type: ${typeof k})`); // NEW LOG HERE
      const originalKey = String(k);
      const originalValue = obj[k];

      console.log(`[toSnakeCaseKeys] Processing key: "${originalKey}", value:`, originalValue, `(Type: ${typeof originalValue})`);

      let snakeKey: string;
      try {
        const transformedKeyCandidate = originalKey.replace(/([A-Z])/g, "_$1");
        
        console.log(`[toSnakeCaseKeys] DEBUG: Before toLowerCase for key "${originalKey}", transformedKeyCandidate is:`, transformedKeyCandidate, `(Type: ${typeof transformedKeyCandidate})`);

        // Ensure transformedKey is a string before calling toLowerCase
        if (typeof transformedKeyCandidate === 'string' && transformedKeyCandidate !== null && transformedKeyCandidate !== undefined) {
          snakeKey = transformedKeyCandidate.toLowerCase();
        } else {
          console.error(`[toSnakeCaseKeys] Fallback: transformedKeyCandidate is invalid. Using originalKey as snakeKey for "${originalKey}". Value:`, transformedKeyCandidate);
          snakeKey = originalKey.toLowerCase(); // Fallback to original key, ensuring it's lowercased
        }
      } catch (keyError) {
        console.error(`[toSnakeCaseKeys] ERROR transforming key "${originalKey}":`, keyError);
        console.trace("Stack trace for key transformation error");
        snakeKey = originalKey.toLowerCase(); // Fallback to original key, ensuring it's lowercased
      }

      let processedValue = originalValue;

      // Convert undefined values to null for database compatibility
      if (processedValue === undefined) {
        processedValue = null;
        console.log(`[toSnakeCaseKeys] Converted undefined value for key "${originalKey}" to null.`);
      }
      // If value is an array, ensure all its elements are strings or null
      else if (Array.isArray(processedValue)) {
        const cleanedArray = processedValue.map(item => {
          if (item === null || item === undefined || item === '') {
            return null; // Convert null/undefined/empty string elements to null
          }
          if (typeof item !== 'string') {
            console.warn(`[toSnakeCaseKeys] Converting non-string array element to string for key "${originalKey}":`, item);
            return String(item); // Ensure all array elements are strings
          }
          return item;
        }).filter(item => item !== null); // Remove nulls after conversion
        
        // If array becomes empty, set to an empty array [] instead of null
        processedValue = cleanedArray.length === 0 ? [] : cleanedArray;
        if (cleanedArray.length === 0) {
          console.log(`[toSnakeCaseKeys] Converted empty array for key "${originalKey}" to empty array [].`);
        }
      }
      // Note: No recursive processing for nested objects is implemented here.

      newObj[snakeKey] = processedValue;
      console.log(`[toSnakeCaseKeys] Final entry for "${originalKey}": "${snakeKey}" ->`, processedValue);
    }
  }
  console.log("[toSnakeCaseKeys] Function returning object:", newObj);
  return newObj;
};