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
  for (const k in obj) {
    // Add a very explicit check for k being a valid string key
    if (typeof k !== 'string' || k === null || k === undefined || k.trim() === '') {
      console.warn(`[toSnakeCaseKeys] Skipping invalid key 'k':`, k, `(Type: ${typeof k})`);
      continue; // Skip this iteration if k is not a valid string
    }

    if (Object.prototype.hasOwnProperty.call(obj, k)) {
      const originalKey = String(k); // Ensure key is always a string

      console.log(`[toSnakeCaseKeys] Processing key: "${originalKey}", value:`, obj[k], `(Type: ${typeof obj[k]})`);

      let snakeKey: string;
      try {
        const transformedKeyCandidate = originalKey.replace(/([A-Z])/g, "_$1");
        
        // Explicitly convert to string before calling toLowerCase to prevent 'undefined.toLowerCase()'
        snakeKey = String(transformedKeyCandidate).toLowerCase();
        
      } catch (keyError) {
        console.error(`[toSnakeCaseKeys] ERROR transforming key "${originalKey}":`, keyError);
        console.trace("Stack trace for key transformation error");
        snakeKey = originalKey.toLowerCase(); // Fallback to original key, ensuring it's lowercased
      }

      let processedValue = obj[k];

      if (processedValue === undefined) {
        processedValue = null;
      } else if (Array.isArray(processedValue)) {
        const cleanedArray = processedValue.map(item => {
          if (item === null || item === undefined || item === '') {
            return null;
          }
          if (typeof item !== 'string') {
            console.warn(`[toSnakeCaseKeys] Converting non-string array element to string for key "${originalKey}":`, item);
            return String(item);
          }
          return item;
        }).filter(item => item !== null);
        
        processedValue = cleanedArray.length === 0 ? [] : cleanedArray;
      }

      newObj[snakeKey] = processedValue;
      console.log(`[toSnakeCaseKeys] Final entry for "${originalKey}": "${snakeKey}" ->`, processedValue);
    }
  }
  console.log("[toSnakeCaseKeys] Function returning object:", newObj);
  return newObj;
};