/**
 * Measured results and real screenshots for each tool page.
 *
 * Every number here was measured on 2026-12-17 with files we made ourselves
 * (no personal data). Each language shows screenshots of its own interface,
 * taken in headless Chrome from this code with English-named test files.
 * Keep this file honest: if a tool changes, measure again.
 */

export interface ToolShot {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption: string;
}

export interface ToolMedia {
  heading: string;
  intro?: string;
  table?: { caption: string; headers: string[]; rows: string[][] };
  shots: ToolShot[];
  note?: string;
}

type Localized = { ko: ToolMedia; en: ToolMedia };

const shot = (
  tool: string,
  height: number,
  alt: string,
  caption: string,
  lang: 'ko' | 'en' = 'ko',
  width = 854
): ToolShot => ({
  src: `/screens/${tool}-${lang}.webp`,
  alt,
  width,
  height,
  caption
});

const enShot = (tool: string, height: number, alt: string, caption: string) => shot(tool, height, alt, caption, 'en', 848);

const KO_DATE = '2026년 12월 17일, 데스크톱 크롬 계열 브라우저에서 측정했습니다.';
const EN_DATE = 'Measured on 17 December 2026 in a desktop Chromium browser.';

const media: Record<string, Localized> = {
  '/compress-pdf': {
    ko: {
      heading: '샘플 PDF 5개를 이 도구로 줄여 본 결과',
      intro: '직접 만든 시험 파일을 크롬에서 이 페이지의 도구로 압축했습니다. 사진과 스캔이 많은 파일은 크게 줄었고, 글자만 있는 파일은 거의 줄지 않았습니다.',
      table: {
        caption: '원본 크기와 단계별 결과 (KB = 1,024바이트)',
        headers: ['파일', '원본', '약하게 (200dpi)', '권장 (150dpi)', '강하게 (100dpi)'],
        rows: [
          ['휴대폰 사진 3장, A4 3쪽', '10.9 MB', '1.00 MB', '301 KB', '108 KB'],
          ['PNG로 저장된 스캔 1쪽', '2.06 MB', '104 KB', '39 KB', '20 KB'],
          ['사진 위주 보고서 3쪽', '690 KB', '471 KB', '401 KB', '109 KB'],
          ['이미 압축된 스캔 2쪽', '207 KB', '143 KB', '72 KB', '37 KB'],
          ['글자만 있는 문서', '233 KB', '224 KB', '224 KB', '224 KB']
        ]
      },
      shots: [shot('compress-pdf', 724, 'PDF 압축 화면: 690KB 사진 보고서 3쪽을 권장 단계로 압축해 압축 전 690KB, 압축 후 401KB, 42% 줄어든 결과', '결과 칸에 정확한 바이트 수와 다시 저장한 이미지 수가 나옵니다.', 'ko', 848)],
      note: `${KO_DATE} 이미지를 다시 저장하는 JPEG 인코더는 브라우저마다 달라서 사파리나 파이어폭스에서는 결과가 몇 % 다를 수 있습니다. 글자만 있는 문서는 크기 대부분이 글꼴과 글자 정보라 이 도구로는 거의 줄지 않습니다.`
    },
    en: {
      heading: 'What this tool did to five sample PDFs',
      intro: 'We ran test files we made ourselves through this page in Chrome. Photo-heavy and scanned files shrank a lot; a text-only file barely changed.',
      table: {
        caption: 'Original size and result per level (KB = 1,024 bytes)',
        headers: ['File', 'Original', 'Light (200 dpi)', 'Recommended (150 dpi)', 'Strong (100 dpi)'],
        rows: [
          ['3 phone photos on 3 A4 pages', '10.9 MB', '1.00 MB', '301 KB', '108 KB'],
          ['1 scanned page stored as PNG', '2.06 MB', '104 KB', '39 KB', '20 KB'],
          ['3-page photo report', '690 KB', '471 KB', '401 KB', '109 KB'],
          ['2-page scan, already compressed', '207 KB', '143 KB', '72 KB', '37 KB'],
          ['Text-only document', '233 KB', '224 KB', '224 KB', '224 KB']
        ]
      },
      shots: [enShot('compress-pdf', 724, 'Compress PDF screen: a 690 KB three-page photo report at the Recommended level, showing Before 690 KB, After 401 KB, Saved 42%', 'The result panel shows the exact size and how many images were re-encoded.')],
      note: `${EN_DATE} Each browser has its own JPEG encoder, so Safari or Firefox can give results a few percent different. A text-only PDF is mostly fonts and text, which this tool leaves alone, so it hardly shrinks.`
    }
  },
  '/pdf-merge': {
    ko: {
      heading: '두 파일을 합쳐 본 결과',
      table: {
        caption: '입력과 결과',
        headers: ['입력', '결과', '걸린 시간'],
        rows: [
          ['5쪽 텍스트 PDF 6.66 KB + 2쪽 텍스트 PDF 3.11 KB', '7쪽 merged.pdf', '1초 이내'],
          ['입력 칸 5개·책갈피 2개가 있는 양식 PDF + 2쪽 PDF', '4쪽 PDF, 칸 모양은 남지만 입력 칸 0개·책갈피 0개', '1초 이내']
        ]
      },
      shots: [shot('pdf-merge', 384, 'PDF 합치기 화면: 대기 중인 PDF 두 개와 순서 바꾸기 화살표, PDF 병합하기 버튼', '파일 두 개를 넣은 화면. 화살표로 순서를 바꿉니다.')],
      note: `${KO_DATE} 파일을 1개만 넣고 실행하면 안내가 뜹니다.`
    },
    en: {
      heading: 'What happened when we merged two files',
      table: {
        caption: 'Input and result',
        headers: ['Input', 'Result', 'Time'],
        rows: [
          ['5-page text PDF (6.66 KB) + 2-page text PDF (3.11 KB)', '7-page merged.pdf', 'under 1 second'],
          ['Form with 5 fields and 2 bookmarks + a 2-page PDF', '4-page PDF; the fields still show but 0 work as fields, 0 bookmarks', 'under 1 second']
        ]
      },
      shots: [enShot('pdf-merge', 397, 'Merge PDF screen: two queued PDFs with up and down arrows to change the order and a Merge PDF button', 'Two files queued. Use the arrows to change the order.')],
      note: `${EN_DATE} Running the tool with only one file shows a message asking for a second one.`
    }
  },
  '/pdf-split': {
    ko: {
      heading: '5쪽 PDF를 나눠 본 결과',
      table: {
        caption: '입력: 5쪽 6.66 KB PDF',
        headers: ['옵션', '결과', '걸린 시간'],
        rows: [
          ['모든 페이지 분할', '1쪽짜리 PDF 5개가 든 ZIP', '1초 이내'],
          ['범위 1-2, 4-5', '범위별 PDF 2개가 든 ZIP', '1초 이내'],
          ['범위 4-8 (없는 쪽 포함)', '실행되지 않고 안내 표시', '—']
        ]
      },
      shots: [shot('pdf-split', 582, 'PDF 분할 화면: 범위 지정 분할을 고르고 1-2, 4-5를 입력한 모습', '범위를 쉼표로 나눠 입력한 화면.')],
      note: KO_DATE
    },
    en: {
      heading: 'Splitting a 5-page PDF',
      table: {
        caption: 'Input: a 5-page PDF of 6.66 KB',
        headers: ['Option', 'Result', 'Time'],
        rows: [
          ['Split every page', 'ZIP with five 1-page PDFs', 'under 1 second'],
          ['Ranges 1-2, 4-5', 'ZIP with two PDFs, one per range', 'under 1 second'],
          ['Range 4-8 (past the last page)', 'Stopped with a message, no file', '—']
        ]
      },
      shots: [enShot('pdf-split', 647, 'Split PDF screen: Split by page ranges selected with 1-2, 4-5 typed in the range box', 'Ranges are separated by commas; each range becomes its own PDF.')],
      note: EN_DATE
    }
  },
  '/pdf-extract-pages': {
    ko: {
      heading: '쪽 번호를 섞어 입력해 본 결과',
      table: {
        caption: '입력: 5쪽 6.66 KB PDF',
        headers: ['입력한 쪽', '결과 파일의 쪽 순서', '걸린 시간'],
        rows: [['5, 2-3', '3쪽 PDF, 입력한 순서대로 5·2·3쪽', '1초 이내']]
      },
      shots: [shot('pdf-extract-pages', 494, '페이지 추출 화면: 추출할 페이지 칸에 5, 2-3을 입력한 모습', '쪽 번호와 범위를 함께 입력할 수 있습니다.')],
      note: `${KO_DATE} 입력한 순서 그대로 저장되므로, 같은 쪽을 두 번 적거나 순서를 바꿔 적으면 그대로 반영됩니다.`
    },
    en: {
      heading: 'Typing pages out of order',
      table: {
        caption: 'Input: a 5-page PDF of 6.66 KB',
        headers: ['Pages typed', 'Page order in the result', 'Time'],
        rows: [['5, 2-3', '3-page PDF with pages 5, 2, 3 in the order typed', 'under 1 second']]
      },
      shots: [enShot('pdf-extract-pages', 507, 'Extract pages screen: 5, 2-3 typed in the pages to extract box for a five-page PDF', 'Page numbers and ranges can be mixed.')],
      note: `${EN_DATE} Pages are saved in the order you type them, so you can also use this tool to reorder or repeat pages.`
    }
  },
  '/pdf-delete-pages': {
    ko: {
      heading: '페이지를 지워 본 결과',
      table: {
        caption: '입력: 5쪽 6.66 KB PDF',
        headers: ['지울 쪽', '결과', '걸린 시간'],
        rows: [
          ['2, 4', '3쪽 deleted-pages.pdf', '1초 이내'],
          ['1-5 (전부)', '실행되지 않음: 최소 1쪽은 남겨야 한다는 안내', '—']
        ]
      },
      shots: [shot('pdf-delete-pages', 494, '페이지 삭제 화면: 삭제할 페이지 칸에 2, 4를 입력한 모습', '지울 쪽만 적으면 나머지가 새 파일로 저장됩니다.')],
      note: KO_DATE
    },
    en: {
      heading: 'Deleting pages from a 5-page PDF',
      table: {
        caption: 'Input: a 5-page PDF of 6.66 KB',
        headers: ['Pages to delete', 'Result', 'Time'],
        rows: [
          ['2, 4', '3-page deleted-pages.pdf', 'under 1 second'],
          ['1-5 (every page)', 'Stopped: at least one page has to stay', '—']
        ]
      },
      shots: [enShot('pdf-delete-pages', 491, 'Delete pages screen: 2, 4 typed in the pages to delete box', 'Type only the pages to remove; the rest are saved as a new file.')],
      note: EN_DATE
    }
  },
  '/pdf-rotate': {
    ko: {
      heading: '스캔 PDF를 돌려 본 결과',
      table: {
        caption: '입력: 이미지로 된 2쪽 PDF 206.77 KB',
        headers: ['선택한 각도', '결과', '걸린 시간'],
        rows: [['상하반전 180°', '두 쪽 모두 180° 돌아간 rotated.pdf', '1초 이내']]
      },
      shots: [shot('pdf-rotate', 509, 'PDF 회전 화면: 우측 90도, 상하반전 180도, 좌측 90도 중 180도를 고른 모습', '세 가지 각도 중 하나를 고릅니다.')],
      note: `${KO_DATE} 선택한 각도는 모든 페이지에 똑같이 적용됩니다. 한 쪽만 돌리려면 그 쪽을 추출해 돌린 뒤 다시 합쳐야 합니다.`
    },
    en: {
      heading: 'Rotating a scanned PDF',
      table: {
        caption: 'Input: a 2-page image PDF of 206.77 KB',
        headers: ['Angle', 'Result', 'Time'],
        rows: [['180° (upside down)', 'rotated.pdf with both pages turned 180°', 'under 1 second']]
      },
      shots: [enShot('pdf-rotate', 522, 'Rotate PDF screen: 90 degrees clockwise, flip 180 degrees and 90 degrees counter-clockwise, with flip 180 selected', 'Pick one of three angles; it applies to every page.')],
      note: `${EN_DATE} The angle applies to every page. To turn one page only, extract it, rotate it and merge it back.`
    }
  },
  '/jpg-to-pdf': {
    ko: {
      heading: '휴대폰 사진 2장으로 품질별 크기를 비교한 결과',
      table: {
        caption: '입력: 3024×4032 사진 2장, 합계 7.26 MB',
        headers: ['품질', 'PDF 크기', '원본 대비'],
        rows: [
          ['원본', '7.26 MB', '100%'],
          ['고화질', '2.97 MB', '약 41%'],
          ['균형 (권장)', '840.57 KB', '약 11%'],
          ['작은 용량', '364.24 KB', '약 5%']
        ]
      },
      shots: [shot('jpg-to-pdf', 563, 'JPG PDF 변환 화면: 균형 품질로 변환한 뒤 PDF 완성 840.57 KB, 원본 이미지 합계 7.26 MB가 표시된 모습', '변환이 끝나면 결과 크기와 원본 합계가 함께 표시됩니다.')],
      note: `${KO_DATE} 모든 모드가 몇 초 안에 끝났습니다. 화면으로 볼 문서는 균형, 인쇄할 문서는 고화질을 권합니다.`
    },
    en: {
      heading: 'Two phone photos at each quality setting',
      table: {
        caption: 'Input: two 3024×4032 photos, 7.26 MB in total',
        headers: ['Quality', 'PDF size', 'Share of original'],
        rows: [
          ['Original', '7.26 MB', '100%'],
          ['High', '2.97 MB', 'about 41%'],
          ['Balanced (recommended)', '840.57 KB', 'about 11%'],
          ['Small file', '364.24 KB', 'about 5%']
        ]
      },
      shots: [enShot('jpg-to-pdf', 560, 'JPG to PDF screen after converting two phone photos at Balanced quality: PDF ready 835.59 KB, input images 7.26 MB', 'After converting, the PDF size is shown next to the total size of the photos.')],
      note: `${EN_DATE} Every mode finished within a few seconds. Balanced suits documents read on screen; choose High for printing.`
    }
  },
  '/pdf-to-jpg': {
    ko: {
      heading: '5쪽 PDF를 이미지로 바꿔 본 결과',
      table: {
        caption: '입력: 5쪽 6.66 KB PDF',
        headers: ['옵션', '결과', '걸린 시간'],
        rows: [['모든 페이지 변환', 'JPG 5장이 든 ZIP (약 144ppi, JPEG 품질 90%)', '1~2초']]
      },
      shots: [shot('pdf-to-jpg', 563, 'PDF JPG 변환 화면: 모든 페이지 변환과 특정 페이지 지정 옵션', '모든 페이지 또는 원하는 쪽만 고를 수 있습니다.')],
      note: `${KO_DATE} ZIP 안의 파일 이름은 page-1.jpg, page-2.jpg처럼 쪽 번호로 붙습니다.`
    },
    en: {
      heading: 'Turning a 5-page PDF into images',
      table: {
        caption: 'Input: a 5-page PDF of 6.66 KB',
        headers: ['Option', 'Result', 'Time'],
        rows: [['Convert every page', 'ZIP with 5 JPGs (about 144 ppi, JPEG quality 90%)', '1–2 seconds']]
      },
      shots: [enShot('pdf-to-jpg', 576, 'PDF to JPG screen: options to convert all five pages or only specific pages', 'Convert every page or only the pages you list.')],
      note: `${EN_DATE} Files inside the ZIP are named by page number: page-1.jpg, page-2.jpg and so on.`
    }
  },
  '/pdf-to-word': {
    ko: {
      heading: '글자 없는 스캔 PDF를 OCR로 바꿔 본 결과',
      table: {
        caption: '입력: 글자 정보가 없는 이미지형 2쪽 PDF 206.77 KB (1쪽 한글, 2쪽 영어)',
        headers: ['OCR 언어', '결과', '걸린 시간'],
        rows: [['English + Korean', 'DOCX 다운로드와 "다운로드 완료" 안내', '약 8초']]
      },
      shots: [shot('pdf-to-word', 582, 'PDF Word 변환 화면: OCR 언어 English와 Korean을 고르고 변환이 끝나 다운로드 완료 안내가 나온 모습', '변환 중에는 진행 쪽수가 표시되고, 끝나면 확인할 점을 알려 줍니다.')],
      note: `${KO_DATE} 처음 OCR을 쓸 때는 인식 엔진과 언어 데이터를 내려받느라 더 오래 걸립니다. 결과의 숫자와 표는 원본과 꼭 비교하세요.`
    },
    en: {
      heading: 'OCR on a scan with no text layer',
      table: {
        caption: 'Input: a 2-page image-only PDF of 206.77 KB (page 1 Korean, page 2 English)',
        headers: ['OCR language', 'Result', 'Time'],
        rows: [['English + Korean', 'DOCX downloaded with a "download complete" notice', 'about 8 seconds']]
      },
      shots: [enShot('pdf-to-word', 655, 'PDF to Word screen: OCR language set to English, OCR every page option and conversion notes', 'Choose the OCR language before converting.')],
      note: `${EN_DATE} The first OCR run takes longer because the engine and language data are downloaded. Always compare numbers and tables with the original.`
    }
  },
  '/pdf-metadata-viewer': {
    ko: {
      heading: '시험 파일의 메타데이터를 열어 본 결과',
      table: {
        caption: '입력: 가상 인물 이름을 넣어 만든 1쪽 PDF 2.35 KB',
        headers: ['항목', '표시된 값'],
        rows: [
          ['제목', 'Payment letter'],
          ['작성자', 'Daniel Okafor (가상 인물)'],
          ['주제 / 키워드', '설정되지 않음'],
          ['생성·수정 날짜', '2024. 11. 2. 오전 9:30:12'],
          ['응용 프로그램', 'Microsoft® Word for Microsoft 365'],
          ['PDF 생성기', 'pikepdf 10.18.4']
        ]
      },
      shots: [shot('pdf-metadata-viewer', 582, '메타데이터 확인 화면: 제목, 작성자, 날짜, 응용 프로그램, PDF 생성기가 표로 나온 모습', '파일을 넣자마자 표로 표시됩니다.')],
      note: `${KO_DATE} 이 파일에는 XMP 메타데이터도 들어 있었지만 이 도구는 XMP를 읽지 않으므로 표에 나오지 않습니다.`
    },
    en: {
      heading: 'Reading the metadata of a test file',
      table: {
        caption: 'Input: a 1-page PDF of 2.35 KB made with a fictional author name',
        headers: ['Field', 'Value shown'],
        rows: [
          ['Title', 'Payment letter'],
          ['Author', 'Daniel Okafor (fictional)'],
          ['Subject / Keywords', 'Not set'],
          ['Created / Modified', '2 Nov 2024, 9:30:12 AM'],
          ['Creator application', 'Microsoft® Word for Microsoft 365'],
          ['PDF producer', 'pikepdf 10.18.4']
        ]
      },
      shots: [enShot('pdf-metadata-viewer', 769, 'PDF metadata viewer screen: title, author, subject, keywords, dates, application and PDF producer of a test file shown in a table', 'The properties appear as soon as the file is added.')],
      note: `${EN_DATE} The file also had an XMP packet, which this viewer does not read, so it does not appear in the table.`
    }
  },
  '/pdf-remove-metadata': {
    ko: {
      heading: '메타데이터를 지운 뒤 파일 안을 직접 확인한 결과',
      table: {
        caption: '입력: 제목·작성자와 XMP에 가상 인물 이름이 든 1쪽 PDF',
        headers: ['항목', '원본', '처리 후'],
        rows: [
          ['파일 크기', '2,406 B', '906 B'],
          ['문서 전체 XMP', '있음 (이름 포함)', '없음'],
          ['제목 / 작성자', 'Payment letter / Daniel Okafor', '없음'],
          ['작성 프로그램 / 생성기', 'MS Word / pikepdf', '빈 값'],
          ['생성·수정 날짜', '2024-11-02', '처리한 시각으로 새로 기록'],
          ['한 페이지에만 붙은 XMP', '있음', '그대로 남음']
        ]
      },
      shots: [shot('pdf-remove-metadata', 672, '메타데이터 제거 화면: 지워지는 항목 목록과 정리된 파일 저장 완료 안내', '지워지는 항목과 저장된 새 파일 이름이 함께 표시됩니다.', 'ko', 848)],
      note: `${KO_DATE} 결과 파일을 pypdf로 열어 구조를 확인했습니다. 이미지 안의 EXIF는 시험하지 않았으며, 이미지는 다시 만들지 않고 복사하므로 남는다고 보아야 합니다.`
    },
    en: {
      heading: 'What was left after removing metadata',
      table: {
        caption: 'Input: a 1-page PDF with a fictional name in its title, author and XMP',
        headers: ['Item', 'Original', 'After'],
        rows: [
          ['File size', '2,406 B', '906 B'],
          ['Document XMP packet', 'present (with name)', 'removed'],
          ['Title / Author', 'Payment letter / Daniel Okafor', 'removed'],
          ['Creator / Producer', 'MS Word / pikepdf', 'blank'],
          ['Created / Modified', '2024-11-02', 'rewritten with the time of processing'],
          ['XMP attached to one page', 'present', 'still present']
        ]
      },
      shots: [enShot('pdf-remove-metadata', 688, 'Remove PDF metadata screen: list of what will be removed and a done message after the cleaned 4.6 KB file was saved', 'The list shows what is removed; the done message names the new file.')],
      note: `${EN_DATE} We opened the result with pypdf to check its structure. EXIF inside embedded images was not tested; images are copied without re-encoding, so assume it stays.`
    }
  }
};

export const getToolMedia = (pathname: string, isEn: boolean): ToolMedia | undefined => {
  const neutral = pathname.replace(/^\/en(?=\/|$)/, '').replace(/\/$/, '');
  const entry = media[neutral] ?? (neutral.startsWith('/compress-pdf-to-') ? media['/compress-pdf'] : undefined);
  return entry ? (isEn ? entry.en : entry.ko) : undefined;
};
