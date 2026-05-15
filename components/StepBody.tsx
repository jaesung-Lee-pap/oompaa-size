'use client';

import { useState } from 'react';
import type { BodyType, Gender } from '@/types';
import { BODY_TYPE_OPTIONS } from '@/types';

interface Props {
  gender: Gender;
  onSubmit: (data: {
    height?: number;
    weight?: number;
    waist?: number;
    bodyTypes: BodyType[];
  }) => void;
  onBack: () => void;
}

export default function StepBody({ gender, onSubmit, onBack }: Props) {
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [waist, setWaist] = useState('');
  const [bodyTypes, setBodyTypes] = useState<BodyType[]>([]);

  const toggleBody = (t: BodyType) => {
    setBodyTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  };

  const femaleValid =
    Number(height) >= 130 &&
    Number(height) <= 200 &&
    Number(weight) >= 30 &&
    Number(weight) <= 120;
  const maleValid = Number(waist) >= 24 && Number(waist) <= 44;
  const valid = gender === 'female' ? femaleValid : maleValid;

  const handleSubmit = () => {
    if (!valid) return;
    if (gender === 'female') {
      onSubmit({
        height: Number(height),
        weight: Number(weight),
        bodyTypes,
      });
    } else {
      onSubmit({ waist: Number(waist), bodyTypes: [] });
    }
  };

  return (
    <div className="flex flex-col gap-5 flex-1">
      <div>
        <p className="text-[10px] uppercase tracking-[3px] font-medium text-oompaa-black/50 mb-1">
          Step 03
        </p>
        <h2 className="text-2xl font-bold text-oompaa-black">
          체형을 알려주세요
        </h2>
        <p className="text-xs font-medium text-gray-500 mt-1">
          입력한 정보는 추천에만 사용돼요.
        </p>
      </div>

      {gender === 'female' ? (
        <>
          <div className="flex flex-col gap-3">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-widest text-oompaa-black/60 mb-1.5 block">
                키 (cm)
              </span>
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="예: 162"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="input-field"
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-widest text-oompaa-black/60 mb-1.5 block">
                몸무게 (kg)
              </span>
              <input
                type="number"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="예: 55"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="input-field"
              />
            </label>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-oompaa-black/60 mb-2">
              체형 특징 (선택, 복수 가능)
            </p>
            <div className="flex flex-col gap-2">
              {BODY_TYPE_OPTIONS.map((opt) => {
                const selected = bodyTypes.includes(opt.value);
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleBody(opt.value)}
                    className={`card-base ${selected ? 'card-selected' : ''}`}
                  >
                    <span className="flex items-center justify-between">
                      <span className="text-sm font-medium text-oompaa-black">
                        {opt.label}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-md border-2 flex items-center justify-center text-xs flex-shrink-0 transition-colors ${
                          selected
                            ? 'bg-oompaa-point border-oompaa-point text-white'
                            : 'border-oompaa-border'
                        }`}
                      >
                        {selected ? '✓' : ''}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      ) : (
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-widest text-oompaa-black/60 mb-1.5 block">
            허리 사이즈 (inch)
          </span>
          <input
            type="number"
            inputMode="decimal"
            placeholder="예: 31"
            value={waist}
            onChange={(e) => setWaist(e.target.value)}
            className="input-field"
          />
          <span className="text-xs font-medium text-gray-400 mt-1.5 block">
            평소 입는 바지 허리 사이즈를 입력해주세요.
          </span>
        </label>
      )}

      <div className="mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!valid}
          className="cta-btn"
        >
          내 사이즈 추천받기
        </button>
        <button type="button" onClick={onBack} className="ghost-btn">
          ↩ 이전으로
        </button>
      </div>
    </div>
  );
}
