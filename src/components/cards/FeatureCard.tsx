import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  className?: string;
}

const FeatureCard: React.FC<FeatureCardProps> = ({
  icon: Icon,
  title,
  description,
  className,
}) => {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl bg-white p-8 text-center shadow-md transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-lg",
        "before:absolute before:left-0 before:top-0 before:h-1 before:w-full before:-translate-x-full before:bg-primary before:transition-transform before:duration-500 before:ease-in-out hover:before:translate-x-0",
        className,
      )}
    >
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-3xl text-white shadow-lg">
        <Icon size={32} />
      </div>
      <h3 className="mb-4 text-xl font-semibold text-foreground">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

export default FeatureCard;