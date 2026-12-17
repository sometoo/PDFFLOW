import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import SEO from '../components/SEO';
import { operatorDetails, siteOperator } from '../data/siteOperator';

type Topic = 'bug' | 'feature' | 'content' | 'privacy' | 'other';

const toolNames = {
  en: ['Merge PDF', 'Split PDF', 'Extract PDF Pages', 'Delete PDF Pages', 'Rotate PDF', 'JPG to PDF', 'PDF to JPG', 'PDF to Word', 'PDF Metadata Viewer', 'Remove PDF Metadata', 'Not about a tool'],
  ko: ['PDF 병합', 'PDF 분할', 'PDF 페이지 추출', 'PDF 페이지 삭제', 'PDF 회전', 'JPG PDF 변환', 'PDF JPG 변환', 'PDF Word 변환', 'PDF 메타데이터 확인', 'PDF 메타데이터 제거', '도구와 관계없는 문의']
};

const copy = {
  en: {
    seoTitle: 'Contact PDFFlow - Report a Problem or Send Feedback',
    seoDesc: 'Email PDFFlow about a tool that failed, a mistake in a guide, a privacy question or an idea for a new tool. The support address and what to include are listed here.',
    h1: 'Contact PDFFlow',
    intro: 'Use this page to report a tool that did not work, point out a mistake in one of our guides, ask how a file is handled, or suggest a tool. Every message goes to the same inbox and is read by the person who maintains the site.',
    emailLabel: 'Support email',
    operatorTitle: 'Who runs PDFFlow',
    formTitle: 'Write your message',
    formNote: 'This form does not send anything by itself. It fills in a new email in your own mail app, and you can review or edit it before sending.',
    topicLabel: 'What is it about?',
    topics: { bug: 'A tool did not work', feature: 'Idea for a tool or feature', content: 'Mistake in a guide or article', privacy: 'Privacy or how files are handled', other: 'Something else' } as Record<Topic, string>,
    toolLabel: 'Which tool?',
    deviceLabel: 'Device and browser',
    devicePlaceholder: 'For example: iPhone 15, Safari',
    messageLabel: 'What happened?',
    messagePlaceholder: 'What you did, what you expected, and what you saw instead. Copy any error message word for word.',
    submit: 'Open in my email app',
    fallback: 'If nothing opens, copy the address above and email us from any mail service.',
    includeTitle: 'What helps us find the problem',
    include: [
      'The tool and the step where it stopped, such as “after pressing Merge PDF”.',
      'The exact error text, or a screenshot of the screen without your document showing.',
      'Your device and browser, and roughly how large the file was (pages and MB).',
      'Whether the same file works in another browser.'
    ],
    warnTitle: 'Please do not attach the document itself.',
    warnBody: 'The tools process files in your browser, so we never receive them and do not need them to investigate. A description of the file is enough, and it keeps contracts, IDs and financial records out of email.',
    otherTitle: 'Related pages',
    links: [
      { to: '/en/privacy/', label: 'Privacy policy' },
      { to: '/en/editorial-policy/', label: 'How we write and correct guides' },
      { to: '/en/about/', label: 'About PDFFlow' }
    ],
    subjectPrefix: 'PDFFlow',
    bodyLabels: { topic: 'Topic', tool: 'Tool', device: 'Device and browser', message: 'Details' }
  },
  ko: {
    seoTitle: '문의하기 - PDFFlow 오류 신고와 의견 보내기',
    seoDesc: '작동하지 않은 도구, 가이드의 잘못된 내용, 파일 처리 방식에 대한 질문, 새 도구 제안을 PDFFlow에 이메일로 보내 주세요. 문의 주소와 함께 적어 주시면 좋은 내용을 안내합니다.',
    h1: '문의하기',
    intro: '도구가 제대로 작동하지 않았을 때, 가이드에서 틀린 내용을 발견했을 때, 파일이 어떻게 처리되는지 궁금할 때, 필요한 도구가 있을 때 이 페이지를 이용해 주세요. 모든 문의는 같은 메일함으로 들어가며 사이트를 관리하는 사람이 직접 읽습니다.',
    emailLabel: '문의 이메일',
    operatorTitle: '운영 정보',
    formTitle: '문의 내용 작성',
    formNote: '이 양식은 직접 전송하지 않습니다. 사용 중인 메일 앱에 새 메일을 채워 열어 주며, 보내기 전에 내용을 확인하고 고칠 수 있습니다.',
    topicLabel: '문의 종류',
    topics: { bug: '도구가 작동하지 않음', feature: '도구·기능 제안', content: '가이드·글의 잘못된 내용', privacy: '개인정보·파일 처리 문의', other: '기타' } as Record<Topic, string>,
    toolLabel: '관련 도구',
    deviceLabel: '기기와 브라우저',
    devicePlaceholder: '예: 갤럭시 S24, 삼성 인터넷',
    messageLabel: '어떤 일이 있었나요?',
    messagePlaceholder: '어떤 작업을 했는지, 무엇을 기대했는지, 실제로 어떻게 됐는지 적어 주세요. 오류 메시지는 그대로 옮겨 주세요.',
    submit: '메일 앱에서 열기',
    fallback: '메일 앱이 열리지 않으면 위 주소를 복사해 사용하는 메일 서비스에서 보내 주세요.',
    includeTitle: '원인을 찾는 데 도움이 되는 정보',
    include: [
      '사용한 도구와 멈춘 단계 (예: "PDF 병합하기 버튼을 누른 뒤")',
      '오류 문구 그대로, 또는 문서 내용이 보이지 않게 찍은 화면 캡처',
      '기기와 브라우저, 대략적인 파일 크기 (페이지 수와 MB)',
      '같은 파일이 다른 브라우저에서는 되는지 여부'
    ],
    warnTitle: '문서 파일은 첨부하지 말아 주세요.',
    warnBody: '도구는 브라우저 안에서 파일을 처리하므로 PDFFlow는 파일을 받지 않으며, 원인을 확인하는 데도 원본이 필요하지 않습니다. 파일에 대한 설명만으로 충분하고, 계약서·신분증·금융 자료가 메일로 오가는 일도 막을 수 있습니다.',
    otherTitle: '함께 보면 좋은 페이지',
    links: [
      { to: '/privacy/', label: '개인정보처리방침' },
      { to: '/editorial-policy/', label: '가이드 작성·수정 원칙' },
      { to: '/about/', label: 'PDFFlow 소개' }
    ],
    subjectPrefix: 'PDFFlow 문의',
    bodyLabels: { topic: '문의 종류', tool: '관련 도구', device: '기기와 브라우저', message: '내용' }
  }
};

const Contact: React.FC = () => {
  const location = useLocation();
  const isEn = location.pathname.startsWith('/en');
  const t = isEn ? copy.en : copy.ko;
  const tools = isEn ? toolNames.en : toolNames.ko;
  const details = operatorDetails(isEn);
  const email = siteOperator.supportEmail;

  const [topic, setTopic] = useState<Topic>('bug');
  const [tool, setTool] = useState(tools[0]);
  const [device, setDevice] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const subject = `${t.subjectPrefix}: ${t.topics[topic]} (${tool})`;
    const body = [
      `${t.bodyLabels.topic}: ${t.topics[topic]}`,
      `${t.bodyLabels.tool}: ${tool}`,
      `${t.bodyLabels.device}: ${device}`,
      '',
      `${t.bodyLabels.message}:`,
      message
    ].join('\n');
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const fieldClass = 'mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <SEO title={t.seoTitle} description={t.seoDesc} />

      <h1 className="text-3xl font-extrabold text-slate-900 mb-6">{t.h1}</h1>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-slate-600 leading-relaxed">{t.intro}</p>

        <div className="my-6 bg-slate-50 border border-slate-100 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span className="text-slate-500 text-sm font-semibold">{t.emailLabel}</span>
          <a href={`mailto:${email}`} className="text-violet-600 font-bold text-lg hover:underline break-all">
            {email}
          </a>
        </div>

        {details.length > 0 && (
          <div className="mb-6">
            <h2 className="text-base font-bold text-slate-900 mb-3">{t.operatorTitle}</h2>
            <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-[10rem_1fr]">
              {details.map((item) => (
                <React.Fragment key={item.label}>
                  <dt className="font-semibold text-slate-500">{item.label}</dt>
                  <dd className="text-slate-800">{item.value}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        )}

        <h2 className="text-base font-bold text-slate-900 mb-1">{t.formTitle}</h2>
        <p className="text-xs text-slate-500 mb-4">{t.formNote}</p>
        <form onSubmit={handleSubmit} className="space-y-4 mb-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              {t.topicLabel}
              <select className={fieldClass} value={topic} onChange={(e) => setTopic(e.target.value as Topic)}>
                {(Object.keys(t.topics) as Topic[]).map((key) => (
                  <option key={key} value={key}>{t.topics[key]}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-medium text-slate-700">
              {t.toolLabel}
              <select className={fieldClass} value={tool} onChange={(e) => setTool(e.target.value)}>
                {tools.map((name) => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium text-slate-700">
            {t.deviceLabel}
            <input className={fieldClass} value={device} onChange={(e) => setDevice(e.target.value)} placeholder={t.devicePlaceholder} />
          </label>
          <label className="block text-sm font-medium text-slate-700">
            {t.messageLabel}
            <textarea className={`${fieldClass} min-h-32`} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.messagePlaceholder} required />
          </label>
          <button type="submit" className="rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700">
            {t.submit}
          </button>
          <p className="text-xs text-slate-500">{t.fallback}</p>
        </form>

        <h2 className="text-base font-bold text-slate-900 mb-3">{t.includeTitle}</h2>
        <ul className="list-disc list-inside space-y-2 text-sm text-slate-600 mb-8">
          {t.include.map((line) => <li key={line}>{line}</li>)}
        </ul>

        <div className="rounded-lg bg-amber-50 border border-amber-100 p-4 text-xs text-amber-800">
          <div className="flex gap-2">
            <span className="text-sm">⚠️</span>
            <div>
              <p className="font-semibold mb-1">{t.warnTitle}</p>
              <p className="leading-relaxed">{t.warnBody}</p>
            </div>
          </div>
        </div>

        <h2 className="text-base font-bold text-slate-900 mt-8 mb-3">{t.otherTitle}</h2>
        <ul className="space-y-1 text-sm">
          {t.links.map((link) => (
            <li key={link.to}>
              <Link to={link.to} className="text-violet-600 hover:underline">{link.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Contact;
