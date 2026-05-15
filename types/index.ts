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

export const SIZE_ORDER_FEMALE: SizeLabel[] = ['XS', 'S', 'M', 'L', 'XL'];
export const SIZE_ORDER_MALE: SizeLabel[] = ['S', 'M', 'L', 'XL'];

export const FABRIC_OPTIONS: FabricType[] = [
  '탄탄이',
  '츄잉캔디',
  '마시멜로',
  '리사이클',
  '잘모르겠어요',
];

export const BODY_TYPE_OPTIONS: { value: BodyType; label: string }[] = [
  { value: '바스트/골반', label: '바스트/골반이 발달한 편이에요' },
  { value: '토르소긴편', label: '토르소(상체 길이)가 긴 편이에요' },
  { value: '근육질', label: '근육질 체형이에요' },
];
