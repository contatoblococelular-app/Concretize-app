import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  // console.log("[toSnakeCaseKeys] START: Processing object:", JSON.stringify(obj, null, 2));

  if (obj === null || obj === undefined || typeof obj !== 'object' || Array.isArray(obj)) {
    console.error("[toSnakeCaseKeys] CRITICAL ERROR: Input is not a valid object (null, undefined, non-object, or array). Returning empty object. Received:", obj);
    return {}; 
  }

  const newObj: Record<string, any> = {};
  
  Object.keys(obj).forEach(key => {
    // console.log(`[toSnakeCaseKeys] DEBUG: Iterating key: "${key}" (Type: ${typeof key})`);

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
      const transformedKey = trimmedKey.replace(/([A-Z])/g, "_$1");
      if (typeof transformedKey !== 'string') {
        console.error(`[toSnakeCaseKeys] CRITICAL ERROR: transformedKey is not a string after replace for key "${trimmedKey}"! Type: ${typeof transformedKey}, Value:`, transformedKey);
        snakeKey = trimmedKey.toLowerCase();
      } else {
        snakeKey = transformedKey.toLowerCase();
      }
      // console.log(`[toSnakeCaseKeys] DEBUG: Key transformed from "${trimmedKey}" to "${snakeKey}"`);
      
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exception transforming key "${trimmedKey}":`, keyError);
      snakeKey = trimmedKey.toLowerCase();
    }

    let processedValue = originalValue;
    // console.log(`[toSnakeCaseKeys] DEBUG: Processing value for key "${snakeKey}":`, processedValue);

    if (processedValue === undefined) {
      processedValue = null; // Convert undefined to null for database consistency
    } else if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
      // Recursive call: ensure processedValue is not null/undefined before passing
      processedValue = toSnakeCaseKeys(processedValue);
    } else if (Array.isArray(processedValue)) {
      processedValue = processedValue.map(item => {
        if (item === null || item === undefined || (typeof item === 'string' && item.trim() === '')) {
          return null; // Filter out null, undefined, or empty strings from arrays
        }
        if (typeof item === 'object' && item !== null) {
          return toSnakeCaseKeys(item);
        }
        return String(item).trim(); 
      }).filter(item => item !== null);
    }

    newObj[snakeKey] = processedValue;
  });

  // console.log("[toSnakeCaseKeys] END: Transformed object:", JSON.stringify(newObj, null, 2));
  return newObj;
};