import React, { useState } from "react";

interface SoftwareLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export default function SoftwareLogo({ className, size }: SoftwareLogoProps) {
  const [hasError, setHasError] = useState(false);

  let defaultClass = "h-6 w-6";
  if (size === "sm") defaultClass = "h-5 w-5";
  if (size === "md") defaultClass = "h-8 w-8";
  if (size === "lg") defaultClass = "h-10 w-10";

  const appliedClass = className || defaultClass;

  // Safely filter out color/fill classes meant for SVGs, preventing dangling 'dark:' or 'group-hover:' prefixes
  const cleanClassName = appliedClass
    .split(" ")
    .filter((c) => {
      const isColorClass = c.startsWith("text-") || c.includes(":text-");
      const isGroupHoverColor = c.startsWith("group-hover:text-") || c.includes(":group-hover:text-");
      return !isColorClass && !isGroupHoverColor;
    })
    .join(" ");

  if (hasError) {
    return (
      <div 
        className={`${cleanClassName} flex items-center justify-center bg-gradient-to-br from-blue-700 to-indigo-900 text-white font-serif font-black select-none`}
        style={{ letterSpacing: "-0.05em" }}
      >
        PTC
      </div>
    );
  }

  return (
    <img
      src="https://khglrnxrjregrqjlcwib.supabase.co/storage/v1/object/public/PTC%20IELTS/WEB%20LOGO.jpg"
      className={`${cleanClassName} object-cover`}
      alt="PTC IELTS Logo"
      onError={() => {
        console.warn("Logo failed to load, displaying dynamic text fallback.");
        setHasError(true);
      }}
      referrerPolicy="no-referrer"
    />
  );
}

