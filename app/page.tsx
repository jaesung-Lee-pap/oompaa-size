'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';

import StepsBar from '@/components/StepsBar';
import StepGender from '@/components/StepGender';
import StepFabric from '@/components/StepFabric';
import StepBody from '@/components/StepBody';
import StepResult from '@/components/StepResult';

import {
  fetchFemaleSizeDB,
  fetchMaleSizeDB,
  FALLBACK_FEMALE,
  FALLBACK_MALE,
} from '@/lib/fetchSizeDB';
import { recommendFemale } from '@/lib/recommendFemale';
import { recommendMale } from '@/lib/recommendMale';

import type {
  BodyType,
  FabricType,
  FemaleSizeEntry,
  Gender,
  MaleSizeEntry,
  RecommendResult,
} from '@/types';

type ResultData =
  | { gender: 'female'; result: RecommendResult<FemaleSizeEntry> }
  | { gender: 'male'; result: RecommendResult<MaleSizeEntry> };

const VALID_FABRICS: FabricType[] = [
  '탄탄이',
  '츄잉캔디',
  '마시멜로',
  '리사이클',
  '잘모르겠어요',
];

function isFabric(v: string | null): v is FabricType {
  return !!v && (VALID_FABRICS as string[]).includes(v);
}

function isGender(v: string | null): v is Gender {
  return v === 'female' || v === 'male';
}

function Advisor() {
  const searchParams = useSearchParams();

  const genderFromQR = useMemo(
    () => (isGender(searchParams.get('gender')) ? (searchParams.get('gender') as Gender) : null),
    [searchParams],
  );
  const fabricFromQR = useMemo(
    () => (isFabric(searchParams.get('fabric')) ? (searchParams.get('fabric') as FabricType) : null),
    [searchParams],
  );

  const [gender, setGender] = useState<Gender | null>(genderFromQR);
  const [fabric, setFabric] = useState<FabricType | null>(fabricFromQR);
  const [resultData, setResultData] = useState<ResultData | null>(null);

  const [femaleDB, setFemaleDB] = useState<FemaleSizeEntry[]>(FALLBACK_FEMALE);
  const [maleDB, setMaleDB] = useState<MaleSizeEntry[]>(FALLBACK_MALE);
  const [dbLoaded, setDbLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([fetchFemaleSizeDB(), fetchMaleSizeDB()]).then(([f, m]) => {
      if (!active) return;
      setFemaleDB(f);
      setMaleDB(m);
      setDbLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isGender(searchParams.get('gender'))) {
      setGender(searchParams.get('gender') as Gender);
    }
    if (isFabric(searchParams.get('fabric'))) {
      setFabric(searchParams.get('fabric') as FabricType);
    }
  }, [searchParams]);

  // 현재 step 계산
  let currentStep: 1 | 2 | 3 | 4 = 1;
  if (resultData) currentStep = 4;
  else if (gender && fabric) currentStep = 3;
  else if (gender) currentStep = 2;

  const handleBodySubmit = (data: {
    height?: number;
    weight?: number;
    waist?: number;
    bodyTypes: BodyType[];
  }) => {
    if (!gender || !fabric) return;
    if (gender === 'female' && data.height && data.weight) {
      const result = recommendFemale(
        femaleDB,
        data.height,
        data.weight,
        fabric,
        data.bodyTypes,
      );
      setResultData({ gender: 'female', result });
    } else if (gender === 'male' && data.waist) {
      const result = recommendMale(maleDB, data.waist);
      setResultData({ gender: 'male', result });
    }
  };

  const handleRestart = () => {
    setResultData(null);
    // QR 파라미터로 들어온 항목은 유지, 아니면 초기화
    if (!genderFromQR) setGender(null);
    if (!fabricFromQR) setFabric(null);
  };

  const handleBackFromFabric = () => {
    if (genderFromQR) return; // QR로 고정된 경우 뒤로 못 감
    setGender(null);
  };

  const handleBackFromBody = () => {
    if (fabricFromQR) {
      // 원단이 QR이면 성별까지 돌아가야 의미가 있음
      if (genderFromQR) return;
      setGender(null);
      return;
    }
    setFabric(null);
  };

  return (
    <>
      <StepsBar current={currentStep} />

      {!gender && <StepGender onSelect={setGender} />}

      {gender && !fabric && (
        <StepFabric onSelect={setFabric} onBack={handleBackFromFabric} />
      )}

      {gender && fabric && !resultData && (
        <StepBody
          gender={gender}
          onSubmit={handleBodySubmit}
          onBack={handleBackFromBody}
        />
      )}

      {resultData && gender && fabric && (
        <StepResult
          gender={gender}
          fabric={fabric}
          result={resultData.result}
          femaleEntries={resultData.gender === 'female' ? femaleDB : undefined}
          maleEntries={resultData.gender === 'male' ? maleDB : undefined}
          onRestart={handleRestart}
        />
      )}

      {!dbLoaded && (
        <div className="text-center text-[10px] uppercase tracking-widest font-medium text-oompaa-black/40 mt-4">
          최신 사이즈 데이터를 불러오는 중...
        </div>
      )}
    </>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="text-oompaa-black/50 text-sm font-medium">로딩 중...</div>
      }
    >
      <Advisor />
    </Suspense>
  );
}
