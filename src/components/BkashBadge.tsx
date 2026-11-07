import React from "react";

interface BadgeProps {
  className?: string;
  width?: number | string;
  height?: number | string;
}

/**
 * Official badge for bKash using the authentic 100% accurate brand asset
 */
export const BkashBadge: React.FC<BadgeProps> = ({
  className = "",
  width,
  height = 22
}) => {
  return (
    <span className={`inline-flex items-center justify-center bg-white rounded-md px-1.5 py-0.5 border border-stone-200/90 shadow-2xs shrink-0 select-none ${className}`}>
      <img
        src="/assets/aistudio/Bkash-Logo_2816c237.png"
        alt="bKash"
        style={{ height: height, width: width || "auto" }}
        className="object-contain block max-w-full"
      />
    </span>
  );
};

export const PaymentMethodLogo: React.FC<{
  method?: string;
  className?: string;
  width?: number | string;
  height?: number | string;
}> = ({ className = "", width, height = 24 }) => {
  return <BkashBadge className={className} width={width} height={height} />;
};

export default BkashBadge;
