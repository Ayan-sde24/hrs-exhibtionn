import React from "react";
import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export const NotFoundPage: React.FC = () => {
  useDocumentTitle("Page Not Found | Holy Rock School");
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-ivory px-4 text-center">
      <p className="kicker text-terracotta">Error 404</p>
      <h1 className="mt-3 font-serif text-5xl font-normal text-slatebrand">
        Page not found
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-charcoal/70">
        The requested school page, section or project address could not be located.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-6">
        <Link
          to="/"
          className="bg-slatebrand px-6 py-3 font-ui text-sm font-medium text-ivory-50 hover:bg-terracotta transition-colors"
        >
          Return Home
        </Link>
        <Link
          to="/exhibition"
          className="border-b border-slatebrand pb-1 font-ui text-sm font-medium text-slatebrand hover:text-terracotta self-center"
        >
          Exhibition Catalogue
        </Link>
      </div>
    </div>
  );
};
