import React from 'react';

interface SchoolCrestProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({ customLogoUrl, size = 'md' }) => {
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-11 h-11';

  if (customLogoUrl) {
    return (
      <div
        className={`${dims} rounded-xl overflow-hidden bg-white border-2 border-amber-300 shadow-md flex items-center justify-center shrink-0`}
      >
        <img
          src={customLogoUrl}
          alt="SMPN 5 Jember Logo"
          className="w-full h-full object-contain p-0.5"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} shrink-0 drop-shadow-[0_3px_6px_rgba(15,37,68,0.22)]`}
      title="SMPN 5 Jember"
    >
      <svg viewBox="0 0 80 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
        {/* Outer Gold Shield (solid deterministic fill, no defs/id dependencies) */}
        <path
          d="M40 4L72 15V43C72 62.5 57.5 76.8 40 84C22.5 76.8 8 62.5 8 43V15L40 4Z"
          fill="#F59E0B"
          stroke="#B45309"
          strokeWidth="1.5"
        />
        {/* Inner Navy Shield */}
        <path
          d="M40 8.5L67.5 18V42.5C67.5 59.5 54.8 72.2 40 78.8C25.2 72.2 12.5 59.5 12.5 42.5V18L40 8.5Z"
          fill="#0F294D"
        />
        {/* Upper Highlight Accent */}
        <path
          d="M40 10.5L65 19V34H15V19L40 10.5Z"
          fill="#1D4ED8"
          opacity="0.45"
        />
        {/* Star at Top */}
        <path
          d="M40 15L42.4 21.3L49 21.7L43.8 25.8L45.6 32.3L40 28.6L34.4 32.3L36.2 25.8L31 21.7L37.6 21.3L40 15Z"
          fill="#FBBF24"
        />
        {/* Open Book */}
        <path
          d="M23 39C28.5 36.5 35 37.5 40 41C45 37.5 51.5 36.5 57 39V54.5C51.5 52.5 45 53.5 40 56.5C35 53.5 28.5 52.5 23 54.5V39Z"
          fill="#FFFFFF"
        />
        <path d="M40 41V56.5" stroke="#1E40AF" strokeWidth="2" strokeLinecap="round" />
        {/* Ribbon Label */}
        <rect x="16" y="59" width="48" height="12.5" rx="4" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="1.2" />
        <text
          x="40"
          y="67.5"
          textAnchor="middle"
          fill="#0F2544"
          fontSize="6.6"
          fontWeight="800"
          fontFamily="Arial, Helvetica, sans-serif"
          letterSpacing="0.2"
        >
          SMPN 5 JEMBER
        </text>
      </svg>
    </div>
  );
};
