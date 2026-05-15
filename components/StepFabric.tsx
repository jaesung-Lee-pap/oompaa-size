'use client';

import { useState } from 'react';
import type { FabricType } from '@/types';
import { FABRIC_OPTIONS } from '@/types';

interface Props {
  onSelect: (fabric: FabricType) => void;
  onBack: () => void;
}

const FABRIC_DESCRIPTIONS: Record<FabricType, string> = {
  탄탄이: '신축성이 낮고 핏이 잘 잡혀요',
  츄잉캔디: '부드럽고 살짝 신축성이 있어요',
  마시멜로: '폭신하고 신축성이 좋아요',
  리사이클: '편안하고 신축성이 좋아요',
  잘모르겠어요: '괜찮아요, 기준값으로 추천해드려요',
};

const FABRIC_LABELS: Record<FabricType, string> = {
  탄탄이: '탄탄이',
  츄잉캔디: '츄잉캔디',
  마시멜로: '마시멜로',
  리사이클: '리사이클',
  잘모르겠어요: '잘 모르겠어요',
};

export default function StepFabric({ onSelect, onBack }: Props) {
  const [selected, setSelected] = useState<FabricType | null>(null);

  const handleNext = () => {
    if (!selected) return;
    onSelect(selected);
  };

  return (
    <div className="flex flex-col gap-5 flex-1">
      <div>
        <p className="text-[10px] uppercase tracking-[3px] font-medium text-oompaa-black/50 mb-1">
          Step 02
        </p>
        <h2 className="text-2xl font-bold text-oompaa-black">
          원단을 알려주세요
        </h2>
        <p className="text-xs font-medium text-gray-500 mt-1">
          행거 태그나 라벨에 적힌 원단명을 확인해주세요.
        </p>
      </div>

      <div className="flex flex-col gap-2.5">
        {FABRIC_OPTIONS.map((f) => {
          const isSelected = selected === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setSelected(f)}
              className={`card-base ${isSelected ? 'card-selected' : ''}`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm uppercase tracking-wide text-oompaa-black">
                    {FABRIC_LABELS[f]}
                  </p>
                  <p className="font-medium text-xs text-gray-400 mt-1">
                    {FABRIC_DESCRIPTIONS[f]}
                  </p>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex-shrink-0 transition-colors ${
                    isSelected
                      ? 'border-oompaa-point bg-oompaa-point'
                      : 'border-oompaa-border'
                  }`}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={handleNext}
          disabled={!selected}
          className="cta-btn"
        >
          다음으로
        </button>
        <button type="button" onClick={onBack} className="ghost-btn">
          ↩ 이전으로
        </button>
      </div>
    </div>
  );
}
