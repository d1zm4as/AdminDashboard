import * as React from 'react';

import { cn } from '@/lib/utils';

function Progress({
  className,
  value = 0,
  ...props
}: React.ComponentProps<'div'> & { value?: number }) {
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div
      data-slot='progress'
      className={cn(
        'relative h-2 w-full overflow-hidden rounded-full bg-muted',
        className,
      )}
      {...props}
    >
      <div
        className='h-full rounded-full bg-gradient-to-r from-teal-500 via-cyan-500 to-sky-500 transition-all'
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export { Progress };
