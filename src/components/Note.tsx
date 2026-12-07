import React from 'react';

const COLORS = ['red', 'green', 'gold', 'ice', 'cream'] as const;

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// A taped paper note. Color, tape style and tilt are "random" but stay the
// same for a given id, so notes don't jump around every time the list updates.
export function noteLook(id: string) {
  const h = hash(id);
  return {
    color: COLORS[h % COLORS.length],
    corners: (h >> 3) % 2 === 0,
    tilt: (((h >> 5) % 31) - 15) / 10, // -1.5deg to 1.5deg
  };
}

type Props = {
  id: string;
  className?: string;
  editing?: boolean;
  as?: 'li' | 'div';
  children: React.ReactNode;
};

const Note: React.FC<Props> = ({ id, className = '', editing, as = 'li', children }) => {
  const look = noteLook(id);
  const Tag = as;
  return (
    <Tag
      className={`note ${look.color}${editing ? ' editing' : ''} ${className}`}
      style={{ transform: `rotate(${look.tilt}deg)` }}
    >
      {look.corners ? <div className="tape t" /> : <div className="toptape" />}
      {children}
      {look.corners && <div className="tape b" />}
    </Tag>
  );
};

export default Note;
