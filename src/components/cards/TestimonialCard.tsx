import React from "react";
import { cn } from "@/lib/utils";

interface TestimonialCardProps {
  text: string;
  authorName: string;
  authorTitle: string;
  authorInitials: string;
  className?: string;
}

const TestimonialCard: React.FC<TestimonialCardProps> = ({
  text,
  authorName,
  authorTitle,
  authorInitials,
  className,
}) => {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-white p-8 shadow-md transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-lg",
        className,
      )}
    >
      <p className="relative mb-6 text-lg italic leading-relaxed text-muted-foreground before:absolute before:-left-2 before:-top-5 before:text-6xl before:font-bold before:text-primary/20 before:content-['“']">
        {text}
      </p>
      <div className="flex items-center">
        <div className="mr-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-dark text-xl font-bold text-white">
          {authorInitials}
        </div>
        <div>
          <h4 className="mb-1 text-lg font-semibold text-foreground">
            {authorName}
          </h4>
          <p className="text-sm text-muted-foreground">{authorTitle}</p>
        </div>
      </div>
    </div>
  );
};

export default TestimonialCard;