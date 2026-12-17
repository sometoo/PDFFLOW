import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import SEO from '../components/SEO';

const EditorialPolicy: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');

  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SEO
        title={isEn ? 'Editorial Policy - PDFFlow' : '콘텐츠 운영 원칙 - PDFFlow'}
        description={isEn
          ? 'How PDFFlow creates, tests, reviews, and corrects its PDF guides and tool documentation.'
          : 'PDFFlow가 PDF 도구 설명과 가이드를 작성하고 테스트하며 수정하는 기준을 공개합니다.'}
      />

      <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">PDFFlow Standards</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
        {isEn ? 'Editorial Policy' : '콘텐츠 운영 원칙'}
      </h1>
      <p className="mt-4 text-base leading-7 text-slate-600">
        {isEn
          ? 'PDFFlow publishes practical documentation for the tools available on this site. This page explains who is responsible for the content and how technical claims are checked.'
          : 'PDFFlow는 이 사이트에서 실제 제공하는 도구를 기준으로 사용법과 주의사항을 작성합니다. 이 페이지에서는 콘텐츠 책임 주체와 기술 설명을 확인하는 방식을 공개합니다.'}
      </p>

      <div className="mt-10 space-y-8 border-t border-slate-200 pt-10 text-sm leading-7 text-slate-600">
        <section>
          <h2 className="text-xl font-bold text-slate-900">{isEn ? 'Publisher and responsibility' : '운영 및 콘텐츠 책임'}</h2>
          <p className="mt-2">
            {isEn
              ? 'PDFFlow is an independently operated web utility. Its operator is responsible for the site content and accepts corrections through the public support address. AI tools assist with development and documentation; technical statements are checked against implementation and the recorded tests below. This is not an independent expert certification or legal, accounting, or security advice.'
              : 'PDFFlow는 독립적으로 운영되는 웹 도구입니다. 사이트 운영자가 콘텐츠를 관리하고 공개된 지원 이메일로 수정 요청을 받습니다. 개발과 문서 작성에 AI 도구를 활용하며, 기술 설명은 구현 내용과 아래에 기록한 테스트를 기준으로 확인합니다. 외부 전문가의 인증이나 법률·회계·보안 자문을 뜻하지 않습니다.'}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">{isEn ? 'How guides are tested' : '가이드 검증 방식'}</h2>
          <p className="mt-2">
            {isEn
              ? 'Guides explain the available controls, expected output and known limitations. Example workflows are illustrative, not customer testimonials. OCR can misread characters, and table cells, columns, images and exact formatting are not reliably reconstructed. Check names, numbers and reading order against the source. We do not claim every browser or document type has been tested.'
              : '가이드는 도구의 설정, 결과 파일, 알려진 한계를 설명합니다. 활용 상황은 설명을 위한 예시이며 고객 후기가 아닙니다. OCR은 글자를 잘못 읽을 수 있고 표의 셀, 다단, 이미지, 정밀한 서식은 온전히 복원되지 않습니다. 이름·숫자·읽기 순서를 원본과 대조하세요. 모든 브라우저와 문서 형식을 검증했다고 주장하지 않습니다.'}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">{isEn ? 'Recorded examples — September 14, 2026' : '확인한 예시 — 2026년 9월 14일'}</h2>
          <p className="mt-2">{isEn
            ? 'In desktop Microsoft Edge on the live site, a generated 3000 × 2000 JPEG containing invoice-style text was converted with Balanced quality: 756,447 input bytes became a 285,636-byte PDF. This is one synthetic example, not an average reduction or a promise for your photos.'
            : '운영 사이트의 데스크톱 Microsoft Edge에서 청구서 형식의 글자를 넣은 3000 × 2000 JPEG를 균형 품질로 변환했습니다. 756,447바이트 이미지가 285,636바이트 PDF로 만들어졌습니다. 합성 샘플 한 건의 결과이며 평균 감소율이나 모든 사진에 대한 보장은 아닙니다.'}</p>
          <p className="mt-2">{isEn
            ? 'Image-only PDFs containing “Invoice number 12345. Payment received.” and the Korean test sentence “한글 문서 변환 테스트 12345” produced DOCX files containing those strings. We also checked a two-page PDF-to-JPG ZIP and a four-page merged PDF. These checks do not measure OCR accuracy across a document collection, handwriting, tables, or exact Word layout. Safari and physical mobile devices were not included.'
            : '“Invoice number 12345. Payment received.”와 “한글 문서 변환 테스트 12345”가 적힌 이미지 전용 PDF에서 해당 글자가 포함된 DOCX를 확인했습니다. 두 페이지 PDF의 JPG ZIP 변환과 네 페이지 병합 결과도 확인했습니다. 이 검사는 여러 문서에 걸친 OCR 정확도, 손글씨·표 인식, Word 원본 배치 복원을 검증한 것이 아닙니다. Safari와 실제 모바일 기기는 포함하지 않았습니다.'}</p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">{isEn ? 'Corrections and updates' : '수정 및 업데이트'}</h2>
          <p className="mt-2">
            {isEn
              ? 'Tool behavior and browser compatibility can change. Material corrections are reflected in the affected guide, and review dates are shown on articles. If you find an error, include the page URL, browser, and a description of the issue without attaching a private document.'
              : '도구 동작과 브라우저 호환성은 바뀔 수 있습니다. 중요한 수정은 해당 가이드에 반영하고 아티클에는 검토일을 표시합니다. 오류를 발견하면 민감한 원본 문서를 첨부하지 말고 페이지 주소, 브라우저, 재현 상황을 보내주세요.'}
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900">{isEn ? 'Advertising independence' : '광고와 콘텐츠의 분리'}</h2>
          <p className="mt-2">
            {isEn
              ? 'Advertising may support the operating cost of the free tools, but advertisers do not select topics, approve conclusions, or receive access to documents selected in the tools. Sponsored content is not currently published.'
              : '무료 도구 운영 비용을 위해 광고가 사용될 수 있지만 광고주가 주제나 결론을 정하거나 도구에서 선택한 문서에 접근하지 않습니다. 현재 협찬 콘텐츠는 발행하지 않습니다.'}
          </p>
        </section>
      </div>

      <div className="mt-10 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
        <p>{isEn ? 'Last updated: September 15, 2026' : '최종 수정일: 2026년 9월 15일'}</p>
        <p className="mt-2">
          <Link to={isEn ? '/en/contact/' : '/contact/'} className="font-semibold text-violet-600 hover:underline">
            {isEn ? 'Send a correction or question' : '수정 요청 또는 문의하기'}
          </Link>
        </p>
      </div>
    </article>
  );
};

export default EditorialPolicy;
