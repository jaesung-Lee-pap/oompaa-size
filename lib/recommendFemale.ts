import type {
  BodyType,
  FabricType,
  FemaleSizeEntry,
  RecommendResult,
  SizeLabel,
} from '@/types';
import { SIZE_ORDER_FEMALE } from '@/types';

const THRESHOLD = 8;

function clampIdx(idx: number): number {
  return Math.max(0, Math.min(idx, SIZE_ORDER_FEMALE.length - 1));
}

export function recommendFemale(
  entries: FemaleSizeEntry[],
  height: number,
  weight: number,
  fabric: FabricType,
  bodyTypes: BodyType[],
): RecommendResult<FemaleSizeEntry> {
  if (entries.length === 0) {
    throw new Error('Female size DB is empty');
  }

  // 1. 키/몸무게 스코어링 — 몸무게 가중치 1.5
  const scored = entries
    .map((e) => {
      const wMid = (e.weight_min + e.weight_max) / 2;
      const hMid = (e.height_min + e.height_max) / 2;
      const score = Math.abs(weight - wMid) * 1.5 + Math.abs(height - hMid);
      return { entry: e, score };
    })
    .sort((a, b) => a.score - b.score);

  // 2. 기본 추천 인덱스
  let idx = SIZE_ORDER_FEMALE.indexOf(scored[0].entry.size);

  // 3. 체형 보정 (최대 +1)
  const needsBodyUp = bodyTypes.some((b) =>
    ['바스트/골반', '토르소긴편', '근육질'].includes(b),
  );
  if (needsBodyUp) idx = clampIdx(idx + 1);

  // 4. 원단 보정 — 탄탄이만 +1
  //    탄탄이 secondary 표시용으로 보정 전 인덱스 기억
  const preFabricIdx = idx;
  if (fabric === '탄탄이') idx = clampIdx(idx + 1);

  // 5. secondary 결정
  //    - 탄탄이: 권장 사이즈(보정 후) + 보정 전 사이즈를 함께 보여줌 (A안)
  //    - 일반 원단: 키/몸무게 점수가 경계선이면 한 사이즈 위 병기
  const isTantan = fabric === '탄탄이';
  const isBorder = !!scored[1] && scored[1].score - scored[0].score < THRESHOLD;

  const primarySize: SizeLabel = SIZE_ORDER_FEMALE[idx];
  const primary = entries.find((e) => e.size === primarySize)!;

  let secondaryIdx: number | null = null;
  if (isTantan && preFabricIdx !== idx) {
    secondaryIdx = preFabricIdx;
  } else if (!isTantan && isBorder) {
    secondaryIdx = clampIdx(idx + 1);
  }

  const secondary =
    secondaryIdx !== null && secondaryIdx !== idx
      ? entries.find((e) => e.size === SIZE_ORDER_FEMALE[secondaryIdx])
      : undefined;

  return { primary, secondary };
}
