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

export const PaymentMethodLogo: React.FC<{
  method?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ className = "", width = 80, height = 28 }) => {
  return <BkashBadge className={className} width={width} height={height} />;
};

export default BkashBadge;
