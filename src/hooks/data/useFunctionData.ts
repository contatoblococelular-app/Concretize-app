import { useState, useMemo } from "react";
import { functionIconMap } from "@/utils/functionIcons";

export const useFunctionData = () => {
  const defaultFunctions = useMemo(() => Object.keys(functionIconMap), []);
  const [availableFunctions, setAvailableFunctions] = useState<string[]>(defaultFunctions);

  return {
    availableFunctions,
    setAvailableFunctions,
  };
};