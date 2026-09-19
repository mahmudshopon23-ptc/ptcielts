import React from "react";

interface BadgeProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

/**
 * High-definition vector SVG badge for bKash
 */
export const BkashBadge: React.FC<BadgeProps> = ({
  className = "",
  width = 88,
  height = 30
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 34"
      width={width}
      height={height}
      className={`inline-block select-none shrink-0 ${className}`}
      aria-label="bKash"
      role="img"
    >
      <rect width="100" height="34" rx="7" fill="#E2136E" />
      {/* bKash iconic bird origami motif */}
      <g fill="#FFFFFF">
        <path d="M 12 19 L 19 8 L 27 15 L 22 22 Z" opacity="0.95" />
        <path d="M 19 8 L 24 6 L 27 15 Z" opacity="0.8" />
        <path d="M 22 22 L 27 15 L 29 20 Z" opacity="0.85" />
      </g>
      <text
        x="62"
        y="22"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="16"
        fontWeight="800"
        letterSpacing="-0.3px"
        textAnchor="middle"
      >
        bKash
      </text>
    </svg>
  );
};

/**
 * High-definition vector SVG badge for Nagad
 */
export const NagadBadge: React.FC<BadgeProps> = ({
  className = "",
  width = 88,
  height = 30
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 34"
      width={width}
      height={height}
      className={`inline-block select-none shrink-0 ${className}`}
      aria-label="Nagad"
      role="img"
    >
      <defs>
        <linearGradient id="nagadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F57C20" />
          <stop offset="100%" stopColor="#E6332A" />
        </linearGradient>
      </defs>
      <rect width="100" height="34" rx="7" fill="url(#nagadGrad)" />
      {/* Nagad flame mark */}
      <path
        d="M 17 24 C 15 22 14 19 16 16 C 17.5 13.5 21 11 21 8 C 22 11 24 13.5 24 16 C 24 19.5 21 24 17 24 Z"
        fill="#FFFFFF"
        opacity="0.95"
      />
      <circle cx="21" cy="18" r="2.2" fill="#F57C20" />
      <text
        x="62"
        y="22"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="16"
        fontWeight="800"
        letterSpacing="-0.2px"
        textAnchor="middle"
      >
        Nagad
      </text>
    </svg>
  );
};

/**
 * High-definition vector SVG badge for DBBL Rocket
 */
export const RocketBadge: React.FC<BadgeProps> = ({
  className = "",
  width = 88,
  height = 30
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 34"
      width={width}
      height={height}
      className={`inline-block select-none shrink-0 ${className}`}
      aria-label="Rocket"
      role="img"
    >
      <rect width="100" height="34" rx="7" fill="#8C2E8C" />
      {/* Rocket icon */}
      <g fill="#FFFFFF" opacity="0.95">
        <path d="M 19 8 C 22 10 24 13 24 17 L 18 19 L 15 15 C 15 11 17 9 19 8 Z" />
        <path d="M 15 15 L 12 18 L 14 20 L 17 19 Z" />
        <circle cx="19" cy="14" r="1.5" fill="#8C2E8C" />
        <path d="M 13 22 C 14 21 16 22 16 24 C 14 24 13 23 13 22 Z" fill="#F59E0B" />
      </g>
      <text
        x="63"
        y="22"
        fill="#FFFFFF"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="16"
        fontWeight="800"
        letterSpacing="-0.2px"
        textAnchor="middle"
      >
        Rocket
      </text>
    </svg>
  );
};

/**
 * High-definition vector SVG badge for Credit/Debit Card
 */
export const CardBadge: React.FC<BadgeProps> = ({
  className = "",
  width = 88,
  height = 30
}) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 34"
      width={width}
      height={height}
      className={`inline-block select-none shrink-0 ${className}`}
      aria-label="Visa Mastercard"
      role="img"
    >
      <defs>
        <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#0F172A" />
        </linearGradient>
      </defs>
      <rect width="100" height="34" rx="7" fill="url(#cardGrad)" stroke="#334155" strokeWidth="1" />
      {/* Mastercard twin circles */}
      <circle cx="18" cy="17" r="6" fill="#EB001B" opacity="0.9" />
      <circle cx="24" cy="17" r="6" fill="#F79E1B" opacity="0.85" />
      <text
        x="63"
        y="22"
        fill="#F8FAFC"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontSize="14"
        fontWeight="800"
        letterSpacing="0.5px"
        textAnchor="middle"
      >
        CARD
      </text>
    </svg>
  );
};

/**
 * Unified Payment Method Logo Component
 */
export const PaymentMethodLogo: React.FC<{
  method: "bkash" | "nagad" | "rocket" | "card" | string;
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ method, className = "", width = 80, height = 28 }) => {
  switch (method) {
    case "bkash":
      return <BkashBadge className={className} width={width} height={height} />;
    case "nagad":
      return <NagadBadge className={className} width={width} height={height} />;
    case "rocket":
      return <RocketBadge className={className} width={width} height={height} />;
    case "card":
    default:
      return <CardBadge className={className} width={width} height={height} />;
  }
};

export default BkashBadge;
