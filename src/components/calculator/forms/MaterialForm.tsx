import React, { useRef } from "react";
import { Material, MaterialPayload } from "@/types/materials";
import MaterialFormContent from "./MaterialFormContent";

interface MaterialFormProps {
  initialMaterial?: Material | null;
  onSubmit: (material: MaterialPayload) => void;
  onCancel: () => void;
  isNewMaterial: boolean;
  availableFunctions: string[];
  initialType?: Material['type'];
  userId: string | undefined; // Adicionado: userId para tipagem correta
}

const MaterialForm = React.forwardRef<HTMLFormElement, MaterialFormProps>(({
  initialMaterial,
  onSubmit,
  onCancel,
  isNewMaterial,
  availableFunctions,
  initialType = "materiaisBasicos",
  userId, // Destruturando userId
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
      userId={userId} // Passando userId para MaterialFormContent
    />
  );
});

MaterialForm.displayName = 'MaterialForm';

export default MaterialForm;