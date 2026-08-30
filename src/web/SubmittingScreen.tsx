"use client";

import React from "react";

export interface SubmittingScreenProps {
  title: string;
  description: string;
}

export default function SubmittingScreen({ title, description }: SubmittingScreenProps) {
  return (
    <div className="flex flex-col items-center text-center space-y-6">
      <div className="relative h-16 w-16 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="h-6 w-6 text-primary animate-pulse"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
      </div>

      <h3 className="font-serif text-2xl font-medium text-theme-primary tracking-wide">
        {title}
      </h3>
      <p className="font-sans text-sm text-theme-primary/55 max-w-xs">
        {description}
      </p>
    </div>
  );
}
