import React from 'react';

// Gold line-art ornaments that hang from the top edge of each screen.
const Ornaments: React.FC = () => (
  <svg
    className="ornaments"
    aria-hidden="true"
    viewBox="0 0 390 130"
    preserveAspectRatio="xMidYMin meet"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.3"
  >
    <path d="M28 0v34" />
    <circle cx="28" cy="48" r="14" />
    <path d="M16 46l6 6 6-6 6 6 6-6" />
    <rect x="24" y="31" width="8" height="5" />
    <path d="M62 0v14" />
    <path d="M55 16h14l-3 14h-8z" />
    <path d="M57 22h10" />
    <path d="M362 0v46" />
    <circle cx="362" cy="60" r="13" />
    <circle cx="356" cy="60" r="2.5" />
    <circle cx="368" cy="60" r="2.5" />
    <rect x="358" y="43" width="8" height="5" />
    <path d="M334 0v18" />
    <path d="M334 20c-7 6-7 18 0 24 7-6 7-18 0-24z" />
    <path d="M100 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
    <path d="M300 30l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
    <path d="M195 2v16M187 10h16M189 4l12 12M201 4l-12 12" strokeWidth="1" />
  </svg>
);

export default Ornaments;
