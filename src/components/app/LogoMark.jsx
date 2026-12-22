import React from 'react';
import { cn } from '../../lib/utils';

function slabPath(x, y, w, h, rt, rb) {
  return [
    `M ${x + rt} ${y}`,
    `H ${x + w - rt}`,
    `A ${rt} ${rt} 0 0 1 ${x + w} ${y + rt}`,
    `V ${y + h - rb}`,
    `A ${rb} ${rb} 0 0 1 ${x + w - rb} ${y + h}`,
    `H ${x + rb}`,
    `A ${rb} ${rb} 0 0 1 ${x} ${y + h - rb}`,
    `V ${y + rt}`,
    `A ${rt} ${rt} 0 0 1 ${x + rt} ${y}`,
    'Z',
  ].join(' ');
}

const SLABS = [
  { x: 18, y: 4.5, w: 28, h: 7, rt: 4, rb: 3, opacity: 0.6 },
  { x: 9, y: 12.5, w: 46, h: 7, rt: 3, rb: 2, opacity: 0.75 },
  { x: 5, y: 20.5, w: 54, h: 7, rt: 2, rb: 2, opacity: 0.88 },
  { x: 4, y: 28.5, w: 56, h: 7, rt: 1, rb: 1, opacity: 1.0 },
  { x: 5, y: 36.5, w: 54, h: 7, rt: 2, rb: 2, opacity: 0.88 },
  { x: 9, y: 44.5, w: 46, h: 7, rt: 2, rb: 3, opacity: 0.75 },
  { x: 18, y: 52.5, w: 28, h: 7, rt: 3, rb: 4, opacity: 0.6 },
];

/** Stackryze Domains mark drawn with `currentColor` so it adapts to the theme. */
export default function LogoMark({ className, ...rest }) {
  const slabClipId = React.useId();
  const circleClipId = React.useId();
  const r = 28;
  const strokeWidth = 1.5;
  const outlineR = r + strokeWidth / 2;

  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Stackryze Domains"
      className={cn('size-6', className)}
      {...rest}
    >
      <defs>
        <clipPath id={slabClipId}>
          {SLABS.map((s, i) => (
            <path key={i} d={slabPath(s.x, s.y, s.w, s.h, s.rt, s.rb)} />
          ))}
        </clipPath>
        <clipPath id={circleClipId}>
          <circle cx="32" cy="32" r={r} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${circleClipId})`}>
        <g fill="currentColor">
          {SLABS.map((s, i) => (
            <path
              key={i}
              d={slabPath(s.x, s.y, s.w, s.h, s.rt, s.rb)}
              opacity={s.opacity === 1.0 ? undefined : s.opacity}
            />
          ))}
        </g>
        <g clipPath={`url(#${slabClipId})`}>
          <circle
            cx="32"
            cy="32"
            r={outlineR}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            opacity="0.45"
          />
        </g>
      </g>
    </svg>
  );
}
