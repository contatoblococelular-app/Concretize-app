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
    if (typeof kRaw === 'string' && Object.prototype.hasOwnProperty.call(obj, kRaw)) {
      const originalKey: string = kRaw;

      // CRITICAL DEBUG: Explicitamente verificar o tipo de originalKey imediatamente antes de usar métodos de string
      if (typeof originalKey !== 'string') {
        console.error(`[toSnakeCaseKeys] CRITICAL ERROR: originalKey is not a string! Type: ${typeof originalKey}, Value:`, originalKey);
        console.trace("Stack trace for non-string originalKey");
        // Se a chave não for uma string, não podemos processá-la, então pulamos esta propriedade.
        continue; 
      }

      const originalValue = obj[originalKey];

      // Transformar a chave para snake_case
      const snakeKey = originalKey.replace(/([A-Z])/g, "_$1").toLowerCase();
      
      let processedValue = originalValue;

      // Processar recursivamente objetos aninhados
      if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
        processedValue = toSnakeCaseKeys(processedValue);
      } else if (Array.isArray(processedValue)) {
        // Processar arrays, garantindo que os elementos não sejam nulos/indefinidos/string vazia
        processedValue = processedValue.map(item => {
          if (item === null || item === undefined || item === '') {
            return null;
          }
          if (typeof item === 'object' && item !== null) { // Processar recursivamente objetos dentro de arrays
            return toSnakeCaseKeys(item);
          }
          return String(item); // Garantir que todos os elementos do array sejam strings ou objetos processados
        }).filter(item => item !== null);
      } else if (processedValue === undefined) {
        processedValue = null; // Converter undefined para null para o banco de dados
      }

      newObj[snakeKey] = processedValue;
    }
  }
  return newObj;
};