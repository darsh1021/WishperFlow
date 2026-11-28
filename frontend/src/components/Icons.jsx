import React from 'react';

export function MicIcon({ className = "w-6 h-6", stroke = "currentColor", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="3" width="6" height="11" rx="3"></rect>
      <path d="M5 11a7 7 0 0 0 14 0"></path>
      <path d="M12 18v3"></path>
    </svg>
  );
}

export function UserIcon({ className = "w-6 h-6", stroke = "currentColor", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="8" r="3.5"></circle>
      <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"></path>
    </svg>
  );
}

export function ChevronLeftIcon({ className = "w-6 h-6", stroke = "currentColor", strokeWidth = 2.2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 5l-7 7 7 7"></path>
    </svg>
  );
}

export function ChevronRightIcon({ className = "w-5 h-5", stroke = "currentColor", strokeWidth = 2.2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 5l7 7-7 7"></path>
    </svg>
  );
}

export function CheckIcon({ className = "w-6 h-6", stroke = "#FFFFFF", strokeWidth = 2.6 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5"></path>
    </svg>
  );
}

export function EditPenIcon({ className = "w-5 h-5", stroke = "#0B6B5F", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20h4L19 9l-4-4L4 16z"></path>
    </svg>
  );
}

export function CalendarIcon({ className = "w-7 h-7", stroke = "#0B6B5F", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="4" y="5" width="16" height="15" rx="2"></rect>
      <path d="M4 10h16M9 3v4M15 3v4"></path>
    </svg>
  );
}

export function PlayIcon({ className = "w-7 h-7", fill = "#FFFFFF" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
      <path d="M8 5v14l11-7z"></path>
    </svg>
  );
}

export function PauseIcon({ className = "w-7 h-7", fill = "#FFFFFF" }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill={fill} aria-hidden="true">
      <rect x="6" y="5" width="4.5" height="14" rx="1"></rect>
      <rect x="13.5" y="5" width="4.5" height="14" rx="1"></rect>
    </svg>
  );
}

export function SpeakerIcon({ className = "w-6 h-6", stroke = "currentColor", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"></path>
      <path d="M15.5 9a4 4 0 0 1 0 6"></path>
      <path d="M18 6.5a8 8 0 0 1 0 11"></path>
    </svg>
  );
}

export function WhatsAppIcon({ className = "w-6 h-6", stroke = "#FFFFFF", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 20l1.4-4.2A8 8 0 1 1 8.4 18.8z"></path>
    </svg>
  );
}

export function UploadIcon({ className = "w-5 h-5", stroke = "currentColor", strokeWidth = 2 }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
      <polyline points="17 8 12 3 7 8"></polyline>
      <line x1="12" y1="3" x2="12" y2="15"></line>
    </svg>
  );
}
