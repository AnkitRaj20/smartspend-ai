import React from 'react';

interface FinoryxLogoProps extends React.SVGProps<SVGSVGElement> {
  className?: string;
  showSignal?: boolean;
}

export const FinoryxLogo: React.FC<FinoryxLogoProps> = ({
  className = 'w-7 h-7 text-black',
  showSignal = true,
  ...props
}) => {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Finoryx Logo"
      role="img"
      {...props}
    >
      {/* Vertical Spine with rounded caps */}
      <rect x="4" y="4" width="5.5" height="24" rx="2.75" fill="currentColor" />

      {/* Top Stable Bar */}
      <path
        d="M6.5 4H24.5C26.433 4 28 5.567 28 7.5C28 9.433 26.433 11 24.5 11H6.5V4Z"
        fill="currentColor"
      />

      {/* Middle Growth Trajectory Bar */}
      <path
        d="M6.5 13.5H19C20.933 13.5 22.5 15.067 22.5 17C22.5 18.933 20.933 20.5 19 20.5H6.5V13.5Z"
        fill="currentColor"
      />

      {/* Precision Emerald Growth Spark (Semantics: Financial Momentum & AI Signal) */}
      {showSignal && (
        <circle cx="26" cy="21.5" r="2.75" className="fill-emerald-500" />
      )}
    </svg>
  );
};

export default FinoryxLogo;
