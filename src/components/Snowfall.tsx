import React, { useMemo } from 'react';

// Background snow. Sits behind every screen (z-index 0) and never catches taps.
// Flake positions are picked once so re-renders don't reshuffle them.
// Turned off for anyone with "reduce motion" on (see .snow in styles.css).
const Snowfall: React.FC = () => {
  const flakes = useMemo(
    () =>
      Array.from({ length: 45 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 3 + Math.random() * 5,
        duration: 9 + Math.random() * 12,
        delay: -Math.random() * 20,
        drift: (Math.random() - 0.5) * 60,
        gold: i % 5 === 0,
      })),
    [],
  );

  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((f) => (
        <span
          key={f.id}
          className={f.gold ? 'flake gold' : 'flake'}
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              '--drift': `${f.drift}px`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};

export default Snowfall;
