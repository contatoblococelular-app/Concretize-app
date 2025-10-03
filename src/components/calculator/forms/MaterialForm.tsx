import React, { useRef } from "react";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialFormContent from "./MaterialFormContent"; // Importar o novo componente

interface MaterialFormProps {
  initialMaterial?: Material | null;
  onSubmit: (material: MaterialPayload) => void;
  onCancel: () => void;
  isNewMaterial: boolean;
  availableFunctions: string[];
  initialType?: Material['type'];
}

const MaterialForm = React.forwardRef<HTMLFormElement, MaterialFormProps>(({
  initialMaterial,
  onSubmit,
  onCancel,
  isNewMaterial,
  availableFunctions,
  initialType = "materiaisBasicos",
}, ref) => {
  const formId = isNewMaterial ? "add-material-form" : `edit-material-form-${initialMaterial?.id}`;

  return (
    <MaterialFormContent
      initialMaterial={initialMaterial}
      onSubmit={onSubmit}
      onCancel={onCancel}
      isNewMaterial={isNewMaterial}
      availableFunctions={availableFunctions}
      initialType={initialType}
      formRef={ref}
      formId={formId}
    />
  );
});

MaterialForm.displayName = 'MaterialForm';

export default MaterialForm;