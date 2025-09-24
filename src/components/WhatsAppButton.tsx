import React from "react";
import AppButton from "@/components/AppButton";
import { MessageSquare } from "lucide-react";

interface WhatsAppButtonProps {
  link: string;
  children: React.ReactNode;
  className?: string;
}

const WhatsAppButton: React.FC<WhatsAppButtonProps> = ({ link, children, className }) => {
  return (
    <a href={link} target="_blank" rel="noopener noreferrer" className={className}>
      <AppButton variant="light" className="flex items-center gap-2">
        <MessageSquare size={20} />
        {children}
      </AppButton>
    </a>
  );
};

export default WhatsAppButton;