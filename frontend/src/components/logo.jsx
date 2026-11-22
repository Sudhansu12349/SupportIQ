import React, { useId } from 'react';

export default function Logo({ size = 36 }) {
  const uid = useId().replace(/:/g, '');
  const bandGrad = `siq-band-${uid}`;
  const coreGrad = `siq-core-${uid}`;
  const earLeftGrad = `siq-earl-${uid}`;
  const earRightGrad = `siq-earr-${uid}`;
  const micGrad = `siq-mic-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SupportIQ Logo"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={bandGrad} x1="22" y1="16" x2="98" y2="62" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#073b73" />
          <stop offset="50%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#063970" />
        </linearGradient>

        <linearGradient id={coreGrad} x1="30" y1="78" x2="88" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="48%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#10d48e" />
        </linearGradient>

        <linearGradient id={earLeftGrad} x1="12" y1="52" x2="32" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10e29a" />
          <stop offset="55%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#073b73" />
        </linearGradient>

        <linearGradient id={earRightGrad} x1="108" y1="52" x2="88" y2="86" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#10e29a" />
          <stop offset="55%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#073b73" />
        </linearGradient>

        <linearGradient id={micGrad} x1="54" y1="100" x2="94" y2="84" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#063970" />
        </linearGradient>
      </defs>

      {/* Headset Arch */}
      <path
        d="M27 53C27 31.5 41.8 17 60 17C78.2 17 93 31.5 93 53"
        stroke={`url(#${bandGrad})`}
        strokeWidth="9.5"
        strokeLinecap="round"
      />

      {/* Left Ear Cup */}
      <path
        d="M25.5 50.5C17.5 53 13 59.5 13 67.5C13 75.5 17.5 82 25.5 84.5V50.5Z"
        fill={`url(#${earLeftGrad})`}
      />
      <rect x="23" y="48" width="10.5" height="39" rx="5.25" fill="#064582" />

      {/* Right Ear Cup */}
      <path
        d="M94.5 50.5C102.5 53 107 59.5 107 67.5C107 75.5 102.5 82 94.5 84.5V50.5Z"
        fill={`url(#${earRightGrad})`}
      />
      <rect x="86.5" y="48" width="10.5" height="39" rx="5.25" fill="#064582" />

      {/* Boom Microphone */}
      <path
        d="M91.5 84.5C86.5 96.5 75.5 101 65.5 101"
        stroke={`url(#${micGrad})`}
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <rect x="54.5" y="96" width="15.5" height="9.5" rx="4.75" fill={`url(#${micGrad})`} />

      {/* Outer Speech Bubble */}
      <path
        d="M60 34C43.5 34 31 46 31 61.5C31 68.7 33.9 75.1 38.7 79.8L33.5 94L49 87.9C52.5 88.9 56.2 89.4 60 89.4C76.5 89.4 89 77.2 89 61.5C89 46 76.5 34 60 34Z"
        fill={`url(#${coreGrad})`}
      />

      {/* Inner White Speech Bubble */}
      <path
        d="M49 52H68.5C74.3 52 79 56.7 79 62.5V66.5C79 72.3 74.3 77 68.5 77H52L40.5 84L44.2 75.4C40.7 73.7 38.5 70.3 38.5 66.5V62.5C38.5 56.7 43.2 52 49 52Z"
        fill="#ffffff"
      />

      {/* Three Dots */}
      <circle cx="49.5" cy="64.5" r="3.3" fill="#0a3d78" />
      <circle cx="58.8" cy="64.5" r="3.3" fill="#0a3d78" />
      <circle cx="68.1" cy="64.5" r="3.3" fill="#0a3d78" />
    </svg>
  );
}