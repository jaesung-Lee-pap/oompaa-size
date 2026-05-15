# OOMPAA Size Advisor — Claude Code 프로젝트 스펙

## 프로젝트 개요

팝업스토어(더현대 서울) 방문 고객이 행거 QR 코드를 스캔하면 접근하는 모바일 사이즈 추천 웹페이지.
성별 → 원단 → 체형 입력 → Google Sheets DB 참조 → 사이즈 추천 + 스타일리스트 어투 팁 제공.

---

## 기술 스택

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **DB**: Google Sheets (공개 CSV 엔드포인트 fetch, 별도 서버 불필요)
- **배포**: Vercel
- **도메인**: size.papworks.com

---

## 디렉토리 구조

```
oompaa-size/
├── app/
│   ├── page.tsx              # 메인 — 전체 상태 관리
│   ├── layout.tsx            # 모바일 최적화 레이아웃
│   └── globals.css
├── components/
│   ├── StepGender.tsx        # Step 1 — 성별 선택
│   ├── StepFabric.tsx        # Step 2 — 원단 선택
│   ├── StepBody.tsx          # Step 3 — 체형 입력
│   ├── StepResult.tsx        # Step 4 — 추천 결과
│   ├── StepsBar.tsx          # 상단 진행 표시바
│   └── SizeChart.tsx         # 사이즈 전체 차트 (토글)
├── lib/
│   ├── fetchSizeDB.ts        # Google Sheets CSV fetch + 파싱
│   ├── recommendFemale.ts    # 여성 추천 로직
│   └── recommendMale.ts      # 남성 추천 로직
├── types/
│   └── index.ts
└── public/
```

---

## 유저 플로우

```
Step 1: 성별 선택
        여성 / 남성
        ↓
Step 2: 원단 선택
        탄탄이 / 츄잉캔디 / 마시멜로 / 리사이클 / 잘 모르겠어요
        ↓
Step 3: 체형 입력
        [여성] 키(cm) + 몸무게(kg) + 체형 특징 선택(선택 안 해도 됨)
        [남성] 허리 인치(inch)
        ↓
Step 4: 추천 결과
        - 메인 추천 사이즈 (경계선이면 두 사이즈 병기)
        - "비슷한 체형의 N%가 선택했어요" 배지
        - 원단별 스타일리스트 팁
        - 전체 사이즈 차트 토글
```

### QR 파라미터 (Step 건너뛰기)

행거마다 파라미터를 심어두면 해당 Step을 자동 스킵한다.

```
size.papworks.com/?gender=female&fabric=탄탄이   → Step 1, 2 스킵
size.papworks.com/?gender=female                 → Step 1 스킵
size.papworks.com/?fabric=탄탄이                 → Step 2 스킵
```

```typescript
// app/page.tsx
const genderFromQR = searchParams.get('gender') as Gender | null;
const fabricFromQR = searchParams.get('fabric') as FabricType | null;
```

---

## 원단별 사이즈 보정 규칙

리뷰 데이터 분석 결과 기반. 추천 로직에 하드코딩한다.

| 원단 | 보정 규칙 | 근거 |
|------|-----------|------|
| 탄탄이 | 기본 추천 사이즈에서 **+1 사이즈** 권장. 경계선이면 무조건 두 사이즈 병기 | 신축성 낮음. 리뷰에서 "탄탄이라서 한 사이즈 업" 패턴 확인 |
| 츄잉캔디 | 기준 그대로 | 사이즈 다운 케이스 19% — 보정 없이 기준값 사용 |
| 마시멜로 | 기준 그대로 | 신축성 높음 |
| 리사이클 | 기준 그대로 | 신축성 높음 |
| 잘 모르겠어요 | 기준 그대로 + 팁에 원단 확인 안내 추가 | |

```typescript
// lib/recommendFemale.ts
function applyFabricOffset(sizeIndex: number, fabric: FabricType): number {
  if (fabric === '탄탄이') return Math.min(sizeIndex + 1, 4); // XL 초과 방지
  return sizeIndex;
}
```

---

## 체형 특징 보정 규칙 (여성 전용)

Step 3에서 체형 특징을 선택하면 추천 로직에 반영한다. 복수 선택 가능.

| 선택지 | 보정 | 근거 |
|--------|------|------|
| 바스트/골반이 발달한 편이에요 | +1 사이즈 | CS 가이드: 바스트/힙 클 경우 사이즈 업 권장 |
| 토르소(상체 길이)가 긴 편이에요 | +1 사이즈 | CS 가이드: 토르소 길면 어깨눌림으로 사이즈 업 필요 |
| 근육질 체형이에요 | +1 사이즈 | CS 가이드: 근육질은 같은 몸무게라도 부피 큼 |
| 해당 없어요 / 선택 안 함 | 보정 없음 | |

```typescript
// 체형 보정 — 여러 특징 선택 시 최대 +1만 적용 (중복 누적 방지)
function applyBodyTypeOffset(sizeIndex: number, bodyTypes: BodyType[]): number {
  const needsUp = bodyTypes.some(b =>
    ['바스트/골반', '토르소긴편', '근육질'].includes(b)
  );
  return needsUp ? Math.min(sizeIndex + 1, 4) : sizeIndex;
}
```

**보정 적용 순서**: 기본 추천 → 체형 보정 → 원단 보정 → 최종 사이즈

---

## Google Sheets 구조

### 공개 설정
Sheets → 공유 → "링크 있는 모든 사용자 — 뷰어" 설정.

```
https://docs.google.com/spreadsheets/d/{265134836}/gviz/tq?tqx=out:csv&sheet={탭이름}
```

### 탭 구성 (총 2개)

#### 탭 1: `여성`

| 컬럼 | 타입 | 설명 |
|------|------|------|
| size | string | XS S M L XL |
| weight_min | number | 몸무게 최솟값 (kg) |
| weight_max | number | 몸무게 최댓값 (kg) |
| height_min | number | 키 최솟값 (cm) |
| height_max | number | 키 최댓값 (cm) |
| similar_pct | number | "비슷한 체형의 N%가 선택" 수치 |
| tip_default | string | 기본 팁 (원단 무관) |
| tip_탄탄이 | string | 탄탄이 전용 추가 팁 |
| tip_츄잉캔디 | string | 츄잉캔디 전용 추가 팁 |
| tip_마시멜로 | string | 마시멜로 전용 추가 팁 |
| tip_리사이클 | string | 리사이클 전용 추가 팁 |

**초기값 — 리뷰 193건 + CS 가이드 통합**

| size | weight_min | weight_max | height_min | height_max | similar_pct |
|------|------------|------------|------------|------------|-------------|
| XS   | 40         | 51         | 150        | 165        | 87          |
| S    | 47         | 56         | 153        | 172        | 91          |
| M    | 51         | 62         | 155        | 174        | 94          |
| L    | 54         | 72         | 155        | 178        | 88          |
| XL   | 59         | 92         | 158        | 178        | 82          |

#### 탭 2: `남성`

| 컬럼 | 타입 | 설명 |
|------|------|------|
| size | string | S M L XL |
| waist_min | number | 허리 인치 최솟값 |
| waist_max | number | 허리 인치 최댓값 |
| similar_pct | number | N%가 선택 수치 |
| tip_default | string | 기본 팁 |
| tip_탄탄이 | string | 탄탄이 전용 팁 |

**초기값 — CS 가이드 기준**

| size | waist_min | waist_max | similar_pct |
|------|-----------|-----------|-------------|
| S    | 28        | 30        | 88          |
| M    | 30        | 32        | 91          |
| L    | 32        | 34        | 86          |
| XL   | 34        | 36        | 80          |

---

## 추천 로직

### 여성 (lib/recommendFemale.ts)

```typescript
const SIZE_ORDER: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL'];

export function recommendFemale(
  entries: FemaleSizeEntry[],
  height: number,
  weight: number,
  fabric: FabricType,
  bodyTypes: BodyType[]
): { primary: FemaleSizeEntry; secondary?: FemaleSizeEntry } {

  // 1. 키/몸무게 스코어링
  const scored = entries.map(e => {
    const wMid = (e.weight_min + e.weight_max) / 2;
    const hMid = (e.height_min + e.height_max) / 2;
    const score = Math.abs(weight - wMid) * 1.5 + Math.abs(height - hMid);
    return { entry: e, score };
  }).sort((a, b) => a.score - b.score);

  // 2. 기본 추천 인덱스
  let idx = SIZE_ORDER.indexOf(scored[0].entry.size);

  // 3. 체형 보정 (최대 +1)
  const needsBodyUp = bodyTypes.some(b => ['바스트/골반', '토르소긴편', '근육질'].includes(b));
  if (needsBodyUp) idx = Math.min(idx + 1, 4);

  // 4. 원단 보정
  if (fabric === '탄탄이') idx = Math.min(idx + 1, 4);

  // 5. 경계선 판단
  const THRESHOLD = 8;
  const isBorder = scored[1] && scored[1].score - scored[0].score < THRESHOLD;
  const isTantan = fabric === '탄탄이'; // 탄탄이는 경계선 시 무조건 두 사이즈 병기

  const primary = entries.find(e => e.size === SIZE_ORDER[idx])!;
  const secondaryIdx = (isBorder || isTantan) ? Math.min(idx + 1, 4) : null;
  const secondary = secondaryIdx !== null && secondaryIdx !== idx
    ? entries.find(e => e.size === SIZE_ORDER[secondaryIdx])
    : undefined;

  return { primary, secondary };
}
```

### 남성 (lib/recommendMale.ts)

```typescript
export function recommendMale(
  entries: MaleSizeEntry[],
  waist: number
): { primary: MaleSizeEntry; secondary?: MaleSizeEntry } {
  const matches = entries.filter(e => waist >= e.waist_min && waist <= e.waist_max);
  if (matches.length >= 2) return { primary: matches[0], secondary: matches[1] };
  if (matches.length === 1) return { primary: matches[0] };
  const closest = entries.reduce((a, b) => {
    const aMid = (a.waist_min + a.waist_max) / 2;
    const bMid = (b.waist_min + b.waist_max) / 2;
    return Math.abs(waist - aMid) < Math.abs(waist - bMid) ? a : b;
  });
  return { primary: closest };
}
```

---

## 타입 정의 (types/index.ts)

```typescript
export type Gender = 'female' | 'male';
export type SizeLabel = 'XS' | 'S' | 'M' | 'L' | 'XL';
export type FabricType = '탄탄이' | '츄잉캔디' | '마시멜로' | '리사이클' | '잘모르겠어요';
export type BodyType = '바스트/골반' | '토르소긴편' | '근육질';

export interface FemaleSizeEntry {
  size: SizeLabel;
  weight_min: number;
  weight_max: number;
  height_min: number;
  height_max: number;
  similar_pct: number;
  tip_default: string;
  tip_탄탄이: string;
  tip_츄잉캔디: string;
  tip_마시멜로: string;
  tip_리사이클: string;
}

export interface MaleSizeEntry {
  size: SizeLabel;
  waist_min: number;
  waist_max: number;
  similar_pct: number;
  tip_default: string;
  tip_탄탄이: string;
}

export type RecommendResult<T> = {
  primary: T;
  secondary?: T;
};
```

---

## 환경변수 (.env.local)

```
NEXT_PUBLIC_SHEET_ID=여기에_구글_시트_ID
```

---

## UI/UX 스펙

### 브랜드 컬러 (tailwind.config.ts)
```js
oompaa: {
  navy:  '#1a2438',
  ocean: '#2d6a8f',
  sky:   '#a8d8ea',
  sand:  '#f5f0e8',
  coral: '#e8846a',
}
```

### 폰트
- 브랜드명/타이틀: `DM Serif Display` (Google Fonts)
- 본문/UI: `DM Sans`

### 모바일 전용 (layout.tsx)
```html
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
```
max-width: 420px, 중앙 정렬

### 결과 화면 — 두 사이즈 경계선 처리
```tsx
{secondary ? (
  <>
    <div className="result-size">{primary.size} <span>또는</span> {secondary.size}</div>
    <div className="result-sub">두 사이즈 경계선이에요. 아래 팁을 참고해주세요 😊</div>
  </>
) : (
  <div className="result-size">{primary.size}</div>
)}
```

---

## 개발 순서

```
1. Next.js 14 세팅 + Tailwind + 폰트
2. types/index.ts
3. lib/fetchSizeDB.ts (여성/남성 fetch + CSV 파싱)
4. lib/recommendFemale.ts (스코어링 + 체형보정 + 원단보정)
5. lib/recommendMale.ts
6. StepsBar 컴포넌트
7. StepGender 컴포넌트
8. StepFabric 컴포넌트
9. StepBody 컴포넌트 (여성: 키/몸무게/체형특징 | 남성: 허리인치)
10. StepResult 컴포넌트 (단일/두 사이즈 분기 + SizeChart 토글)
11. app/page.tsx — 전체 상태 관리 + QR 파라미터 처리
12. Google Sheets 연결 테스트
13. Vercel 배포 + 도메인 연결
```

---

## 운영 시 수정 포인트

| 항목 | 수정 방법 |
|------|-----------|
| 여성 사이즈 기준값 | Google Sheets `여성` 탭 수정 |
| 남성 사이즈 기준값 | Google Sheets `남성` 탭 수정 |
| 스타일리스트 팁 문구 | Google Sheets tip 컬럼 수정 |
| 유사체형 % 수치 | Google Sheets similar_pct 컬럼 수정 |
| 원단 보정 강도 | lib/recommendFemale.ts applyFabricOffset 수정 |
| 경계선 민감도 | lib/recommendFemale.ts THRESHOLD 값 조정 |
| QR 파라미터 | ?gender=female&fabric=탄탄이 형태로 조합 |
