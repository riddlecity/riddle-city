// components/GameProgress.tsx
'use client';

interface GameProgressProps {
  currentRiddleOrder: number;
  totalRiddles: number;
  gameStartTime?: string; // Keep optional for backward compatibility
}

export default function GameProgress({ currentRiddleOrder, totalRiddles }: GameProgressProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 flex gap-1" aria-hidden="true">
        {Array.from({ length: totalRiddles }, (_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i < currentRiddleOrder ? 'bg-red-500' : 'bg-white/15'}`}
          />
        ))}
      </div>
      <span className="text-white/60 text-xs font-medium tabular-nums">
        <span className="sr-only">Riddle </span>
        {currentRiddleOrder} of {totalRiddles}
      </span>
    </div>
  );
}