'use client';

interface StepsBarProps {
  current: number; // 1..4
  total?: number;
}

const LABELS = ['성별', '원단', '체형', '결과'];

export default function StepsBar({ current, total = 4 }: StepsBarProps) {
  return (
    <div className="mb-6 flex">
      {Array.from({ length: total }).map((_, i) => {
        const step = i + 1;
        const isActive = step === current;
        const isDone = step < current;
        const hasNext = step < total;
        // 다음 단계까지의 연결선 색상은 "이미 지나온 구간"일 때만 강조
        const nextLineDone = isDone;
        return (
          <div
            key={step}
            className="flex-1 flex flex-col items-center relative"
          >
            {/* 왼쪽 연결선 */}
            {i > 0 && (
              <div
                className={`absolute top-4 -translate-y-1/2 right-1/2 left-0 h-0.5 ${
                  isDone || isActive ? 'bg-oompaa-point' : 'bg-oompaa-border'
                }`}
              />
            )}
            {/* 오른쪽 연결선 */}
            {hasNext && (
              <div
                className={`absolute top-4 -translate-y-1/2 left-1/2 right-0 h-0.5 ${
                  nextLineDone ? 'bg-oompaa-point' : 'bg-oompaa-border'
                }`}
              />
            )}
            {/* dot */}
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-colors relative z-10 ${
                isActive
                  ? 'bg-oompaa-point text-white'
                  : isDone
                    ? 'bg-oompaa-point/70 text-white'
                    : 'bg-white text-oompaa-black/40 border border-oompaa-border'
              }`}
            >
              {step}
            </div>
            {/* 라벨 */}
            <span
              className={`text-[11px] mt-2 font-medium ${
                isActive
                  ? 'text-oompaa-point font-semibold'
                  : 'text-oompaa-black/40'
              }`}
            >
              {LABELS[i]}
            </span>
          </div>
        );
      })}
    </div>
  );
}
