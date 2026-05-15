'use client';

import { useState } from 'react';
import type { FemaleSizeEntry, Gender, MaleSizeEntry } from '@/types';

interface Props {
  gender: Gender;
  femaleEntries?: FemaleSizeEntry[];
  maleEntries?: MaleSizeEntry[];
  highlight?: string[];
}

export default function SizeChart({
  gender,
  femaleEntries,
  maleEntries,
  highlight = [],
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="rounded-2xl bg-white border border-oompaa-border overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-5 py-4 flex items-center justify-between text-xs font-semibold uppercase tracking-widest text-oompaa-black"
      >
        <span>전체 사이즈 차트</span>
        <span
          className={`transition-transform text-oompaa-point ${
            open ? 'rotate-180' : ''
          }`}
        >
          ▼
        </span>
      </button>

      {open && (
        <div className="px-2 pb-2">
          {gender === 'female' && femaleEntries ? (
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="bg-oompaa-black text-white text-[10px] font-semibold uppercase tracking-wider py-3 px-3 text-left rounded-l-lg">
                    Size
                  </th>
                  <th className="bg-oompaa-black text-white text-[10px] font-semibold uppercase tracking-wider py-3 px-3 text-right">
                    키(cm)
                  </th>
                  <th className="bg-oompaa-black text-white text-[10px] font-semibold uppercase tracking-wider py-3 px-3 text-right rounded-r-lg">
                    몸무게(kg)
                  </th>
                </tr>
              </thead>
              <tbody>
                {femaleEntries.map((e) => {
                  const isHl = highlight.includes(e.size);
                  return (
                    <tr
                      key={e.size}
                      className={
                        isHl
                          ? 'bg-oompaa-base'
                          : 'bg-white border-b border-oompaa-border last:border-b-0'
                      }
                    >
                      <td
                        className={`py-3 px-3 font-semibold ${
                          isHl ? 'text-oompaa-point' : 'text-oompaa-black'
                        }`}
                      >
                        {e.size}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-gray-600">
                        {e.height_min}-{e.height_max}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-gray-600">
                        {e.weight_min}-{e.weight_max}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : null}

          {gender === 'male' && maleEntries ? (
            <table className="w-full text-xs">
              <thead>
                <tr>
                  <th className="bg-oompaa-black text-white text-[10px] font-semibold uppercase tracking-wider py-3 px-3 text-left rounded-l-lg">
                    Size
                  </th>
                  <th className="bg-oompaa-black text-white text-[10px] font-semibold uppercase tracking-wider py-3 px-3 text-right rounded-r-lg">
                    허리(inch)
                  </th>
                </tr>
              </thead>
              <tbody>
                {maleEntries.map((e) => {
                  const isHl = highlight.includes(e.size);
                  return (
                    <tr
                      key={e.size}
                      className={
                        isHl
                          ? 'bg-oompaa-base'
                          : 'bg-white border-b border-oompaa-border last:border-b-0'
                      }
                    >
                      <td
                        className={`py-3 px-3 font-semibold ${
                          isHl ? 'text-oompaa-point' : 'text-oompaa-black'
                        }`}
                      >
                        {e.size}
                      </td>
                      <td className="py-3 px-3 text-right font-medium text-gray-600">
                        {e.waist_min}-{e.waist_max}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : null}
        </div>
      )}
    </div>
  );
}
