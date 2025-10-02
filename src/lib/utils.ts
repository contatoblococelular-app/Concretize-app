import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const isUUID = (uuid: string) => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(uuid);
};

export const toSnakeCaseKeys = <T extends Record<string, any>>(obj: T): Record<string, any> => {
  const newObj: Record<string, any> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      console.log(`[toSnakeCaseKeys] Processing key: "${key}", value:`, obj[key]);
      
      const stringKey = String(key); // Ensure it's a string
      const replacedKey = stringKey.replace(/([A-Z])/g, "_$1");
      console.log(`[toSnakeCaseKeys] Replaced key for "${stringKey}": "${replacedKey}" (Type: ${typeof replacedKey})`); // Added type log

      let snakeKey: string;
      if (typeof replacedKey === 'string') { // Defensive check
        snakeKey = replacedKey.toLowerCase();
      } else {
        console.error(`[toSnakeCaseKeys] ERROR: replacedKey is not a string! Value:`, replacedKey);
        // Fallback to original key lowercased if replacedKey is somehow not a string
        snakeKey = stringKey.toLowerCase(); 
      }
      
      let value = obj[key];

      // Convert undefined values to null for database compatibility
      if (value === undefined) {
        value = null;
      }
      // If value is an array, ensure all its elements are strings or null
      if (Array.isArray(value)) {
        value = value.map(item => {
          if (item === null || item === undefined || item === '') {
            return null; // Convert null/undefined/empty string elements to null
          }
          if (typeof item !== 'string') {
            console.warn(`toSnakeCaseKeys: Converting non-string array element to string: ${item}`);
            return String(item); // Ensure all array elements are strings
          }
          return item;
        }).filter(item => item !== null); // Remove nulls after conversion
        if (value.length === 0) {
          value = null; // If array becomes empty, set to null
        }
      }
      newObj[snakeKey] = value;
    }
  }
  return newObj;
};