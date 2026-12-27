import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  iconOnly?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = false,
  iconOnly = false,
}) => {
  const iconSizes = {
    sm: 'h-8 w-8',
    md: 'h-9 w-9',
    lg: 'h-12 w-12',
  };

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      {/* Official AGGA Emblem: Cloud + Digital Asset Folder + AI Circuit Node */}
      <svg
        viewBox="0 0 64 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSizes[size]} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="aggaCloudGrad" x1="4" y1="36" x2="60" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="52%" stopColor="#0891b2" />
            <stop offset="100%" stopColor="#0d9488" />
          </linearGradient>
          <linearGradient id="aggaFolderGrad" x1="18" y1="18" x2="42" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#06b6d4" />
          </linearGradient>
        </defs>
        {/* Cloud silhouette */}
        <path
          d="M16.5 39H12.5C7.8 39 4 35.2 4 30.5C4 26.2 7.2 22.6 11.4 22.1C13.2 14.1 20.3 8 28.9 8C37.2 8 44.1 13.7 46.1 21.4C46.9 21.1 47.8 21 48.8 21C54.9 21 59.8 25.9 59.8 32C59.8 35.9 56.6 39 52.8 39H47.5"
          stroke="url(#aggaCloudGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Digital asset folder */}
        <path
          d="M19 21.5C19 20.1 20.1 19 21.5 19H27.4L30 21.6H38.5C39.9 21.6 41 22.7 41 24.1V34.5C41 35.9 39.9 37 38.5 37H21.5C20.1 37 19 35.9 19 34.5V21.5Z"
          fill="url(#aggaFolderGrad)"
        />
        {/* Pixel dots (digital assets) */}
        <rect x="11.5" y="25" width="3.2" height="3.2" rx="0.8" fill="#1d4ed8" />
        <rect x="13.5" y="30" width="2.8" height="2.8" rx="0.7" fill="#0891b2" />
        {/* AI Circuit node on right */}
        <circle cx="48.5" cy="29.5" r="3.4" stroke="#0d9488" strokeWidth="2.2" />
        <circle cx="48.5" cy="29.5" r="1.2" fill="#0d9488" />
        <path d="M41 29.5H45" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" />
      </svg>

      {!iconOnly && (
        <div className="leading-none">
          <span className={`${titleSizes[size]} font-bold tracking-wider agga-gradient-text`}>
            AGGA
          </span>
          {showSubtitle && (
            <p className="text-[10px] font-medium tracking-widest uppercase text-[var(--text-muted)] mt-1">
              Advanced Group Gaming Assets
            </p>
          )}
        </div>
      )}
    </div>
  );
};
