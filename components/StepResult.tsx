'use client';

import type {
  FabricType,
  FemaleSizeEntry,
  Gender,
  MaleSizeEntry,
  RecommendResult,
} from '@/types';
import SizeChart from './SizeChart';

interface Props {
  gender: Gender;
  fabric: FabricType;
  result: RecommendResult<FemaleSizeEntry> | RecommendResult<MaleSizeEntry>;
  femaleEntries?: FemaleSizeEntry[];
  maleEntries?: MaleSizeEntry[];
  onRestart: () => void;
}

function fabricTipFor(
  entry: FemaleSizeEntry | MaleSizeEntry,
  fabric: FabricType,
): string {
  if (fabric === '잘모르겠어요') return '';
  if (fabric === '탄탄이') return entry.tip_탄탄이 || '';
  if ('tip_츄잉캔디' in entry) {
    if (fabric === '츄잉캔디') return entry.tip_츄잉캔디;
    if (fabric === '마시멜로') return entry.tip_마시멜로;
    if (fabric === '리사이클') return entry.tip_리사이클;
  }
  return '';
}

const SIZE_RANK: Record<string, number> = { XS: 0, S: 1, M: 2, L: 3, XL: 4 };

export default function StepResult({
  gender,
  fabric,
  result,
  femaleEntries,
  maleEntries,
  onRestart,
}: Props) {
  const { primary, secondary } = result;
  const highlight = secondary ? [primary.size, secondary.size] : [primary.size];

  // 작은 사이즈를 앞쪽에 표시
  const [headerSmall, headerLarge] =
    secondary && SIZE_RANK[secondary.size] < SIZE_RANK[primary.size]
      ? [secondary, primary]
      : [primary, secondary];

  const headerSmallFabricTip = fabricTipFor(headerSmall, fabric);
  const headerLargeFabricTip = headerLarge ? fabricTipFor(headerLarge, fabric) : '';
  const showFabricGuide = fabric === '잘모르겠어요';

  // 표시용 사이즈 문자열
  const displaySize = headerLarge
    ? `${headerSmall.size} · ${headerLarge.size}`
    : headerSmall.size;

  const subText = headerLarge
    ? fabric === '탄탄이'
      ? `탄탄이는 ${primary.size}를 권장드려요. 핏 빡빡한 게 좋다면 ${secondary?.size}도 OK!`
      : '두 사이즈 경계선이에요. 아래 팁을 참고해주세요.'
    : '지금 입은 옷처럼 편하게 입을 수 있어요.';

  const tips: { label: string; text: string; tone?: 'default' | 'point' }[] = [];
  if (headerSmall.tip_default) {
    tips.push({ label: headerSmall.size, text: headerSmall.tip_default });
  }
  if (headerSmallFabricTip) {
    tips.push({
      label: `${headerSmall.size} · ${fabric}`,
      text: headerSmallFabricTip,
      tone: 'point',
    });
  }
  if (headerLarge) {
    if (headerLarge.tip_default) {
      tips.push({ label: headerLarge.size, text: headerLarge.tip_default });
    }
    if (headerLargeFabricTip) {
      tips.push({
        label: `${headerLarge.size} · ${fabric}`,
        text: headerLargeFabricTip,
        tone: 'point',
      });
    }
  }

  return (
    <div className="flex flex-col gap-4 flex-1">
      {/* Step label */}
      <div>
        <p className="text-[10px] uppercase tracking-[3px] font-medium text-oompaa-black/50 mb-1">
          Step 04
        </p>
        <h2 className="text-2xl font-bold text-oompaa-black">추천 결과</h2>
      </div>

      {/* 결과 사이즈 카드 */}
      <div className="bg-oompaa-point rounded-3xl p-8 text-center">
        <p className="text-[10px] text-white/70 uppercase tracking-[3px] font-medium mb-2">
          Recommended Size
        </p>
        <p
          className={`font-bold text-white leading-none tracking-tight ${
            headerLarge ? 'text-6xl' : 'text-8xl'
          }`}
        >
          {displaySize}
        </p>
        <p className="text-white/80 text-sm font-medium mt-3">{subText}</p>
      </div>

      {/* 유사 체형 배지 */}
      <div className="bg-white border border-oompaa-border rounded-2xl p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-oompaa-base flex items-center justify-center text-xl flex-shrink-0">
          👫
        </div>
        <p className="text-sm font-medium text-oompaa-black leading-relaxed">
          비슷한 체형의{' '}
          <span className="font-semibold text-oompaa-point">{primary.similar_pct}%</span>
          가 <span className="font-semibold">{primary.size} 사이즈</span>를 선택했어요!
        </p>
      </div>

      {/* 스타일리스트 팁 */}
      <div className="bg-white border border-oompaa-border rounded-2xl p-5">
        <p className="font-semibold text-xs uppercase tracking-widest text-oompaa-black mb-4">
          스타일리스트 팁
        </p>
        <div className="flex flex-col gap-3">
          {tips.map((tip, i) => (
            <div key={i} className="flex gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-oompaa-point flex-shrink-0 mt-2" />
              <p className="text-sm font-medium leading-relaxed text-gray-600">
                <span
                  className={`font-semibold ${
                    tip.tone === 'point' ? 'text-oompaa-point' : 'text-oompaa-black'
                  } mr-1`}
                >
                  {tip.label}
                </span>
                {tip.text}
              </p>
            </div>
          ))}
          {showFabricGuide && (
            <p className="text-xs text-gray-500 leading-relaxed bg-oompaa-gray rounded-xl p-3 mt-1">
              원단을 모르겠다면 행거 태그를 확인해주세요. 탄탄이 원단은 신축성이
              낮아 한 사이즈 위를 권장드려요.
            </p>
          )}
        </div>
      </div>

      <SizeChart
        gender={gender}
        femaleEntries={femaleEntries}
        maleEntries={maleEntries}
        highlight={highlight}
      />

      <button type="button" onClick={onRestart} className="ghost-btn mt-2">
        ↩ 다시 측정하기
      </button>
    </div>
  );
}
