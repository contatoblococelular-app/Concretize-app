import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  if (obj === null || obj === undefined || typeof obj !== 'object' || Array.isArray(obj)) {
    console.error("[toSnakeCaseKeys] CRITICAL ERROR: Input is not a valid object (null, undefined, non-object, or array). Returning empty object. Received:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  
  Object.keys(obj).forEach(key => {
    if (typeof key !== 'string') {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Encountered non-string key in Object.keys(). Skipping. Key:`, key, `Type: ${typeof key}`);
      return;
    }

    const trimmedKey = key.trim();
    if (trimmedKey === '') {
      console.warn("[toSnakeCaseKeys] WARNING: Skipping empty key after trim.");
      return;
    }

    const originalValue = obj[key];
    let snakeKey: string;

    try {
      const stringKey = String(key);
      snakeKey = stringKey.replace(/([A-Z])/g, "_$1").toLowerCase();
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exception transforming key "${trimmedKey}":`, keyError);
      snakeKey = trimmedKey.toLowerCase();
    }

    let processedValue: any = originalValue;

    if (processedValue === undefined) {
      processedValue = null;
    } else if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
      processedValue = toSnakeCaseKeys(processedValue); // Recurse for nested objects
    } else if (Array.isArray(processedValue)) {
      // For arrays, only recurse if the item itself is an object.
      // Otherwise, keep the item as is (for primitives like strings, numbers).
      processedValue = processedValue.map(item => {
        if (item !== null && typeof item === 'object' && !Array.isArray(item)) {
          return toSnakeCaseKeys(item);
        }
        return item; // Return item as is (e.g., for strings in functionDescriptions)
      }).filter(item => item !== null); // Filter out any nulls that might exist
    }

    newObj[snakeKey] = processedValue;
  });

  return newObj;
};