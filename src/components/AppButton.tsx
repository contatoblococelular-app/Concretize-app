import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import React from "react";

interface AppButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "outline" | "light"; // Adicionada a nova variante 'light'
  children: React.ReactNode;
}

const AppButton = React.forwardRef<HTMLButtonElement, AppButtonProps>(
  ({ className, variant = "primary", children, ...props }, ref) => {
    const baseClasses =
      "inline-block px-8 py-3 rounded-full text-decoration-none font-semibold transition-all duration-300 ease-in-out border-none cursor-pointer text-base shadow-md";

    const primaryClasses =
      "bg-primary text-white shadow-primary/30 hover:bg-primary-dark hover:translate-y-[-3px] hover:shadow-primary/40";
    const outlineClasses =
      "bg-transparent border-2 border-white text-white shadow-white/20 hover:bg-white hover:text-primary";
    const lightClasses = // Nova variante 'light'
      "bg-white text-foreground shadow-white/30 hover:bg-gray-100 hover:translate-y-[-3px] hover:shadow-gray-300/40";

    return (
      <Button
        ref={ref}
        className={cn(
          baseClasses,
          variant === "primary"
            ? primaryClasses
            : variant === "outline"
              ? outlineClasses
              : lightClasses, // Usando a nova variante 'light'
          className,
        )}
        {...props}
      >
        {children}
      </Button>
    );
  },
);
AppButton.displayName = "AppButton";

export default AppButton;