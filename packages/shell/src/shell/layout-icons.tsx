import { cn } from '@navin_hill/ui-studio/utils';

interface LayoutIconProps {
  title: string;
  active?: boolean;
  className?: string;
}

export function LayoutLeftIcon({ title, active, className }: LayoutIconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-3.5', className)}
      aria-hidden="true"
    >
      <title>{title}</title>
      <rect
        x="1.5"
        y="2"
        width="13"
        height="12"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="5.5"
        y1="2"
        x2="5.5"
        y2="14"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {active && (
        <rect
          x="2"
          y="2.5"
          width="3.2"
          height="11"
          fill="currentColor"
          opacity="0.45"
        />
      )}
    </svg>
  );
}

export function LayoutBottomIcon({
  title,
  active,
  className,
}: LayoutIconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-3.5', className)}
      aria-hidden="true"
    >
      <title>{title}</title>
      <rect
        x="1.5"
        y="2"
        width="13"
        height="12"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="1.5"
        y1="10"
        x2="14.5"
        y2="10"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {active && (
        <rect
          x="2"
          y="10.5"
          width="12"
          height="3"
          fill="currentColor"
          opacity="0.45"
        />
      )}
    </svg>
  );
}

export function LayoutRightIcon({ title, active, className }: LayoutIconProps) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('size-3.5', className)}
      aria-hidden="true"
    >
      <title>{title}</title>
      <rect
        x="1.5"
        y="2"
        width="13"
        height="12"
        rx="1.5"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <line
        x1="10.5"
        y1="2"
        x2="10.5"
        y2="14"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      {active && (
        <rect
          x="10.8"
          y="2.5"
          width="3.2"
          height="11"
          fill="currentColor"
          opacity="0.45"
        />
      )}
    </svg>
  );
}
