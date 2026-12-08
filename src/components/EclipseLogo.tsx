import React from 'react';

interface EclipseLogoProps {
  size?: number;
  className?: string;
}

export const EclipseLogo: React.FC<EclipseLogoProps> = ({ size = 24, className }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label="EclipseRP Logo"
      style={{ flexShrink: 0, display: 'block' }}
    >
      <rect width="64" height="64" rx="14" fill="#111114" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="12.5" stroke="#2E2E36" strokeWidth="2" />
      <circle cx="32" cy="32" r="20" stroke="#27272F" strokeWidth="2" />
      <circle cx="32" cy="32" r="15.5" fill="#FAFAFA" />
      <circle cx="28" cy="34.5" r="13.5" fill="#111114" />
      <circle cx="43.5" cy="20.5" r="2.2" fill="#A78BFA" />
    </svg>
  );
};
