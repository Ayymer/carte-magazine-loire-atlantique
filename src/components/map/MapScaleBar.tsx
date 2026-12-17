import { forwardRef, useImperativeHandle, useState } from 'react';

export interface MapScaleBarHandle {
  update: (km: number, px: number) => void;
}

/**
 * Isolated metric scale bar so Canvas zoom updates never trigger React re-renders
 * in MapHomeView or the commune article drawer.
 */
export const MapScaleBar = forwardRef<MapScaleBarHandle>(function MapScaleBar(_, ref) {
  const [scale, setScale] = useState<{ km: number; px: number }>({ km: 20, px: 76 });

  useImperativeHandle(
    ref,
    () => ({
      update: (km: number, px: number) => {
        setScale((prev) => (prev.km === km && prev.px === px ? prev : { km, px }));
      },
    }),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="hidden items-center gap-2 rounded-control border border-line bg-raised px-2.5 py-1 text-xs font-medium text-fg-2 shadow-card sm:flex"
    >
      <span
        style={{ '--scale-w': `${scale.px}px` } as React.CSSProperties}
        className="block h-1.5 w-(--scale-w) border-x border-b border-fg-2"
      />
      <span className="tabular-nums">{scale.km} km</span>
    </div>
  );
});
