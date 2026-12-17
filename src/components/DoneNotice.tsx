import React from 'react';
import { describeDone, type DoneInfo } from '../lib/doneInfo';

export type { DoneInfo };

/** A short confirmation shown after a tool has finished and handed its file to the browser. */
const DoneNotice: React.FC<{ info: DoneInfo | null; isEn: boolean }> = ({ info, isEn }) => {
  if (!info) return null;
  return (
    <div role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
      <p className="font-semibold">
        {isEn ? '✓ Done. Your browser started downloading ' : '✓ 완료했습니다. 브라우저가 다운로드를 시작했습니다: '}
        <span className="break-all">{describeDone(info, isEn)}</span>
      </p>
      <p className="mt-1 text-xs text-emerald-800">
        {isEn
          ? 'If nothing appears, check your browser’s download list or allow downloads for this site.'
          : '파일이 보이지 않으면 브라우저의 다운로드 목록을 확인하거나 이 사이트의 다운로드를 허용해 주세요.'}
      </p>
    </div>
  );
};

export default DoneNotice;
