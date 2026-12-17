import { normalizePathname } from '../lib/pathname.ts';

export interface ToolGuideContent {
  heading: string;
  overview: string[];
  facts: { label: string; value: string }[];
  bestForTitle: string;
  bestFor: string[];
  verifyTitle: string;
  verify: string[];
}

type LocalizedGuide = {
  ko: ToolGuideContent;
  en: ToolGuideContent;
};

export const toolGuides: Record<string, LocalizedGuide> = {
  '/compress-pdf': {
    ko: {
      heading: 'PDF 압축은 무엇을 줄이고 무엇을 남기나',
      overview: [
        '큰 PDF의 용량은 대부분 스캔한 페이지와 사진에서 나옵니다. 이 도구는 PDF 안의 사진·스캔 이미지를 찾아 페이지 크기에 맞는 해상도(dpi)로 줄이고 JPEG로 다시 저장합니다. 글자, 글꼴, 표, 선 같은 벡터 요소는 손대지 않으므로 글자는 계속 검색·복사할 수 있습니다.',
        '저희가 휴대폰으로 찍은 12쪽 스캔(39.3MB)을 시험했을 때 150dpi에서 1.50MB, 100dpi에서 0.72MB가 됐고, 두 경우 모두 OCR이 글자를 거의 틀리지 않고 읽었습니다. 반대로 워드나 웹에서 바로 만든 글자 위주 PDF는 이미 작아서 거의 줄지 않습니다. 이때는 줄어든 척하지 않고 그렇다고 알려 드립니다.'
      ],
      facts: [
        { label: '줄이는 것', value: '사진·스캔 이미지' },
        { label: '그대로 두는 것', value: '글자·글꼴·벡터·양식 칸' },
        { label: '처리 위치', value: '현재 브라우저 탭' }
      ],
      bestForTitle: '효과가 큰 파일',
      bestFor: ['휴대폰이나 스캐너로 만든 여러 쪽 스캔', '사진이 많은 보고서·발표 자료', '메일·제출 사이트 용량 제한에 걸린 첨부 파일'],
      verifyTitle: '저장 후 확인할 항목',
      verify: ['100% 확대에서 가장 작은 글자(날짜·번호)가 읽히는지', '도장·서명·사진이 알아볼 만한지', '쪽수가 원본과 같은지']
    },
    en: {
      heading: 'What PDF compression reduces, and what it leaves alone',
      overview: [
        'Most of a large PDF is usually scanned pages and photos. This tool finds those images, lowers their resolution to what the page size needs at the level you choose, and stores them again as JPEG. Text, fonts, tables and line drawings are not touched, so the text stays searchable and selectable.',
        'On a 12-page phone scan of 39.3 MB, our measurements gave 1.50 MB at 150 dpi and 0.72 MB at 100 dpi, and OCR still read the text almost without error in both. A text PDF exported from Word or a browser is already compact and barely shrinks; when that happens the tool tells you instead of claiming a saving.'
      ],
      facts: [
        { label: 'Reduces', value: 'Photos and scanned pages' },
        { label: 'Keeps as is', value: 'Text, fonts, vectors, form fields' },
        { label: 'Processing', value: 'In this browser tab' }
      ],
      bestForTitle: 'Files that shrink the most',
      bestFor: ['Multi-page scans from a phone or scanner', 'Reports and slide decks full of photos', 'Attachments rejected by an email or upload size limit'],
      verifyTitle: 'Checks after download',
      verify: ['Read the smallest print, such as dates and numbers, at 100% zoom', 'Check that stamps, signatures and photos are still clear', 'Confirm the page count matches the original']
    }
  },
  '/pdf-merge': {
    ko: {
      heading: 'PDF 병합 방식과 결과 확인',
      overview: [
        '이 도구는 각 원본 PDF의 페이지를 사용자가 정한 순서대로 새 문서에 복사합니다. 페이지를 이미지로 다시 찍는 방식이 아니므로 일반적인 텍스트·벡터 문서는 선명도를 유지하고, 원본 파일은 변경하지 않습니다.',
        '목록에서 파일 순서를 바꾸면 각 파일의 모든 페이지가 그 순서대로 이어집니다. 파일 안의 일부 페이지만 필요하면 먼저 추출하세요. 책갈피와 입력 가능한 양식 칸은 옮겨지지 않으며, 전자서명과 첨부파일도 사라질 수 있습니다.'
      ],
      facts: [
        { label: '입력', value: '2개 이상의 PDF' },
        { label: '출력', value: '정렬된 단일 PDF' },
        { label: '처리 위치', value: '현재 브라우저 메모리' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['증빙서류를 한 파일로 제출할 때', '부서별 보고서를 정해진 순서로 묶을 때', '표지와 본문, 부록을 하나의 문서로 구성할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['파일이 이어지는 경계의 페이지와 전체 페이지 수 확인', '내부 링크와 양식 필드 작동 여부 확인', '제출처의 파일 용량 제한 확인']
    },
    en: {
      heading: 'How PDF merging works and what to verify',
      overview: [
        'This tool copies pages from each source PDF into a new document in the order you choose. It does not take screenshots of the pages, so ordinary text and vector documents retain their visual clarity while the source files remain unchanged.',
        'Reordering the file list moves whole documents, not individual pages. Extract a selection first if you only need part of a file. Bookmarks and fillable form fields are not carried over, and digital signatures and attachments can be lost too.'
      ],
      facts: [
        { label: 'Input', value: 'Two or more PDFs' },
        { label: 'Output', value: 'One ordered PDF' },
        { label: 'Processing', value: 'Current browser memory' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Combining evidence into one upload', 'Collecting departmental reports in order', 'Joining a cover, main document, and appendices'],
      verifyTitle: 'Checks after download',
      verify: ['Check the joins between documents and the total page count', 'Test internal links and form fields', 'Check the receiving service’s file-size limit']
    }
  },
  '/pdf-split': {
    ko: {
      heading: 'PDF 분할 범위와 결과 파일 이해하기',
      overview: [
        '범위 지정 모드에서 1-3, 8-10을 입력하면 두 구간을 각각 PDF로 만들어 ZIP으로 내려받습니다. 범위 하나만 입력하면 PDF 하나가 나오며, 모든 페이지 분할 모드는 한 페이지씩 나눈 PDF를 ZIP으로 묶습니다.',
        '화면에 인쇄된 쪽 번호와 PDF 뷰어가 표시하는 실제 페이지 번호가 다를 수 있습니다. 표지와 로마 숫자 목차가 있는 문서는 입력 전에 브라우저 또는 PDF 뷰어의 페이지 카운터를 기준으로 범위를 확인하세요.'
      ],
      facts: [
        { label: '입력 형식', value: '1-3, 8-10 같은 범위' },
        { label: '출력', value: '범위별 PDF 또는 ZIP' },
        { label: '원본 변경', value: '변경하지 않음' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['긴 매뉴얼을 장별로 나눌 때', '계약서에서 공유 가능한 구간만 분리할 때', '메일 첨부 용량을 구간별로 나눌 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['각 결과의 시작·끝 페이지 확인', '겹치는 범위를 의도적으로 입력했는지 확인', '목차 링크가 새 문서에서도 필요한지 확인']
    },
    en: {
      heading: 'Understanding ranges and split outputs',
      overview: [
        'In range mode, entering 1-3, 8-10 creates two PDFs in a ZIP. A single range downloads as one PDF. The all-pages mode creates one PDF per page and downloads them together as a ZIP.',
        'Printed page numbers can differ from the page counter shown by a PDF viewer. For documents with covers or Roman-numeral front matter, confirm ranges against the viewer counter before processing.'
      ],
      facts: [
        { label: 'Range format', value: 'Ranges such as 1-3, 8-10' },
        { label: 'Output', value: 'PDFs by range or a ZIP' },
        { label: 'Source file', value: 'Never modified' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Separating a manual by chapter', 'Sharing only an allowed contract section', 'Breaking a large attachment into smaller parts'],
      verifyTitle: 'Checks after download',
      verify: ['Confirm the start and end page of every result', 'Check whether overlapping ranges were intentional', 'Test any outline links you still need']
    }
  },
  '/pdf-extract-pages': {
    ko: {
      heading: '페이지 추출과 분할의 차이',
      overview: [
        '페이지 추출은 흩어진 특정 페이지를 골라 하나의 새 PDF로 만드는 기능입니다. 2, 5, 9-11처럼 단일 번호와 범위를 섞어 입력할 수 있고, 입력한 순서대로 페이지가 복사됩니다.',
        '분할이 구간마다 여러 파일을 만드는 작업이라면 추출은 선택한 페이지를 한 결과에 모읍니다. 중복 번호를 입력하면 같은 페이지가 여러 번 포함될 수 있으므로 최종 페이지 수를 확인하세요.'
      ],
      facts: [
        { label: '입력 형식', value: '2, 5, 9-11' },
        { label: '출력', value: '선택 페이지로 만든 PDF 1개' },
        { label: '페이지 순서', value: '입력한 순서 유지' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['견적서에서 서명 페이지와 조건만 모을 때', '논문에서 필요한 표와 부록만 저장할 때', '원하는 순서로 발췌본을 만들 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['누락하거나 중복한 페이지가 없는지 확인', '인쇄된 쪽 번호가 아닌 PDF 페이지 번호로 선택했는지 확인', '선택 페이지에 딸린 주석과 링크도 확인']
    },
    en: {
      heading: 'Page extraction compared with splitting',
      overview: [
        'Extraction collects selected pages from different parts of a document into one new PDF. You can mix individual pages and ranges, such as 2, 5, 9-11, and pages are copied in the order entered.',
        'Splitting creates a separate file for every range; extraction combines the selection into one result. Duplicate numbers can intentionally repeat a page, so confirm the final page count.'
      ],
      facts: [
        { label: 'Selection format', value: '2, 5, 9-11' },
        { label: 'Output', value: 'One PDF of selected pages' },
        { label: 'Page order', value: 'Follows the entered order' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Collecting signature and terms pages', 'Saving selected tables and appendices', 'Making an excerpt in a custom page order'],
      verifyTitle: 'Checks after download',
      verify: ['Look for missing or repeated pages', 'Use PDF page positions rather than printed page labels', 'Review annotations and links attached to the selected pages']
    }
  },
  '/pdf-delete-pages': {
    ko: {
      heading: '삭제 작업 전에 알아둘 점',
      overview: [
        '선택한 페이지를 문서의 페이지 목록에서 빼고 별도 PDF로 저장합니다. 남은 페이지 순서는 바뀌지 않으며 최소 한 페이지는 남겨야 합니다. 예를 들어 2, 2, 5를 입력해도 2페이지는 한 번만 제외합니다.',
        '이 기능은 보안 삭제나 개인정보 가림 처리가 아닙니다. 사용하지 않는 내부 데이터나 문서 속성이 결과에 남을 수 있어 용량 감소나 복구 불가능한 삭제를 보장하지 않습니다. 목차와 본문의 페이지 참조도 자동으로 고쳐지지 않습니다.'
      ],
      facts: [
        { label: '입력 형식', value: '3, 6, 8-12' },
        { label: '출력', value: '나머지 페이지로 만든 새 PDF' },
        { label: '최소 조건', value: '1페이지 이상 유지' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['스캔본의 빈 페이지를 제거할 때', '배포본에서 내부 검토 페이지를 뺄 때', '잘못 삽입된 중복 페이지를 정리할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['뷰어에서 제외한 페이지가 보이지 않는지 확인', '앞뒤 문맥과 페이지 참조가 자연스러운지 확인', '민감한 정보 제거가 목적이면 별도의 검증된 가림 처리 사용']
    },
    en: {
      heading: 'What to know before deleting pages',
      overview: [
        'Selected pages are removed from the document’s page list and the result is saved as a separate PDF. Remaining pages keep their order, and at least one page must remain. Entering 2, 2, 5 excludes page 2 only once.',
        'This is page removal, not secure erasure or redaction. Unused internal data and document properties may remain, so the tool does not guarantee a smaller file or unrecoverable deletion. Outlines and printed page references are not automatically rewritten.'
      ],
      facts: [
        { label: 'Selection format', value: '3, 6, 8-12' },
        { label: 'Output', value: 'New PDF of remaining pages' },
        { label: 'Minimum', value: 'At least one page remains' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Removing blank scan pages', 'Excluding internal review pages', 'Cleaning up duplicated pages'],
      verifyTitle: 'Checks after download',
      verify: ['Confirm excluded pages no longer appear in the viewer', 'Review surrounding text and page references', 'Use a separately verified redaction process to remove sensitive information']
    }
  },
  '/pdf-rotate': {
    ko: {
      heading: 'PDF 회전은 화질을 다시 압축하지 않습니다',
      overview: [
        '선택한 시계 방향 각도를 각 페이지의 현재 방향에 더합니다. 예를 들어 이미 90° 회전된 페이지에 90°를 적용하면 180°가 됩니다. 페이지를 이미지로 다시 만들지 않으므로 텍스트와 이미지는 재압축하지 않습니다.',
        '모든 페이지에 같은 각도를 더하므로 가로·세로가 섞인 문서의 방향을 자동으로 통일하지는 않습니다. 일부 페이지만 고치려면 문서를 앞부분·수정할 구간·뒷부분으로 나누고 해당 구간을 회전한 뒤 순서대로 합치세요.'
      ],
      facts: [
        { label: '각도', value: '90°, 180°, 270°' },
        { label: '적용 범위', value: '문서의 모든 페이지' },
        { label: '재압축', value: '하지 않음' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['모든 페이지가 옆으로 누운 스캔본을 바로잡을 때', '문서 전체가 거꾸로 표시될 때', '인쇄 전 문서 전체에 같은 회전이 필요할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['세로·가로가 섞인 문서인지 먼저 확인', '주석과 양식 위치가 정상인지 확인', '서명된 PDF라면 서명 유효성 확인']
    },
    en: {
      heading: 'Rotation does not re-compress page graphics',
      overview: [
        'The selected clockwise angle is added to each page’s current rotation. Adding 90° to a page already rotated 90° gives 180°. Pages are not turned into screenshots, so text and images are not re-compressed.',
        'Every page receives the same additional rotation; mixed orientations are not automatically standardized. To correct a section, split the document into the preceding pages, that section, and the following pages, then rotate the section and merge the parts in order.'
      ],
      facts: [
        { label: 'Angles', value: '90°, 180°, 270°' },
        { label: 'Scope', value: 'Every page in the document' },
        { label: 'Re-compression', value: 'None' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Correcting scans where every page is sideways', 'Fixing an upside-down document', 'Applying the same rotation to a whole document before printing'],
      verifyTitle: 'Checks after download',
      verify: ['Check whether orientations are mixed', 'Review annotation and form placement', 'Validate signatures on signed PDFs']
    }
  },
  '/jpg-to-pdf': {
    ko: {
      heading: '이미지 크기와 PDF 페이지가 정해지는 방식',
      overview: [
        '각 이미지의 픽셀 크기와 방향을 읽어 한 이미지당 한 PDF 페이지를 만듭니다. 사진을 임의로 자르거나 정사각형으로 늘리지 않으며, 목록에서 정한 순서가 PDF 페이지 순서가 됩니다.',
        '균형 설정으로 시작해 결과 용량과 글자를 확인하세요. 원본 모드는 이미지 데이터를 유지하고, 압축 모드는 큰 이미지를 줄여 JPEG로 저장하며 투명 배경을 흰색으로 바꿉니다. 작은 글자가 흐려지면 고화질이나 원본을 선택하세요. 사진을 PDF로 묶는 것만으로 검색 가능한 글자가 생기지는 않습니다.'
      ],
      facts: [
        { label: '지원 형식', value: 'JPG, JPEG, PNG' },
        { label: '페이지 구성', value: '이미지 1장당 1페이지' },
        { label: '입력 한도', value: '50장 · 합계 150MB · 이미지당 40메가픽셀' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['여러 영수증을 한 증빙 파일로 만들 때', '스캔 사진을 페이지 순서대로 묶을 때', '사진 자료를 PDF만 받는 제출처에 보낼 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['이미지 순서와 회전 방향 확인', '작은 글자와 도장이 읽히는지 확대 확인', '투명 PNG의 배경 표현 확인']
    },
    en: {
      heading: 'How image dimensions become PDF pages',
      overview: [
        'The tool reads each image dimension and orientation, then creates one PDF page per image. It does not crop photos or stretch them into a square, and the list order becomes the PDF page order.',
        'Start with Balanced and check file size and legibility. Original keeps the image data; compressed modes resize large images, encode them as JPEG, and turn transparency white. Use High quality or Original if small text becomes blurred. Combining photos into a PDF alone does not create searchable text.'
      ],
      facts: [
        { label: 'Formats', value: 'JPG, JPEG, PNG' },
        { label: 'Layout', value: 'One image per page' },
        { label: 'Input limits', value: '50 images · 150 MB total · 40 megapixels each' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Combining receipts into one attachment', 'Ordering scan photos as pages', 'Submitting image-only material as a PDF'],
      verifyTitle: 'Checks after download',
      verify: ['Review image order and orientation', 'Zoom in to check small text and stamps', 'Inspect the background of transparent PNG files']
    }
  },
  '/pdf-to-jpg': {
    ko: {
      heading: 'PDF를 JPG로 바꾸면 달라지는 점',
      overview: [
        'PDF 페이지를 화면에 그린 뒤 픽셀 이미지로 저장하므로 텍스트 검색, 복사, 링크, 양식 기능은 JPG에 포함되지 않습니다. 대신 PDF 뷰어가 없는 환경이나 이미지 업로드 화면에서 페이지를 바로 사용할 수 있습니다.',
        '현재 출력 해상도는 고정되어 있으며 별도 품질 설정은 없습니다. 한 페이지를 선택하면 JPG 하나, 여러 페이지를 선택하면 ZIP을 내려받습니다. 페이지 번호는 중복을 제거하고 오름차순으로 처리하므로 5, 2, 5를 입력하면 2페이지와 5페이지가 한 번씩 나옵니다.'
      ],
      facts: [
        { label: '출력', value: '페이지별 JPG 및 ZIP' },
        { label: '텍스트 검색', value: '이미지에서는 불가' },
        { label: '처리 방식', value: '브라우저 캔버스 렌더링' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['PDF 한 페이지를 이미지 게시물로 쓸 때', 'PDF를 지원하지 않는 시스템에 올릴 때', '문서 내용을 이미지 미리보기로 공유할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['먼저 한 페이지를 변환해 작은 글자와 가는 선 확인', 'ZIP 안의 JPG 개수가 선택한 페이지 수와 맞는지 확인', '공유 전 이미지에 보이는 개인정보 확인']
    },
    en: {
      heading: 'What changes when a PDF becomes JPG',
      overview: [
        'Each PDF page is drawn to a pixel image, so text search, copying, links, and form controls are not available in the JPG. The image can instead be used in services that do not accept PDF files.',
        'Output resolution is fixed; there is no quality selector. One selected page downloads as a JPG, while multiple pages download as a ZIP. Page numbers are deduplicated and sorted: entering 5, 2, 5 produces pages 2 and 5 once each.'
      ],
      facts: [
        { label: 'Output', value: 'JPG files and a ZIP' },
        { label: 'Text search', value: 'Not available in images' },
        { label: 'Method', value: 'Browser canvas rendering' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Using a PDF page in an image post', 'Uploading to a system without PDF support', 'Sharing document pages as previews'],
      verifyTitle: 'Checks after download',
      verify: ['Convert one page first to inspect small text and thin lines', 'Compare the JPG count in the ZIP with the selected page count', 'Review visible personal information before sharing images']
    }
  },
  '/pdf-metadata-viewer': {
    ko: {
      heading: 'PDF 문서 정보에는 무엇이 기록될까',
      overview: [
        '제목, 작성자, 주제, 키워드, 생성·수정 날짜, 작성 응용 프로그램, PDF 생성기 등 문서 정보 항목을 읽습니다. 브라우저에서 값을 표시하는 조회 기능이며 파일을 수정하지 않습니다.',
        '빈 값은 이 도구가 읽는 항목에 표시할 값이 없다는 뜻입니다. XMP, 주석, 첨부파일 등 PDF 내부의 모든 정보를 조사하는 기능은 아닙니다. 작성자와 날짜는 수정할 수 있는 값이므로 실제 작성자나 작성 시점을 증명하지 않습니다.'
      ],
      facts: [
        { label: '입력', value: 'PDF 1개' },
        { label: '출력', value: '표시 전용 (파일 변경 없음)' },
        { label: '처리 위치', value: '현재 브라우저 메모리' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['공유 전에 작성자 필드에 실명이 남았는지 볼 때', 'PDF에 기록된 생성 프로그램을 확인할 때', '메타데이터 정리 전후의 표시 값을 비교할 때'],
      verifyTitle: '확인 시 점검할 항목',
      verify: ['작성자·제목·키워드에 공개하지 않을 내용이 있는지 확인', '날짜가 다른 뷰어 표시와 다르면 시간대도 확인', '빈 값만으로 문서에 개인정보가 없다고 판단하지 않기']
    },
    en: {
      heading: 'Which document properties this viewer reads',
      overview: [
        'The viewer reads the title, author, subject, keywords, creation and modification dates, creating application, and PDF producer from the document information fields. It displays these values in your browser without editing the file.',
        'An empty field means there is no value to display in the properties this tool reads. It does not inspect every XMP record, annotation, or attachment. Author names and dates are editable metadata, not proof of authorship or a verified document history.'
      ],
      facts: [
        { label: 'Input', value: 'One PDF' },
        { label: 'Output', value: 'View only (file unchanged)' },
        { label: 'Processing', value: 'Current browser memory' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Checking whether the author field contains a personal name', 'Reading the recorded PDF producer', 'Comparing displayed properties before and after cleanup'],
      verifyTitle: 'Checks while inspecting',
      verify: ['Review author, title, and keywords for information you do not want to share', 'Compare time zones if another viewer shows a different date', 'Do not treat empty fields as proof that the document contains no personal information']
    }
  },
  '/pdf-remove-metadata': {
    ko: {
      heading: '메타데이터 제거는 문서를 새로 구성하는 방식입니다',
      overview: [
        '페이지를 새 PDF에 복사하고 작성 프로그램·PDF 생성기 값을 비워 저장합니다. 원본의 제목·작성자 등 문서 정보와 문서 전체에 붙은 XMP는 옮기지 않습니다. 생성·수정 날짜는 저장한 시각으로 새로 기록되고, 개별 페이지에 붙은 XMP와 이미지 속 EXIF는 그대로 남습니다.',
        '페이지의 글자나 이미지 속 개인정보를 지우는 기능은 아닙니다. 복사된 주석과 리소스에도 정보가 남을 수 있습니다. 목차·양식·전자서명은 유지되지 않을 수 있으므로 해당 기능이 필요한 문서는 결과를 따로 확인하세요.'
      ],
      facts: [
        { label: '입력', value: 'PDF 1개' },
        { label: '출력', value: '페이지를 복사해 재구성한 PDF' },
        { label: '재압축', value: '페이지 내용 재인코딩 없음' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['제목·작성자 등 원본 문서 정보를 빼고 사본을 만들 때', '기록된 생성 프로그램 이름을 제거할 때', '게시용 사본의 기본 문서 속성을 정리할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['결과를 메타데이터 확인 도구로 다시 열어 각 항목 비교', '페이지 수와 내용·주석이 의도대로 남았는지 확인', '민감한 정보는 페이지 내용과 첨부 리소스도 별도로 점검']
    },
    en: {
      heading: 'Metadata removal rebuilds the document',
      overview: [
        'The tool copies pages into a new PDF and clears its creator and producer values. The source’s title, author and other document information, and its document-level XMP packet, are not copied. The new file records its own creation and modification dates, and XMP attached to individual pages, along with EXIF inside images, is left as it was.',
        'It does not erase personal information in page text or pictures. Copied annotations and resources can also carry information. Outlines, forms, and digital signatures may not survive rebuilding; check any features you need in the result.'
      ],
      facts: [
        { label: 'Input', value: 'One PDF' },
        { label: 'Output', value: 'A PDF rebuilt from copied pages' },
        { label: 'Re-compression', value: 'Page content is not re-encoded' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Creating a copy without the source title and author fields', 'Removing the recorded creator and producer names', 'Cleaning basic document properties on a publishing copy'],
      verifyTitle: 'Checks after download',
      verify: ['Reopen the result in the metadata viewer and compare each field', 'Check page count, content, and annotations', 'Inspect page content and attached resources separately for sensitive information']
    }
  },
  '/pdf-to-word': {
    ko: {
      heading: '텍스트·스캔 PDF를 편집 가능한 Word로 변환',
      overview: [
        '선택 가능한 글자가 있으면 텍스트를 추출하고, 글자가 거의 없는 페이지는 OCR로 읽어 편집 가능한 문단을 만듭니다. 기본 OCR 언어는 영어이며 한글 문서는 English + Korean을 선택하세요. 기존 글자와 사진 속 글자가 섞인 문서는 모든 페이지 OCR 옵션을 사용할 수 있습니다.',
        '표 셀, 다단 배치, 이미지 개체를 Word에 그대로 복원하는 기능은 아닙니다. OCR은 베타이며 손글씨·수식·흐린 사진은 인식이 부정확할 수 있습니다. 엔진과 언어 데이터의 첫 다운로드에는 인터넷 연결이 필요하며 문서 처리는 브라우저에서 이루어집니다.'
      ],
      facts: [
        { label: '지원 입력', value: '텍스트 PDF 및 사진·스캔 PDF' },
        { label: '출력', value: 'DOCX (Word 2007 이상)' },
        { label: '입력 한도', value: 'PDF 100MB · OCR 최대 30페이지' }
      ],
      bestForTitle: '이럴 때 적합합니다',
      bestFor: ['재사용 권한이 있는 문서의 내용을 편집할 때', '보고서 문단을 복사해 재구성할 때', '영어·한글 인쇄 문서의 글자를 복원할 때'],
      verifyTitle: '다운로드 후 확인할 항목',
      verify: ['날짜·금액·이름 등 정확해야 하는 글자를 원본과 대조', '표·다단의 문단 읽기 순서와 누락 내용 확인', '텍스트를 찾지 못한 페이지 안내가 있으면 원본과 비교']
    },
    en: {
      heading: 'Convert text and scanned PDFs into editable Word text',
      overview: [
        'Pages with selectable text use text extraction; pages with little or no text use OCR to produce editable paragraphs. English is the default OCR language; choose English + Korean for Korean documents. Use OCR every page when selectable text and pictures of text share a page.',
        'The converter does not reconstruct table cells, column layouts, or image objects in Word. OCR is beta, and handwriting, equations, and blurry scans can be misread. The first engine and language-data downloads need an internet connection; document processing runs in your browser.'
      ],
      facts: [
        { label: 'Supported input', value: 'Text PDFs and image-only scans' },
        { label: 'Output', value: 'DOCX (Word 2007 and later)' },
        { label: 'Input limits', value: '100 MB PDF · Up to 30 OCR pages' }
      ],
      bestForTitle: 'Good use cases',
      bestFor: ['Editing document content you have permission to reuse', 'Rebuilding report paragraphs in Word', 'Recovering printed English and Korean text'],
      verifyTitle: 'Checks after download',
      verify: ['Compare dates, amounts, and names against the source', 'Check reading order and missing content in tables and columns', 'Review original pages identified as having no recovered text']
    }
  }
};

export const getToolGuide = (pathname: string, isEn: boolean): ToolGuideContent | undefined => {
  const normalizedPath = normalizePathname(pathname).replace(/^\/en(?=\/|$)/, '') || '/';
  const guide = toolGuides[normalizedPath];
  return guide?.[isEn ? 'en' : 'ko'];
};
