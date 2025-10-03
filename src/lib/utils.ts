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
  
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) {
      continue; // Ignorar propriedades herdadas
    }

    console.log(`[toSnakeCaseKeys] DEBUG: Processando chave: "${key}", Tipo: ${typeof key}`); // Log para cada chave

    if (typeof key !== 'string') {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Encontrada chave não-string. Ignorando. Chave:`, key, `Tipo: ${typeof key}`);
      continue;
    }

    const originalValue = obj[key];
    let snakeKey: string;

    try {
      // Garante que a chave é uma string antes de qualquer operação
      const stringKey = String(key);
      // Combina as operações de replace e toLowerCase para maior robustez
      snakeKey = stringKey.replace(/([A-Z])/g, "_$1").toLowerCase();
    } catch (keyError) {
      console.error(`[toSnakeCaseKeys] CRITICAL ERROR: Exceção ao transformar a chave "${key}":`, keyError);
      // Fallback seguro para garantir que snakeKey seja sempre uma string
      snakeKey = String(key).toLowerCase();
    }

    let processedValue = originalValue;

    if (processedValue === undefined) {
      processedValue = null; // Converte undefined para null para consistência do banco de dados
    } else if (processedValue !== null && typeof processedValue === 'object' && !Array.isArray(processedValue)) {
      // Chamada recursiva: garante que processedValue não é null/undefined antes de passar
      processedValue = toSnakeCaseKeys(processedValue);
    } else if (Array.isArray(processedValue)) {
      processedValue = processedValue.map(item => {
        if (item === null || item === undefined || (typeof item === 'string' && item.trim() === '')) {
          return null; // Filtra null, undefined ou strings vazias de arrays
        }
        if (typeof item === 'object' && item !== null) {
          return toSnakeCaseKeys(item);
        }
        return String(item).trim(); 
      }).filter(item => item !== null);
    }

    newObj[snakeKey] = processedValue;
  }

  return newObj;
};