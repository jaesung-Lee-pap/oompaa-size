import type { MaleSizeEntry, RecommendResult } from '@/types';

export function recommendMale(
  entries: MaleSizeEntry[],
  waist: number,
): RecommendResult<MaleSizeEntry> {
  if (entries.length === 0) {
    throw new Error('Male size DB is empty');
  }

  // 범위 매칭
  const matches = entries.filter((e) => waist >= e.waist_min && waist <= e.waist_max);
  if (matches.length >= 2) {
    return { primary: matches[0], secondary: matches[1] };
  }
  if (matches.length === 1) {
    return { primary: matches[0] };
  }

  // 범위 외 — 가장 가까운 사이즈
  const closest = entries.reduce((a, b) => {
    const aMid = (a.waist_min + a.waist_max) / 2;
    const bMid = (b.waist_min + b.waist_max) / 2;
    return Math.abs(waist - aMid) < Math.abs(waist - bMid) ? a : b;
  });
  return { primary: closest };
}
