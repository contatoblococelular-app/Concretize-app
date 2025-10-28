import { useState, useEffect } from "react";
import { defaultFunctions as initialDefaultFunctions } from "@/data/defaultFunctions";

export const useFunctionData = () => {
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(initialDefaultFunctions);

  // No specific Supabase fetching for functions yet,
  // but this hook can be extended if functions become user-customizable in DB.

  return {
    availableFunctions,
    setAvailableFunctions,
  };
};