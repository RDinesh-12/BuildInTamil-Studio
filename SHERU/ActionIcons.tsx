import {useId} from 'react';

export type GunId = 'gold_pistol' | 'syndicate_smg' | 'heavy_shotgun' | 'marksman_rifle';

export function SwordIcon({size = 18}: {size?: number}) {
  const uid = useId().replace(/:/g, '');
  const bladeId = `${uid}-sb`;
  const hiltId = `${uid}-sh`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <defs>
        <linearGradient id={bladeId} x1="4" y1="24" x2="25" y2="3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="55%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
        <linearGradient id={hiltId} x1="4" y1="16" x2="12" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M9.5 16.5 C14.5 10 20 5 25 3 C23.5 8.5 18.5 14 12.5 18.5 Z"
        fill={`url(#${bladeId})`}
        stroke="#0f172a"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M11 16 C15.5 11.2 19.5 7.5 23 5" stroke="#38bdf8" strokeWidth="1" opacity="0.85" />
      <path d="M7 14.5 L13.5 21 L12 22.8 L5.5 16.3 Z" fill={`url(#${hiltId})`} stroke="#451a03" strokeWidth="1" />
      <path d="M4.2 21.8 L8.5 17.5 L10.5 19.5 L6.2 23.8 Z" fill="#451a03" stroke="#fbbf24" strokeWidth="0.9" />
      <circle cx="4.5" cy="23.5" r="2" fill={`url(#${hiltId})`} stroke="#451a03" strokeWidth="0.9" />
    </svg>
  );
}

export function KnifeIcon({size = 18}: {size?: number}) {
  const uid = useId().replace(/:/g, '');
  const steelId = `${uid}-ks`;
  const gripId = `${uid}-kg`;
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <defs>
        <linearGradient id={steelId} x1="8" y1="20" x2="25" y2="3" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="48%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#fecdd3" />
        </linearGradient>
        <linearGradient id={gripId} x1="3" y1="25" x2="12" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9f1239" />
          <stop offset="100%" stopColor="#1e293b" />
        </linearGradient>
      </defs>
      <path
        d="M9.5 14.5 L19.5 4.2 C21.8 2.6 24.5 2.4 25.2 2.8 C25 5.4 23.8 8.4 21 11.2 L13.5 18.5 Z"
        fill={`url(#${steelId})`}
        stroke="#0f172a"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M10.5 15 L20.2 5.4 L22.5 5.2 L12.5 16 Z" fill="#475569" opacity="0.48" />
      <line x1="13" y1="15.5" x2="21.5" y2="7" stroke="#fb7185" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M7 13 L15 21 L13.2 22.8 L5.2 14.8 Z" fill="#fbbf24" stroke="#451a03" strokeWidth="1" />
      <path
        d="M3 21.5 L8.2 16.3 L11.7 19.8 L6.5 25 C5.4 25.6 3.5 24 3 21.5 Z"
        fill={`url(#${gripId})`}
        stroke="#0f172a"
        strokeWidth="1.1"
      />
      <line x1="5.2" y1="19.5" x2="8.2" y2="22.5" stroke="#fda4af" strokeWidth="1" opacity="0.85" />
      <line x1="6.8" y1="17.9" x2="9.8" y2="20.9" stroke="#fda4af" strokeWidth="1" opacity="0.85" />
      <circle cx="4.2" cy="23.8" r="1.6" fill="#fbbf24" stroke="#451a03" strokeWidth="0.8" />
    </svg>
  );
}

export function FirearmIcon({gunId, size = 20}: {gunId: GunId; size?: number}) {
  const uid = useId().replace(/:/g, '');
  const goldId = `${uid}-fg`;
  const darkId = `${uid}-fd`;
  if (gunId === 'syndicate_smg') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <defs>
          <linearGradient id={goldId} x1="4" y1="8" x2="22" y2="16" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>
          <linearGradient id={darkId} x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#eab308" />
          </linearGradient>
        </defs>
        <path d="M2 10 H6 V15 L2 16 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="0.9" />
        <rect x="5.5" y="9" width="15" height="5.5" rx="1" fill={`url(#${goldId})`} stroke="#0f172a" strokeWidth="1.2" />
        <rect x="10" y="6.2" width="5.5" height="2.8" rx="0.7" fill="#0f172a" stroke="#38bdf8" strokeWidth="0.9" />
        <circle cx="13.5" cy="7.6" r="0.9" fill="#38bdf8" />
        <rect x="20.5" y="10" width="5.5" height="3.2" rx="0.5" fill="#cbd5e1" stroke="#0f172a" strokeWidth="1" />
        <line x1="22" y1="11.6" x2="25" y2="11.6" stroke="#38bdf8" strokeWidth="1.2" />
        <rect x="12" y="10.8" width="5.5" height="1.6" rx="0.4" fill={`url(#${darkId})`} />
        <path d="M13 14.5 H16.5 L18.5 22.5 H14.8 Z" fill="#1e293b" stroke="#fbbf24" strokeWidth="1" />
        <path d="M7.2 14.5 L5.5 21.5 H8.8 L10.2 14.5 Z" fill="#0f172a" stroke="#64748b" strokeWidth="0.9" />
      </svg>
    );
  }
  if (gunId === 'heavy_shotgun') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <defs>
          <linearGradient id={goldId} x1="4" y1="9" x2="24" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        <path d="M1.5 14.5 L6.5 11.5 V16 L2 19 Z" fill="#7c2d12" stroke="#fbbf24" strokeWidth="0.9" />
        <rect x="6" y="10" width="10" height="5" rx="0.8" fill="#1e293b" stroke="#f97316" strokeWidth="1" />
        <rect x="8" y="11.6" width="5.5" height="1.5" fill="#f97316" />
        <rect x="16" y="10.2" width="10.5" height="2.4" rx="0.4" fill={`url(#${goldId})`} stroke="#0f172a" strokeWidth="1" />
        <rect x="16" y="13" width="8.5" height="1.9" fill="#334155" stroke="#0f172a" strokeWidth="0.8" />
        <rect x="15" y="13" width="6.8" height="3.2" rx="0.6" fill="#b45309" stroke="#fde047" strokeWidth="0.9" />
        <path d="M6.5 15 L5 20.5 H8 L9.5 15 Z" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
      </svg>
    );
  }
  if (gunId === 'marksman_rifle') {
    return (
      <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
        <defs>
          <linearGradient id={goldId} x1="4" y1="10" x2="26" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <path d="M1 12.5 H6 V16.2 L1.5 18 Z" fill="#0f172a" stroke="#34d399" strokeWidth="0.9" />
        <rect x="6" y="11" width="12.5" height="4.5" rx="0.7" fill={`url(#${goldId})`} stroke="#0f172a" strokeWidth="1" />
        <rect x="8.5" y="7" width="8.5" height="3" rx="1" fill="#0f172a" stroke="#fbbf24" strokeWidth="0.9" />
        <circle cx="16" cy="8.5" r="1.2" fill="#34d399" />
        <rect x="18.5" y="11.8" width="7.5" height="2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
        <rect x="24.5" y="11.2" width="2.2" height="3.2" fill="#34d399" stroke="#0f172a" strokeWidth="0.7" />
        <rect x="11" y="12.5" width="6" height="1.4" fill="#34d399" />
        <rect x="11.5" y="15.5" width="3.5" height="5" fill="#334155" stroke="#34d399" strokeWidth="0.8" />
        <path d="M7.5 15.5 L5.8 20.5 H8.5 L9.8 15.5 Z" fill="#0f172a" stroke="#94a3b8" strokeWidth="0.8" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
      <defs>
        <linearGradient id={goldId} x1="4" y1="6" x2="23" y2="14" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={darkId} x1="5" y1="12" x2="12" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#09090b" />
        </linearGradient>
      </defs>
      <path
        d="M4.5 8 H22 L23.5 9.5 V12.5 H5.5 L4.5 11 Z"
        fill={`url(#${goldId})`}
        stroke="#0f172a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <rect x="20" y="6.6" width="2.2" height="1.5" fill="#fef08a" stroke="#0f172a" strokeWidth="0.7" />
      <rect x="6.5" y="9" width="13.5" height="1.3" rx="0.4" fill="#fef9c3" opacity="0.85" />
      <rect x="13" y="9.4" width="4" height="1.6" fill="#0f172a" />
      <rect x="6" y="12.5" width="15" height="2.4" rx="0.5" fill="#334155" stroke="#0f172a" strokeWidth="1" />
      <path
        d="M6.5 14.8 H11.5 L9.2 22.8 H4.5 C4.2 21.8 5.2 17.8 6.5 14.8 Z"
        fill={`url(#${darkId})`}
        stroke="#fbbf24"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path d="M11.5 14.8 H16 V18.5 H10.5" stroke="#cbd5e1" strokeWidth="1.3" fill="none" strokeLinejoin="round" />
      <path d="M13 15 L12 17.5" stroke="#fbbf24" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function DodgeIcon({size = 18}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 4L20 12L12 20L14.5 13.5H4V10.5H14.5L12 4Z" fill="#6ee7b7" stroke="#064e3b" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M3 7.5H8.5M3 16.5H8.5" stroke="#a7f3d0" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function JumpIcon({size = 18}: {size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <path d="M12 3L20 12H15V20.5H9V12H4L12 3Z" fill="#0f172a" stroke="#fef9c3" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}
