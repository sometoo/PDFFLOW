import { normalizePathname } from '../lib/pathname.ts';

/**
 * Short notes shown at the top of each tool page (privacy) and under the
 * tool itself (practical caution). Each tool has its own wording so that the
 * pages describe what that tool actually does with the file.
 */
export interface ToolNotes {
  privacy: string;
  work: string;
}

type LocalizedNotes = { ko: ToolNotes; en: ToolNotes };

export const toolNotes: Record<string, LocalizedNotes> = {
  '/compress-pdf': {
    en: {
      privacy: 'Compression runs in this browser tab: images are decoded and re-encoded with your browser’s own canvas. The PDF is not uploaded, and the smaller copy is saved straight to your device.',
      work: 'Each image is held in memory while it is re-encoded, so a scan of hundreds of pages can be slow or too large for a phone. A digitally signed PDF will show its signature as invalid after compression.'
    },
    ko: {
      privacy: '압축은 이 브라우저 탭 안에서, 브라우저의 캔버스 기능으로 이미지를 다시 저장하는 방식으로 진행됩니다. PDF는 업로드되지 않고 작아진 사본은 기기에 바로 저장됩니다.',
      work: '이미지를 하나씩 메모리에 올려 다시 저장하므로 수백 쪽 스캔은 느리거나 휴대폰에서 버거울 수 있습니다. 전자서명된 PDF는 압축 후 서명이 유효하지 않다고 표시됩니다.'
    }
  },
  '/pdf-merge': {
    en: {
      privacy: 'The PDFs you add are read and joined inside this browser tab. They are not sent to a PDFFlow server, and the merged file is saved straight to your device.',
      work: 'Merging holds every page in memory at once, so a batch of very large scans can slow the tab or make it reload on a phone. Bookmarks and form fields are dropped, so keep the original files until you have checked the merged PDF.'
    },
    ko: {
      privacy: '추가한 PDF는 이 브라우저 탭 안에서 읽고 합칩니다. PDFFlow 서버로 보내지 않으며, 합친 파일은 기기에 바로 저장됩니다.',
      work: '병합하는 동안 모든 페이지를 한꺼번에 메모리에 올리므로 큰 스캔 파일이 많으면 탭이 느려지거나 휴대폰에서 새로고침될 수 있습니다. 책갈피와 양식 칸은 빠지므로 합친 PDF를 확인할 때까지 원본은 지우지 마세요.'
    }
  },
  '/pdf-split': {
    en: {
      privacy: 'Splitting happens in this tab. The PDF is not uploaded, and the parts are packed into a ZIP on your device when there is more than one.',
      work: 'Splitting every page of a long document creates one file per page, which can mean hundreds of files in the ZIP. Ranges are usually easier to work with.'
    },
    ko: {
      privacy: '분할은 이 탭 안에서 이뤄집니다. PDF를 업로드하지 않으며, 결과가 여러 개면 기기에서 ZIP으로 묶습니다.',
      work: '긴 문서를 모든 페이지로 나누면 페이지마다 파일이 하나씩 생겨 ZIP 안에 수백 개가 들어갈 수 있습니다. 대개는 범위로 나누는 편이 다루기 쉽습니다.'
    }
  },
  '/pdf-extract-pages': {
    en: {
      privacy: 'The pages you pick are copied into a new PDF inside your browser. The original file never leaves your device.',
      work: 'Check the page numbers against your viewer before extracting. A cover page or Roman-numeral front matter often shifts the numbering by a few pages.'
    },
    ko: {
      privacy: '고른 페이지는 브라우저 안에서 새 PDF로 복사됩니다. 원본 파일은 기기 밖으로 나가지 않습니다.',
      work: '추출하기 전에 PDF 뷰어에서 페이지 번호를 확인하세요. 표지나 로마 숫자 목차가 있으면 번호가 몇 쪽씩 밀리는 경우가 많습니다.'
    }
  },
  '/pdf-delete-pages': {
    en: {
      privacy: 'Pages are removed from a copy made in this tab. Nothing is uploaded, and the file you opened stays as it was.',
      work: 'Deleted pages are gone from the new copy, so open it and look through it once before you replace or send the original.'
    },
    ko: {
      privacy: '페이지는 이 탭에서 만든 사본에서만 지워집니다. 업로드되는 것은 없고, 처음 연 파일은 그대로 남습니다.',
      work: '새 사본에서는 지운 페이지가 완전히 빠지므로, 원본을 바꾸거나 보내기 전에 한 번 열어서 넘겨 보세요.'
    }
  },
  '/pdf-rotate': {
    en: {
      privacy: 'Rotation is applied in your browser by changing each page’s orientation setting. The PDF is not uploaded.',
      work: 'The same turn is applied to every page. If only some pages are sideways, split those pages out, rotate them, and merge the parts back together.'
    },
    ko: {
      privacy: '회전은 브라우저 안에서 각 페이지의 방향 값만 바꿔 적용합니다. PDF는 업로드되지 않습니다.',
      work: '모든 페이지에 같은 각도가 적용됩니다. 일부 페이지만 누워 있다면 그 페이지를 분할해 회전한 뒤 다시 병합하세요.'
    }
  },
  '/jpg-to-pdf': {
    en: {
      privacy: 'Your photos are placed into the PDF by this browser tab. They are not uploaded, so the images stay on your device.',
      work: 'Leaving or reloading the page clears the image list. Finish the conversion and save the PDF before you switch away on a phone.'
    },
    ko: {
      privacy: '사진은 이 브라우저 탭이 PDF에 넣습니다. 업로드하지 않으므로 이미지는 기기에 그대로 남습니다.',
      work: '페이지를 벗어나거나 새로고침하면 이미지 목록이 지워집니다. 휴대폰에서는 변환과 저장을 마친 뒤 다른 앱으로 넘어가세요.'
    }
  },
  '/pdf-to-jpg': {
    en: {
      privacy: 'Each page is drawn and saved as a JPG by your browser. The PDF and the images are not sent anywhere.',
      work: 'Every page is rendered as a large image, so converting a long document can take a while and use a lot of memory. Try a few pages first.'
    },
    ko: {
      privacy: '각 페이지는 브라우저가 그려서 JPG로 저장합니다. PDF와 이미지는 어디로도 보내지 않습니다.',
      work: '페이지마다 큰 이미지로 그리므로 긴 문서는 시간이 걸리고 메모리를 많이 씁니다. 먼저 몇 페이지만 변환해 보세요.'
    }
  },
  '/pdf-metadata-viewer': {
    en: {
      privacy: 'The document properties are read in your browser. The PDF is not uploaded and nothing is stored after you close the tab.',
      work: 'This viewer only reads the file. It does not change anything, so there is no need to keep a backup for this step.'
    },
    ko: {
      privacy: '문서 정보는 브라우저 안에서 읽습니다. PDF는 업로드되지 않고, 탭을 닫으면 아무것도 남지 않습니다.',
      work: '이 도구는 파일을 읽기만 하고 바꾸지 않으므로, 이 단계에서는 따로 백업할 필요가 없습니다.'
    }
  },
  '/pdf-remove-metadata': {
    en: {
      privacy: 'The cleaned copy is built in this tab, so the PDF and its properties are never sent to a server.',
      work: 'Metadata attached to single pages, and EXIF inside images, is copied unchanged. Rebuilding the file can also drop bookmarks, signatures and some form fields, so keep the original until you have compared the two.'
    },
    ko: {
      privacy: '정리된 사본은 이 탭에서 만들어지므로 PDF와 문서 정보가 서버로 가지 않습니다.',
      work: '개별 페이지에 붙은 메타데이터와 이미지 속 EXIF는 그대로 복사됩니다. 파일을 새로 만들면서 책갈피, 서명, 일부 양식 필드가 빠질 수도 있으니 두 파일을 비교할 때까지 원본을 남겨 두세요.'
    }
  },
  '/pdf-to-word': {
    en: {
      privacy: 'Text extraction and OCR run in your browser and the PDF is not uploaded. The first OCR run downloads the recognition engine and language data from jsDelivr, a public file network.',
      work: 'OCR on 30 pages can take several minutes on a phone. Keep the tab open and the screen on until the DOCX has downloaded.'
    },
    ko: {
      privacy: '글자 추출과 OCR은 브라우저에서 실행되며 PDF는 업로드되지 않습니다. 처음 OCR을 쓸 때 인식 엔진과 언어 데이터를 공개 파일 서버인 jsDelivr에서 내려받습니다.',
      work: '휴대폰에서 30페이지를 OCR하면 몇 분이 걸릴 수 있습니다. DOCX가 저장될 때까지 탭과 화면을 켜 두세요.'
    }
  }
};

export const getToolNotes = (pathname: string, isEn: boolean): ToolNotes | undefined => {
  const normalizedPath = normalizePathname(pathname).replace(/^\/en(?=\/|$)/, '') || '/';
  return toolNotes[normalizedPath]?.[isEn ? 'en' : 'ko'];
};
