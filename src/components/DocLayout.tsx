import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import SEO from './SEO';
import { getToolGuide, type ToolGuideContent } from '../data/toolGuides';
import { getToolNotes } from '../data/toolNotes';
import { getToolMedia } from '../data/toolMedia';
import { blogPosts } from '../data/blogData';
import { blogPostsEn } from '../data/blogDataEn';
import { isEnglishPath, normalizePathname, withTrailingSlash } from '../lib/pathname';
import { toolStructuredData } from '../lib/structuredData';

export interface FAQItem {
  question: string;
  answer: string;
}

export interface RelatedTool {
  name: string;
  path: string;
  desc: string;
}

interface DocLayoutProps {
  seoTitle: string;
  seoDesc: string;
  title: string;
  description: string;
  instructions: string[];
  caveats: string[];
  faqs: FAQItem[];
  relatedTools: RelatedTool[];
  children: React.ReactNode;
  /** Replaces the shared guide for pages that have their own, such as size presets. */
  guideOverride?: ToolGuideContent;
  /** The page has no Korean version. */
  englishOnly?: boolean;
}

const DocLayout: React.FC<DocLayoutProps> = ({
  seoTitle,
  seoDesc,
  title,
  description,
  instructions,
  caveats,
  faqs,
  relatedTools,
  children,
  guideOverride,
  englishOnly
}) => {
  const location = useLocation();
  const pathname = normalizePathname(location.pathname);
  const isEn = isEnglishPath(pathname);
  const guide = guideOverride ?? getToolGuide(pathname, isEn);
  const notes = getToolNotes(englishOnly ? '/compress-pdf' : pathname, isEn);
  const media = getToolMedia(pathname, isEn);
  const toolPath = withTrailingSlash(pathname);
  const neutralToolPath = withTrailingSlash(pathname.replace(/^\/en(?=\/|$)/, '') || '/');
  // Guides whose own "related tools" list points at this tool, so tool and guide link both ways.
  const relatedGuides = (isEn ? blogPostsEn : blogPosts)
    .filter((post) => post.relatedTools.some((tool) => withTrailingSlash(tool.path.replace(/^\/en(?=\/|$)/, '') || '/') === neutralToolPath))
    .slice(0, 3);

  return (
    <article className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <SEO
        title={seoTitle}
        description={seoDesc}
        englishOnly={englishOnly}
        structuredData={toolStructuredData({ name: title, description: seoDesc, path: toolPath, isEn, faqs })}
      />

      {/* Header Info */}
      <div className="mb-8 text-center sm:text-left">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
        <p className="mt-2 text-lg text-slate-600">{description}</p>
        
        {/* Privacy Note */}
        <div className="mt-4 rounded-lg bg-violet-50 border border-violet-100 p-4 text-sm text-violet-800">
          <p className="mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-left text-sm font-bold text-violet-900">
            <span>{isEn ? 'No upload: your file stays on this device' : '업로드 없음: 파일이 이 기기를 떠나지 않습니다'}</span>
            <span className="text-xs font-semibold text-violet-700">{isEn ? 'Free · No sign-up · No watermark' : '무료 · 가입 없음 · 워터마크 없음'}</span>
          </p>
          <div className="flex gap-2">
            <span className="text-base">🛡️</span>
            <p className="text-left">
              {notes?.privacy ?? (isEn
                ? 'Files are processed in this browser tab and saved to your device.'
                : '파일은 이 브라우저 탭에서 처리되고 기기에 저장됩니다.')}
            </p>
          </div>
          <Link to={isEn ? '/en/privacy/' : '/privacy/'} className="mt-2 inline-block text-xs underline">
            {isEn ? 'Privacy policy' : '개인정보처리방침'}
          </Link>
        </div>
      </div>

      {/* Main Action Tool Component Area */}
      <section className="mb-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {children}

        {/* Tool-specific practical note inside the tool card */}
        {notes?.work && (
          <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <p className="flex items-start gap-1.5 text-left">
              <span>⚠️</span>
              <span>{notes.work}</span>
            </p>
          </div>
        )}
      </section>

      {guide && (
        <section className="mb-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="max-w-3xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
              {isEn ? 'Practical guide' : '도구 상세 가이드'}
            </p>
            <h2 className="mt-2 text-2xl font-bold text-slate-900">{guide.heading}</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-slate-600 sm:text-base">
              {guide.overview.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>
          </div>

          <dl className="mt-7 grid gap-3 sm:grid-cols-3">
            {guide.facts.map((fact) => (
              <div key={fact.label} className="rounded-xl bg-slate-50 p-4 ring-1 ring-slate-100">
                <dt className="text-xs font-semibold text-slate-500">{fact.label}</dt>
                <dd className="mt-1 text-sm font-bold text-slate-900">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-8 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">{guide.bestForTitle}</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                {guide.bestFor.map((item) => <li key={item} className="flex gap-2"><span className="text-violet-600">✓</span><span>{item}</span></li>)}
              </ul>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{guide.verifyTitle}</h3>
              <ul className="mt-3 space-y-2 text-sm leading-6 text-slate-600">
                {guide.verify.map((item) => <li key={item} className="flex gap-2"><span className="text-amber-600">•</span><span>{item}</span></li>)}
              </ul>
            </div>
          </div>
        </section>
      )}

      {media && (
        <section className="mb-12 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-violet-600">
            {isEn ? 'Tested on this site' : '이 사이트에서 직접 시험한 결과'}
          </p>
          <h2 className="mt-2 text-2xl font-bold text-slate-900">{media.heading}</h2>
          {media.intro && <p className="mt-3 text-sm leading-7 text-slate-600">{media.intro}</p>}
          {media.table && (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[28rem] border-collapse text-left text-sm">
                <caption className="pb-2 text-left text-xs text-slate-500">{media.table.caption}</caption>
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    {media.table.headers.map((header) => <th key={header} scope="col" className="py-2 pr-4 font-semibold">{header}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {media.table.rows.map((row) => (
                    <tr key={row.join('|')} className="border-b border-slate-100 text-slate-700">
                      {row.map((cell, index) => index === 0
                        ? <th key={index} scope="row" className="py-2 pr-4 font-medium text-slate-900">{cell}</th>
                        : <td key={index} className="py-2 pr-4">{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {media.shots.length > 0 && (
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {media.shots.map((shot) => (
                <figure key={shot.src} className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" className="h-auto w-full" />
                  <figcaption className="px-4 py-2 text-xs text-slate-500">{shot.caption}</figcaption>
                </figure>
              ))}
            </div>
          )}
          {media.note && <p className="mt-4 text-xs leading-6 text-slate-500">{media.note}</p>}
        </section>
      )}

      {/* Information Grid: How to & Warnings */}
      <div className="grid gap-8 md:grid-cols-2 mb-12">
        {/* Instructions */}
        <section className="rounded-xl border border-slate-150 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="text-violet-600">📝</span>
            {isEn ? "How to Use" : "사용 방법"}
          </h2>
          <ol className="list-decimal list-inside space-y-2.5 text-sm text-slate-650">
            {instructions.map((step, idx) => (
              <li key={idx} className="leading-relaxed pl-1">
                <span className="text-slate-700 font-medium">{step}</span>
              </li>
            ))}
          </ol>
        </section>

        {/* Caveats */}
        <section className="rounded-xl border border-slate-150 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
            <span className="text-amber-500">⚠️</span>
            {isEn ? "Caveats" : "주의사항"}
          </h2>
          <ul className="list-disc list-inside space-y-2.5 text-sm text-slate-650">
            {caveats.map((warn, idx) => (
              <li key={idx} className="leading-relaxed pl-1">
                <span className="text-slate-700 font-medium">{warn}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* FAQ Section */}
      <section className="mb-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-6 flex items-center gap-2">
          <span>❓</span>
          {isEn ? "Frequently Asked Questions (FAQ)" : "자주 묻는 질문 (FAQ)"}
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 flex items-start gap-2">
                <span className="text-violet-600 shrink-0 mt-0.5">Q.</span>
                <span>{faq.question}</span>
              </h3>
              <p className="mt-2 text-sm text-slate-600 pl-6 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {relatedGuides.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-slate-900 mb-4">{isEn ? 'Guides for this tool' : '이 도구와 함께 읽을 가이드'}</h2>
          <ul className="space-y-3">
            {relatedGuides.map((post) => (
              <li key={post.slug}>
                <Link to={`${isEn ? '/en' : ''}/blog/${post.slug}/`} className="block rounded-lg border border-slate-200 bg-white p-4 hover:border-violet-500 transition">
                  <span className="text-sm font-semibold text-slate-900">{post.title}</span>
                  <span className="mt-1 block text-xs text-slate-500">{post.description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Related Tools Links */}
      <section className="border-t border-slate-200 pt-8">
        <h2 className="text-xl font-bold text-slate-900 mb-6">
          {isEn ? "Other Useful Tools" : "다른 유용한 도구"}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {relatedTools.map((tool, idx) => (
            <Link 
              key={idx} 
              to={tool.path}
              className="group rounded-lg border border-slate-200 bg-white p-4 hover:border-violet-500 hover:shadow-sm transition"
            >
              <h3 className="text-sm font-semibold text-slate-950 group-hover:text-violet-600 transition">
                {tool.name}
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                {tool.desc}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
};

export default DocLayout;
