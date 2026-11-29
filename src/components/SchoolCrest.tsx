import React, { useId } from 'react';

interface SchoolCrestProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

export const SchoolCrest: React.FC<SchoolCrestProps> = ({ customLogoUrl, size = 'md' }) => {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const shieldBgId = `shieldBg-${uid}`;
  const goldTrimId = `goldTrim-${uid}`;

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
        <defs>
          <linearGradient id={shieldBgId} x1="12" y1="6" x2="68" y2="82" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E40AF" />
            <stop offset="100%" stopColor="#0F2544" />
          </linearGradient>
          <linearGradient id={goldTrimId} x1="0" y1="0" x2="80" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        </defs>
        {/* Outer Gold Shield */}
        <path
          d="M40 4L72 15V43C72 62.5 57.5 76.8 40 84C22.5 76.8 8 62.5 8 43V15L40 4Z"
          fill={`url(#${goldTrimId})`}
          stroke="#B45309"
          strokeWidth="1"
        />
        {/* Inner Navy Shield */}
        <path
          d="M40 8.5L67.5 18V42.5C67.5 59.5 54.8 72.2 40 78.8C25.2 72.2 12.5 59.5 12.5 42.5V18L40 8.5Z"
          fill={`url(#${shieldBgId})`}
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
        <rect x="17" y="59" width="46" height="12" rx="4" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1.2" />
        <text
          x="40"
          y="67.5"
          textAnchor="middle"
          fill="#0F2544"
          fontSize="6.8"
          fontWeight="800"
          fontFamily="'Plus Jakarta Sans', system-ui, sans-serif"
          letterSpacing="0.3"
        >
          SMPN 5 JEMBER
        </text>
      </svg>
    </div>
  );
};
