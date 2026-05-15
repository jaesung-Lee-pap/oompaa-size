'use client';

import { useState } from 'react';
import type { Gender } from '@/types';

interface Props {
  onSelect: (gender: Gender) => void;
}

export default function StepGender({ onSelect }: Props) {
  const [selected, setSelected] = useState<Gender | null>(null);

  const handleNext = () => {
    if (!selected) return;
    onSelect(selected);
  };

  return (
    <div className="flex flex-col gap-6 flex-1">
      <div>
        <p className="text-[10px] uppercase tracking-[3px] font-medium text-oompaa-black/50 mb-1">
          Step 01
        </p>
        <h2 className="text-2xl font-bold text-oompaa-black">
          성별을 선택해주세요
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {(['female', 'male'] as Gender[]).map((g) => {
          const isSelected = selected === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setSelected(g)}
              className={`card-base ${isSelected ? 'card-selected' : ''} text-center py-8`}
            >
              <p
                className={`text-3xl mb-2 ${isSelected ? '' : 'opacity-60'}`}
                aria-hidden
              >
                {g === 'female' ? '👩' : '👨'}
              </p>
              <p className="font-semibold text-sm uppercase tracking-wide text-oompaa-black">
                {g === 'female' ? 'Female' : 'Male'}
              </p>
              <p className="font-medium text-xs text-gray-400 mt-1">
                {g === 'female' ? '여성' : '남성'}
              </p>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleNext}
        disabled={!selected}
        className="cta-btn mt-auto"
      >
        다음으로
      </button>
    </div>
  );
}
