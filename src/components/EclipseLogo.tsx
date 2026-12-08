import React from 'react';

interface EclipseLogoProps {
  size?: number;
  className?: string;
}

export const EclipseLogo: React.FC<EclipseLogoProps> = ({ size = 28, className }) => {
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
      <defs>
        <linearGradient id="eclipse-corona-inline" x1="10" y1="54" x2="54" y2="10" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7C5CFF" />
          <stop offset="55%" stopColor="#4A8BFF" />
          <stop offset="100%" stopColor="#00E5FF" />
        </linearGradient>
        <linearGradient id="eclipse-crescent-inline" x1="18" y1="14" x2="50" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#00E5FF" />
          <stop offset="100%" stopColor="#7C5CFF" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#0B0D12" />
      <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="#272E44" strokeWidth="2" />
      <circle cx="32" cy="32" r="21" stroke="url(#eclipse-corona-inline)" strokeWidth="2.5" strokeOpacity="0.5" />
      <circle cx="32" cy="32" r="16.5" fill="url(#eclipse-crescent-inline)" />
      <circle cx="28.2" cy="34.6" r="14.2" fill="#0B0D12" />
      <circle cx="43.5" cy="20.5" r="2.2" fill="#00E5FF" />
    </svg>
  );
};
