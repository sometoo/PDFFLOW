import type { ToolGuideContent } from './toolGuides.ts';

/**
 * English landing pages for a fixed target size ("compress PDF to 100 KB").
 * Each one opens the compressor with that size already chosen and explains
 * where that limit usually comes from and what fits inside it. The page
 * counts below come from our own measurement of a 12-page phone scan
 * (9 text pages and 3 photos, 39.3 MB), recorded in the guide on reducing
 * PDF size: 150 dpi gave about 125 KB a page, 100 dpi about 60 KB a page.
 */
export interface CompressTarget {
  slug: string;
  bytes: number;
  label: string;
  seoTitle: string;
  seoDesc: string;
  title: string;
  description: string;
  guide: ToolGuideContent;
  caveats: string[];
  faqs: { question: string; answer: string }[];
}

export const compressTargets: CompressTarget[] = [
  {
    slug: 'compress-pdf-to-100kb',
    bytes: 100 * 1024,
    label: '100 KB',
    seoTitle: 'Compress PDF to 100 KB Online, No Upload | PDFFlow',
    seoDesc: 'Shrink a PDF under 100 KB for application forms. Runs in your browser, so the file never leaves your device. Shows the result size before you download.',
    title: 'Compress PDF to 100 KB',
    description: 'For upload boxes that reject anything over 100 KB. The size is already set; add your PDF and the tool looks for the gentlest setting that fits.',
    guide: {
      heading: 'What fits in 100 KB, and what does not',
      overview: [
        'A 100 KB cap usually appears on online application forms: job portals, exam and scholarship registrations, and government service sites that take one attachment per field, such as an ID card, a certificate or a signed declaration. These systems were often built when storage was expensive, and the limit is per file, so splitting the document across fields is sometimes allowed even when a bigger file is not.',
        'In our test, a phone scan reduced to 100 dpi came to about 60 KB a page and a text-recognition check still read it with 0.3% of characters wrong. That makes 100 KB realistic for one or two scanned pages. A five-page colour scan would need about 20 KB a page, which means 60 dpi or less, and small print starts to blur. If your document is longer, check whether the form accepts several files before you squeeze it that far.',
        'A PDF that came straight from Word or a website is usually already small. If it is over 100 KB, the weight is often an embedded font or a logo, and this tool does not remove fonts. Exporting again from the original program with "minimum size" or fewer fonts will help more.'
      ],
      facts: [
        { label: 'Realistic fit', value: '1–2 scanned pages' },
        { label: 'Typical setting needed', value: '72–100 dpi' },
        { label: 'Processing', value: 'In this browser tab' }
      ],
      bestForTitle: 'Usually works for',
      bestFor: ['A single scanned ID card, certificate or letter', 'A two-page signed form scanned with a phone', 'A one-page photo of a receipt or proof of address'],
      verifyTitle: 'Before you upload the result',
      verify: ['Zoom to 100% and read the smallest print, such as dates and ID numbers', 'Check that stamps and signatures are still visible', 'Confirm the size the form shows matches what this page reported (some sites count 1 KB as 1,000 bytes)']
    },
    caveats: [
      'The tool aims at 100 × 1,024 bytes. A few sites define 100 KB as 100,000 bytes; the result shows the exact byte count so you can compare.',
      'Very long or colour-heavy scans may not fit at any readable setting. The tool tells you the smallest size it reached instead of handing you an unreadable file without warning.',
      'Text, fonts and vector drawings are kept as they are. Only pictures and scanned pages are reduced.'
    ],
    faqs: [
      {
        question: 'Why did my PDF not get under 100 KB?',
        answer: 'Either it has many scanned pages, or most of its weight is text, fonts or drawings that this tool does not touch. Remove pages you do not need with the delete pages tool, or split the document if the form takes several files.'
      },
      {
        question: 'Will the text still be readable at 100 KB?',
        answer: 'For one or two pages, usually yes: our 100 dpi test was still read correctly by OCR. Below about 72 dpi, small print and thin lines can become hard to read, so always zoom in on the result before submitting.'
      },
      {
        question: 'Is my document uploaded to make it smaller?',
        answer: 'No. The compression runs in this browser tab and the result is saved to your device.'
      }
    ]
  },
  {
    slug: 'compress-pdf-to-200kb',
    bytes: 200 * 1024,
    label: '200 KB',
    seoTitle: 'Compress PDF to 200 KB, Free and Private | PDFFlow',
    seoDesc: 'Make a scanned PDF smaller than 200 KB without uploading it. Picks the mildest compression that fits and tells you honestly when it cannot.',
    title: 'Compress PDF to 200 KB',
    description: 'For forms and portals with a 200 KB attachment limit. The target is preselected; the tool keeps as much detail as the limit allows.',
    guide: {
      heading: 'Working within a 200 KB limit',
      overview: [
        'A 200 KB limit is common on application and enrolment portals that ask for supporting documents such as transcripts, mark sheets, reference letters or proof of income. It is also used by some ticketing and helpdesk systems for attachments on a support request.',
        'At 100 dpi our scanned pages averaged about 60 KB each, so 200 KB holds roughly three pages at a setting that OCR still read correctly. A one-page document can often stay at 150 dpi, where pages averaged about 125 KB, which keeps fine print noticeably sharper. The tool tries the sharper settings first and only goes lower when it has to.',
        'Photos inside the PDF cost far more than text. If a single page holds a large colour photo, that one page can use most of the budget. Cropping the photo before you build the PDF, or using our JPG to PDF tool with the small size option, gives a better result than compressing afterwards.'
      ],
      facts: [
        { label: 'Realistic fit', value: 'About 3 scanned pages' },
        { label: 'One page can keep', value: 'Around 150 dpi' },
        { label: 'Processing', value: 'In this browser tab' }
      ],
      bestForTitle: 'Usually works for',
      bestFor: ['A two- or three-page transcript or mark sheet', 'A reference letter with a letterhead and signature', 'A short proof-of-income statement scanned in colour'],
      verifyTitle: 'Before you upload the result',
      verify: ['Read the grades, amounts or ID numbers at 100% zoom', 'Check that every page is still there and in order', 'Make sure the portal counts the same size the tool reports']
    },
    caveats: [
      'The target is 200 × 1,024 bytes; the exact byte count is shown so you can check it against the site’s own rule.',
      'Images in CMYK, indexed or other unusual colour formats are left untouched, which can stop some files from reaching the target.',
      'Fillable form fields and links are kept, but if the file was digitally signed, compressing it invalidates the signature.'
    ],
    faqs: [
      {
        question: 'How many pages can I fit into 200 KB?',
        answer: 'In our measurements about three scanned A4 pages at 100 dpi, or one or two pages at 150 dpi. Pages with large photos take more; pages of plain text from a word processor take much less.'
      },
      {
        question: 'Can I choose the quality myself instead of a size?',
        answer: 'Yes. Switch to "Quality level" in the tool and pick Light, Recommended or Strong. The size target is just a shortcut that tries those settings for you.'
      },
      {
        question: 'Why does the result look slightly softer than the original?',
        answer: 'To save space the scanned pages are stored at a lower resolution and as JPEG. The tool stops at the first setting that fits, so you lose no more detail than the 200 KB limit forces.'
      }
    ]
  },
  {
    slug: 'compress-pdf-to-500kb',
    bytes: 500 * 1024,
    label: '500 KB',
    seoTitle: 'Compress PDF to 500 KB in Your Browser | PDFFlow',
    seoDesc: 'Reduce a PDF to under 500 KB for applications, claims and email forms. No upload, no sign-up; see the before and after size before downloading.',
    title: 'Compress PDF to 500 KB',
    description: 'For claim forms, visa and university portals and other sites with a 500 KB cap. The target is preselected and the sharpest fitting setting is chosen.',
    guide: {
      heading: 'How much a 500 KB PDF can hold',
      overview: [
        'Half a megabyte is a frequent limit on insurance and expense claim forms, visa and university application portals, and contact forms that accept one attachment. It is generous enough for a full letter or a short report, but not for a long colour scan straight from a phone camera, which can be several megabytes a page.',
        'With pages averaging about 125 KB at 150 dpi in our test, 500 KB fits around four scanned pages with fine print still sharp, or about eight pages at 100 dpi. For a typical bundle such as a claim form plus two receipts, the tool will usually not need to go below 150 dpi.',
        'If the PDF is a slide deck or a brochure exported from design software, its size may come from many high-resolution photos. Those compress very well. If it is a long text document and still over 500 KB, the size is more likely from embedded fonts, which this tool keeps intact so the text stays searchable and selectable.'
      ],
      facts: [
        { label: 'Realistic fit', value: '4 pages at 150 dpi' },
        { label: 'Or', value: 'About 8 pages at 100 dpi' },
        { label: 'Processing', value: 'In this browser tab' }
      ],
      bestForTitle: 'Usually works for',
      bestFor: ['A claim form with a few photographed receipts', 'A passport-style page plus supporting letters', 'A short slide deck with photos'],
      verifyTitle: 'Before you upload the result',
      verify: ['Check receipts and totals are still legible', 'Look at photos for visible blocky artefacts', 'Confirm the page count matches the original']
    },
    caveats: [
      'The target is 500 × 1,024 bytes. If a site rejects a file the tool says is under the limit, the site may be counting 500,000 bytes.',
      'Only images are re-encoded. Text stays text, so the file stays searchable.',
      'A digitally signed PDF changes when compressed, and viewers will report the signature as no longer valid.'
    ],
    faqs: [
      {
        question: 'Will compressing to 500 KB make my photos look bad?',
        answer: 'At the settings the tool usually needs for 500 KB (150 dpi and above for short files), photos look fine on screen. Large prints may show softness. Look at the result before submitting.'
      },
      {
        question: 'My PDF is already under 500 KB. What happens?',
        answer: 'The tool still tries the mildest setting and reports the new size. If nothing meaningful was saved, it says so and you can keep using your original.'
      },
      {
        question: 'Does this work on a phone?',
        answer: 'Yes, in a current mobile browser. Very large files use a lot of memory, so on a phone keep it to scans of a few dozen pages at most.'
      }
    ]
  },
  {
    slug: 'compress-pdf-to-1mb',
    bytes: 1024 * 1024,
    label: '1 MB',
    seoTitle: 'Compress PDF to 1 MB Free, Files Stay on Your Device | PDFFlow',
    seoDesc: 'Get a large scanned PDF under 1 MB for email or upload forms. Processed locally in your browser; shows how much was saved and what was left untouched.',
    title: 'Compress PDF to 1 MB',
    description: 'For upload forms and systems that stop at 1 MB. The target is preselected, so add your PDF and the tool finds the mildest setting that fits.',
    guide: {
      heading: 'Getting a long scan under 1 MB',
      overview: [
        'A 1 MB limit shows up on government and council e-services, school and job application systems, and older document management tools. Unlike the 100 KB and 200 KB limits, it is meant for whole documents, so it is usually multi-page scans that run over.',
        'Our 12-page test scan (nine text pages and three photos) started at 39.3 MB. At 150 dpi it came to 1.50 MB; at 150 dpi with stronger JPEG compression it was 1.00 MB, and at 100 dpi it was 0.72 MB with OCR still reading the text correctly. So a scan of up to about eight pages usually fits at 150 dpi, and up to about fifteen at 100 dpi.',
        'If a much longer document will not fit, the honest fix is to send fewer pages: drop blank and duplicate pages first, or split the file into parts if the system accepts more than one upload.'
      ],
      facts: [
        { label: 'Realistic fit', value: 'About 8 pages at 150 dpi' },
        { label: 'Or', value: 'About 15 pages at 100 dpi' },
        { label: 'Processing', value: 'In this browser tab' }
      ],
      bestForTitle: 'Usually works for',
      bestFor: ['A multi-page contract or lease scanned with a phone', 'A school or job application bundle', 'A report with charts and a few photos'],
      verifyTitle: 'Before you upload the result',
      verify: ['Skim every page for blur in small print', 'Make sure blank or duplicate pages you meant to drop are gone', 'Compare the reported size with the system’s rule (1 MB may mean 1,000,000 bytes)']
    },
    caveats: [
      'The target is 1,048,576 bytes (1 MiB). Systems that count 1 MB as 1,000,000 bytes need a little more margin; the exact size is shown.',
      'Large files are processed in your device’s memory. On a phone, a scan of hundreds of pages can be too much for the browser tab.',
      'Pages made only of text and vector drawings barely shrink. The tool says so rather than inventing savings.'
    ],
    faqs: [
      {
        question: 'Why does a 10 MB scan shrink so much but a 2 MB text PDF barely changes?',
        answer: 'Scans are photographs of pages, stored at high resolution; lowering that resolution saves most of the space. A text PDF is already compact, and its size usually comes from fonts that need to stay in the file.'
      },
      {
        question: 'Is there a file size limit?',
        answer: 'There is no fixed limit, but everything happens in your browser’s memory. Files up to a few hundred megabytes work on most computers; phones have less room.'
      },
      {
        question: 'Can I get the file even if it does not reach 1 MB?',
        answer: 'Yes. If the target is out of reach, the tool shows the smallest size it managed and lets you download that, so you can decide whether to split the file instead.'
      }
    ]
  }
];

export const compressTargetBySlug = (slug: string) => compressTargets.find((target) => target.slug === slug);
export const compressTargetRoutes = compressTargets.map((target) => `/en/${target.slug}`);
