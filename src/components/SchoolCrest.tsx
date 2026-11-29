import React, { useState } from 'react';

interface SchoolCrestProps {
  customLogoUrl?: string | null;
  size?: 'sm' | 'md' | 'lg';
}

const OFFICIAL_SCHOOL_LOGO = '/assets/aistudio/LOGO_SMPN_5_JEMBER_692d8450.jpg';

export const SchoolCrest: React.FC<SchoolCrestProps> = ({ customLogoUrl, size = 'md' }) => {
  const [imgError, setImgError] = useState(false);

  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-11 h-11';

  const logoSrc = customLogoUrl || OFFICIAL_SCHOOL_LOGO;

  if (!imgError) {
    return (
      <div
        className={`${dims} rounded-xl overflow-hidden bg-white border-2 border-amber-300 shadow-md flex items-center justify-center shrink-0`}
        title="SMPN 5 Jember"
      >
        <img
          src={logoSrc}
          alt="Logo SMPN 5 Jember"
          className="w-full h-full object-contain p-0.5"
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-xl bg-blue-900 border-2 border-amber-300 shadow-md flex items-center justify-center shrink-0 text-[9px] font-extrabold text-white text-center leading-tight p-1`}
      title="SMPN 5 Jember"
    >
      SMPN 5 JEMBER
    </div>
  );
};
