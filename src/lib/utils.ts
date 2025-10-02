import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  if (obj === null || typeof obj !== 'object') {
    console.error("[toSnakeCaseKeys] Input is not a valid object, returning empty object:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  for (const k in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      const originalKey = String(k); // Ensure key is always a string
      const originalValue = obj[k];

      console.log(`[toSnakeCaseKeys] Processing key: "${originalKey}", value:`, originalValue, `(Type: ${typeof originalValue})`);

      // Transform key to snake_case
      let snakeKey: string;
      try {
        const transformedKey = originalKey.replace(/([A-Z])/g, "_$1");
        if (typeof transformedKey !== 'string') {
          console.error(`[toSnakeCaseKeys] CRITICAL ERROR: transformedKey is not a string for key "${originalKey}"! Value:`, transformedKey);
          snakeKey = originalKey.toLowerCase(); // Fallback
        } else {
          snakeKey = transformedKey.toLowerCase();
        }
      } catch (keyError) {
        console.error(`[toSnakeCaseKeys] ERROR transforming key "${originalKey}":`, keyError);
        snakeKey = originalKey.toLowerCase(); // Fallback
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
        
        if (cleanedArray.length === 0) {
          processedValue = null; // If array becomes empty, set to null
          console.log(`[toSnakeCaseKeys] Converted empty array for key "${originalKey}" to null.`);
        } else {
          processedValue = cleanedArray;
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