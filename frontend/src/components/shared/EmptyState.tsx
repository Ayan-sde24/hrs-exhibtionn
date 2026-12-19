import React from "react";
import { FolderOpen } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => (
  <div className="border border-dashed border-ivory-300 bg-white px-6 py-12 text-center">
    <h3 className="font-serif text-xl font-normal text-slatebrand">{title}</h3>
    {description && <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-charcoal/70">{description}</p>}
    {action && <div className="mt-6">{action}</div>}
  </div>
);
