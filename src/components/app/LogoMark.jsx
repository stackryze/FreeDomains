import React from 'react';
import { cn } from '../../lib/utils';

/** Stackryze bi-stack mark drawn with `currentColor` so it adapts to the theme. */
export default function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 16 16" role="img" aria-label="Stackryze" className={cn('size-6', className)} fill="currentColor">
      <path d="m14.12 10.163 1.715.858c.22.11.22.424 0 .534L8.267 15.34a.6.6 0 0 1-.534 0L.165 11.555a.299.299 0 0 1 0-.534l1.716-.858 5.317 2.659c.505.252 1.1.252 1.604 0l5.317-2.66Z" />
      <path
        d="m14.12 6.576 1.715.858c.22.11.22.424 0 .534l-7.568 3.784a.6.6 0 0 1-.534 0L.165 7.968a.299.299 0 0 1 0-.534l1.716-.858 5.317 2.659c.505.252 1.1.252 1.604 0Z"
        opacity="0.72"
      />
      <path
        d="M7.733.063a.6.6 0 0 1 .534 0l7.568 3.784a.3.3 0 0 1 0 .535L8.267 8.165a.6.6 0 0 1-.534 0L.165 4.382a.299.299 0 0 1 0-.535Z"
        opacity="0.85"
      />
    </svg>
  );
}
