import type { FemaleSizeEntry, MaleSizeEntry, SizeLabel } from '@/types';

const SHEET_ID = process.env.NEXT_PUBLIC_SHEET_ID || '';

function csvUrl(sheetName: string): string {
  return `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(
    sheetName,
  )}`;
}

// 간단한 CSV 파서 — 따옴표로 감싼 셀 내부 콤마/줄바꿈 지원
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        cur.push(field);
        field = '';
      } else if (ch === '\n') {
        cur.push(field);
        rows.push(cur);
        cur = [];
        field = '';
      } else if (ch === '\r') {
        // skip
      } else {
        field += ch;
      }
    }
  }
  if (field.length > 0 || cur.length > 0) {
    cur.push(field);
    rows.push(cur);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

function toRecord(headers: string[], row: string[]): Record<string, string> {
  const obj: Record<string, string> = {};
  headers.forEach((h, i) => {
    obj[h.trim()] = (row[i] ?? '').trim();
  });
  return obj;
}

function num(v: string | undefined): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

const FALLBACK_FEMALE: FemaleSizeEntry[] = [
  {
    size: 'XS',
    weight_min: 40,
    weight_max: 51,
    height_min: 150,
    height_max: 165,
    similar_pct: 87,
    tip_default: '슬림한 핏을 선호한다면 잘 맞아요.',
    tip_탄탄이: '탄탄이는 신축성이 낮아요. 한 사이즈 위(S)도 고려해보세요.',
    tip_츄잉캔디: '부드러운 핏감으로 편하게 입을 수 있어요.',
    tip_마시멜로: '신축성이 좋아 무리 없이 잘 맞아요.',
    tip_리사이클: '신축성이 좋아 편하게 잘 맞아요.',
  },
  {
    size: 'S',
    weight_min: 47,
    weight_max: 56,
    height_min: 153,
    height_max: 172,
    similar_pct: 91,
    tip_default: '가장 보편적인 핏감이에요.',
    tip_탄탄이: '탄탄이는 한 사이즈 위(M)를 권장드려요.',
    tip_츄잉캔디: '여유 있게 입고 싶다면 한 사이즈 업도 좋아요.',
    tip_마시멜로: '편안하게 잘 맞아요.',
    tip_리사이클: '편안하게 잘 맞아요.',
  },
  {
    size: 'M',
    weight_min: 51,
    weight_max: 62,
    height_min: 155,
    height_max: 174,
    similar_pct: 94,
    tip_default: '가장 많이 선택하는 사이즈예요.',
    tip_탄탄이: '탄탄이는 한 사이즈 위(L)를 권장드려요.',
    tip_츄잉캔디: '딱 맞는 핏을 선호한다면 그대로 가셔도 좋아요.',
    tip_마시멜로: '편안한 데일리 핏이에요.',
    tip_리사이클: '편안한 데일리 핏이에요.',
  },
  {
    size: 'L',
    weight_min: 54,
    weight_max: 72,
    height_min: 155,
    height_max: 178,
    similar_pct: 88,
    tip_default: '여유로운 핏감을 좋아한다면 추천해요.',
    tip_탄탄이: '탄탄이는 한 사이즈 위(XL)를 권장드려요.',
    tip_츄잉캔디: '편안한 핏감으로 잘 맞아요.',
    tip_마시멜로: '오버핏 느낌으로 입을 수 있어요.',
    tip_리사이클: '오버핏 느낌으로 입을 수 있어요.',
  },
  {
    size: 'XL',
    weight_min: 59,
    weight_max: 92,
    height_min: 158,
    height_max: 178,
    similar_pct: 82,
    tip_default: '루즈하게 입고 싶다면 추천해요.',
    tip_탄탄이: '탄탄이는 가장 큰 사이즈예요. 한 치수 위 옵션이 없어 더 여유 있게 입어주세요.',
    tip_츄잉캔디: '루즈핏으로 편하게 잘 맞아요.',
    tip_마시멜로: '오버핏 스타일로 잘 맞아요.',
    tip_리사이클: '오버핏 스타일로 잘 맞아요.',
  },
];

const FALLBACK_MALE: MaleSizeEntry[] = [
  {
    size: 'S',
    waist_min: 28,
    waist_max: 30,
    similar_pct: 88,
    tip_default: '슬림하게 잘 맞아요.',
    tip_탄탄이: '탄탄이는 한 사이즈 업(M)도 고려해보세요.',
  },
  {
    size: 'M',
    waist_min: 30,
    waist_max: 32,
    similar_pct: 91,
    tip_default: '가장 보편적인 핏감이에요.',
    tip_탄탄이: '탄탄이는 한 사이즈 업(L)을 권장드려요.',
  },
  {
    size: 'L',
    waist_min: 32,
    waist_max: 34,
    similar_pct: 86,
    tip_default: '여유 있게 잘 맞아요.',
    tip_탄탄이: '탄탄이는 한 사이즈 업(XL)을 권장드려요.',
  },
  {
    size: 'XL',
    waist_min: 34,
    waist_max: 36,
    similar_pct: 80,
    tip_default: '루즈하게 입고 싶다면 추천해요.',
    tip_탄탄이: '탄탄이는 가장 큰 사이즈예요. 여유 있게 입어주세요.',
  },
];

async function fetchCSV(sheetName: string): Promise<string[][] | null> {
  if (!SHEET_ID) return null;
  try {
    const res = await fetch(csvUrl(sheetName), { cache: 'no-store' });
    if (!res.ok) return null;
    const text = await res.text();
    return parseCSV(text);
  } catch {
    return null;
  }
}

export async function fetchFemaleSizeDB(): Promise<FemaleSizeEntry[]> {
  const rows = await fetchCSV('여성');
  if (!rows || rows.length < 2) return FALLBACK_FEMALE;
  const [headers, ...data] = rows;
  const entries: FemaleSizeEntry[] = data.map((row) => {
    const r = toRecord(headers, row);
    return {
      size: (r.size as SizeLabel) || 'M',
      weight_min: num(r.weight_min),
      weight_max: num(r.weight_max),
      height_min: num(r.height_min),
      height_max: num(r.height_max),
      similar_pct: num(r.similar_pct),
      tip_default: r.tip_default || '',
      tip_탄탄이: r['tip_탄탄이'] || '',
      tip_츄잉캔디: r['tip_츄잉캔디'] || '',
      tip_마시멜로: r['tip_마시멜로'] || '',
      tip_리사이클: r['tip_리사이클'] || '',
    };
  });
  return entries.length > 0 ? entries : FALLBACK_FEMALE;
}

export async function fetchMaleSizeDB(): Promise<MaleSizeEntry[]> {
  const rows = await fetchCSV('남성');
  if (!rows || rows.length < 2) return FALLBACK_MALE;
  const [headers, ...data] = rows;
  const entries: MaleSizeEntry[] = data.map((row) => {
    const r = toRecord(headers, row);
    return {
      size: (r.size as SizeLabel) || 'M',
      waist_min: num(r.waist_min),
      waist_max: num(r.waist_max),
      similar_pct: num(r.similar_pct),
      tip_default: r.tip_default || '',
      tip_탄탄이: r['tip_탄탄이'] || '',
    };
  });
  return entries.length > 0 ? entries : FALLBACK_MALE;
}

export { FALLBACK_FEMALE, FALLBACK_MALE };
