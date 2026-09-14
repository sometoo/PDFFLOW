import type { BlogPostData } from './blogData';

export const blogPostsEn: BlogPostData[] = [
  {
    slug: 'scanned-pdf-to-word-ocr',
    title: 'Scanned PDF to Word: OCR, Languages, and Layout Limits',
    description: 'Convert image-only PDFs into editable Word text with English or Korean OCR. Learn what happens to tables and columns and what to check before using the result.',
    date: '2026-09-14',
    readTime: '6 min',
    category: 'Conversion Guide',
    introduction: 'If dragging across a sentence selects a whole page instead of individual words, your PDF may contain photographs rather than text. Renaming it to .docx cannot make those words editable. OCR must recognize the characters before they can become Word paragraphs. PDFFlow reads existing PDF text first and uses OCR for pages without usable text.',
    sections: [
      { heading: '1. Check a representative page first', content: 'Keep the original and start with a page that includes both normal text and a difficult area such as a table. A digitally created PDF can usually supply text without OCR. A document containing both scans and digital pages needs a decision for each page. An old scan may already have an inaccurate hidden text layer; extracting that layer can reproduce its mistakes. Selectable text is useful, but it is not proof that the words are correct.' },
      { heading: '2. Choose the language in the document', content: 'English is the default OCR language. Choose English + Korean for Korean or mixed-language documents; the website language does not determine the language of your file. The first OCR run needs to download recognition software and language data. Recognition then runs in your browser. Processing time depends on page images and your device. For a long scan, extract the pages you actually need and work in smaller batches.' },
      { heading: '3. Improve the source before conversion', content: 'Enlarging a blurred photograph cannot recover missing character strokes. If you can retake the photo, flatten the paper, hold the camera parallel to it, and avoid glare and shadows. Keep small letters legible when compressing images into a PDF. Do not assume that perspective, curved pages, or shadows are automatically corrected. Handwriting and mathematical notation also need special care and are not promised to convert accurately.' },
      { heading: '4. Understand tables and multiple columns', content: 'The output focuses on editable text and paragraphs. Table cells, two-column reading order, pictures, and original fonts may not be reconstructed. Table and column formatting is in beta and being improved. Compare each column heading with the values below it: readable words in the wrong row can change the meaning. If a table is essential, you may need to create a new Word table and move verified values into its cells.' },
      { heading: '5. Review the Word file against the scan', content: 'Check names, dates, totals, decimal points, minus signs, and reference numbers first. The letter O and digit 0, or lowercase l and digit 1, can be confused even in an otherwise readable sentence. Compare every source page for missing paragraphs and check whether headers or footers have entered the main text. Keep the scan alongside the corrected Word file so another person can verify uncertain passages.' }
    ],
    example: 'Suppose you need to edit three English notice pages and one Korean attachment. Choose English + Korean, convert the document, and edit the recovered paragraphs in Word. Compare the attachment table with the scan one row at a time. This illustrates a workflow, not a measured conversion result or a customer testimonial.',
    caveat: 'OCR can misread or omit characters. Exact restoration of tables, columns, images, fonts, and complex layouts is not guaranteed. This tool produces DOCX; creating a searchable PDF with a hidden text layer is a different task.',
    faqs: [
      { question: 'Is my PDF uploaded for OCR?', answer: 'The document is processed in your browser rather than uploaded to a document-processing server. Downloads of OCR software and language data, and normal website or advertising requests, are separate from the document contents.' },
      { question: 'Does the Word file just contain pictures of the pages?', answer: 'OCR turns recognized characters into editable paragraphs instead of simply placing a full-page image in Word. That also means the original visual layout is not preserved exactly.' },
      { question: 'Is Korean recognition as accurate as English?', answer: 'Both are available, but equal accuracy is not guaranteed. Font, image clarity, and character size affect results. Check a representative page from your own document before processing a large batch.' }
    ],
    relatedTools: [{ name: 'PDF to Word with OCR', path: '/en/pdf-to-word' }, { name: 'JPG to PDF', path: '/en/jpg-to-pdf' }, { name: 'Extract selected pages', path: '/en/pdf-extract-pages' }]
  },
  {
    slug: 'merge-vs-split-pdf',
    title: 'When Should You Merge or Split PDF Files?',
    description: 'Explore the key use cases for merging and splitting PDF files in business and everyday life. Learn how to choose the right tool to optimize your document workflow.',
    date: '2026-06-01',
    readTime: '6 min',
    category: 'PDF Tips',
    introduction: 'In the modern office environment, dealing with digital documents is a daily routine. Often, we find ourselves needing to combine several individual reports into a single, cohesive file to send to a manager. Other times, we might need to separate just a few essential pages from a massive manual. These fundamental tasks are known as "merging" and "splitting" PDFs. While they seem simple, many users do not realize how combining these two operations can dramatically improve their efficiency. In this article, we will cover the best practices for when to merge and when to split your documents, and how to create a seamless workflow.',
    sections: [
      {
        heading: '1. Combining Contributions with PDF Merge',
        content: 'PDF merging is the process of combining multiple separate PDF files into a single, unified document. This is highly useful when you need to assemble different files for a report, portfolio, or presentation. For instance, when creating an annual company review, different departments—such as planning, finance, and HR—will write their reports separately. Merging these individual files allows you to present a single, polished review to stakeholders. It is also extremely helpful for students who need to combine their assignments, cover letters, and certificates into a single file before applying for a job.'
      },
      {
        heading: '2. Organizing Large Documents with PDF Split',
        content: 'On the other hand, PDF splitting is the process of breaking a single, multi-page PDF document into smaller files. This is particularly useful for legal contracts, ebooks, or government reports that contain hundreds of pages. If you only need to review or send a specific section, splitting the document by page ranges allows you to discard the irrelevant parts. This reduces the file size, making it much easier to share via email or open on mobile devices where loading massive documents can cause performance issues.'
      },
      {
        heading: '3. Mixing Both Tools for an Advanced Workflow',
        content: 'The most efficient workers often combine both tools. Imagine you have three separate project proposals, and you want to extract page 3 from the first, page 7 from the second, and pages 12-15 from the third, then compile them into one custom summary. First, you split or extract the specific pages from each file. Next, you load these extracted pages into the merge tool and combine them in the desired sequence. This process allows you to compile custom reports without buying expensive desktop editor software.'
      }
    ],
    example: 'For five branch reports, check each cover and page orientation. Exclude unnecessary appendices, merge in branch order, then confirm the final page count and boundaries between reports.',
    caveat: 'Files that are locked or encrypted may not be editable directly. Please ensure you have the proper viewing rights to edit or merge the files. If you refresh your web browser during the upload process, the file queue will reset, so keep the window active until the download starts.',
    faqs: [
      {
        question: 'Can I reorder the files before merging them?',
        answer: 'Yes, in PDFFlow, once you upload multiple files in the Merge PDF section, a list will appear. You can use the up (▲) and down (▼) buttons on each item to arrange them in the exact sequence you want before clicking the merge button.'
      },
      {
        question: 'Is there a limit to how many files I can split?',
        answer: 'There is no strict software limit on the number of files you can split. However, because all processing is performed locally on your device, splitting a massive document into hundreds of pages might slow down your browser tab depending on your device RAM.'
      },
      {
        question: 'Will the quality of my documents decrease after merging?',
        answer: 'The merge does not intentionally rasterize pages, so ordinary text and vector graphics retain their clarity. Document-level features such as signatures, outlines, forms, attachments, and some links may change.'
      }
    ],
    relatedTools: [
      { name: 'Merge PDF Tool', path: '/en/pdf-merge' },
      { name: 'Split PDF Tool', path: '/en/pdf-split' }
    ]
  },
  {
    slug: 'extract-selected-pdf-pages',
    title: 'How to Save Only Selected Pages from a PDF',
    description: 'Learn how to extract specific pages from a multi-page PDF document and save them as a new file quickly and securely without uploading data to external servers.',
    date: '2026-06-03',
    readTime: '5 min',
    category: 'PDF Tips',
    introduction: 'When dealing with extensive PDF files like manuals, invoices, or academic articles, you often only need one or two pages. Sharing the entire file with others is inefficient, increases load times, and can sometimes expose sensitive information. Page extraction is the ideal solution to isolate the pages you need. By extracting specific pages, you create a new document containing only the selected content. In this guide, we will show you how to extract pages quickly and safely using browser-based utilities.',
    sections: [
      {
        heading: '1. Identifying the Correct Page Numbers',
        content: 'Before using an extraction utility, open your PDF in a viewer and note the physical page numbers you want to keep. Be careful: the numbers printed on the pages (such as Roman numerals in a preface) may not match the actual page sequence numbers recognized by PDF readers. Always use the absolute sequential numbers (e.g., page 5 of 50) shown in the reader interface to avoid extracting the wrong pages.'
      },
      {
        heading: '2. The Benefits of Page Extraction',
        content: 'Extraction creates a new document from selected pages and does not modify the source file. It is useful when a 50-page portfolio contains one certificate that needs to be shared. The smaller result limits which pages are disclosed, but you should still inspect document metadata, attachments, and the final page selection when confidentiality matters.'
      },
      {
        heading: '3. Managing Document Security with Extraction',
        content: 'Many data leaks happen because employees share entire documents instead of the specific pages required. If a contract has 20 pages, and you only need to show the signature page to a vendor, you should extract only that single page. Adopting this practice in your office routine ensures that internal pricing or secondary clauses are not shared unnecessarily.'
      }
    ],
    example: 'To share selected work from a portfolio, enter "5, 12, 18-20" in the extraction tool. The result should contain five pages in that order. Check the first and last page of each case study before sending it.',
    caveat: 'Make sure your page ranges are entered correctly (e.g., separated by commas or using a dash for ranges). Entering numbers that exceed the total pages of the document will trigger a validation alert.',
    faqs: [
      {
        question: 'Can I extract non-consecutive page ranges at once?',
        answer: 'Yes, you can combine individual pages and ranges using commas. For example, typing "1, 3, 5-8" will extract page 1, page 3, and pages 5 through 8, compiling all of them into a single new PDF document.'
      },
      {
        question: 'Does page extraction delete the pages from the original file?',
        answer: 'No. The selected pages are copied into a new download and the source file is not written to. Keep your own source copy and inspect the new document before deleting anything.'
      },
      {
        question: 'Can I extract pages from a document that is encrypted?',
        answer: 'This tool does not decrypt password-protected PDFs. If a protected file is rejected, obtain an unprotected copy from its owner or use an authorized application to prepare one.'
      }
    ],
    relatedTools: [
      { name: 'Extract PDF Pages Tool', path: '/en/pdf-extract-pages' },
      { name: 'Delete PDF Pages Tool', path: '/en/pdf-delete-pages' }
    ]
  },
  {
    slug: 'browser-based-pdf-privacy',
    title: 'Why Browser-Based PDF Tools Are Better for Privacy',
    description: 'Compare server uploads with local browser processing and learn what else to check before working with a sensitive document.',
    date: '2026-06-05',
    readTime: '7 min',
    category: 'PDF Tips',
    introduction: 'Online PDF tools can look similar while processing documents in different places. Some send files to a remote server; others download code that works on the file in browser memory. For contracts, identity records, and financial evidence, this distinction matters—but local processing does not solve every security risk. This guide explains what it changes and what you should still verify.',
    sections: [
      {
        heading: '1. The Hidden Risks of Server Uploads',
        content: 'With server-side processing, the browser sends a file to a remote system and downloads the result later. This is not automatically unsafe, but it requires you to trust the provider\'s encryption, retention period, access controls, processing region, and incident response. If your organization prohibits unapproved external storage, convenience is not permission to upload a document.'
      },
      {
        heading: '2. How Client-Side Processing Works',
        content: 'A client-side tool first downloads the application code and PDF library, then reads the selected file in device memory and creates an output locally. The important distinction is that document bytes are not submitted to a conversion server. Ordinary page, advertising, or error-reporting requests can still occur, and local processing cannot protect a compromised device or malicious browser extension.'
      },
      {
        heading: '3. Best Practices for Sensitive Documents',
        content: 'Start with your employer or institution\'s security policy; if unapproved web tools are prohibited, do not use one even when it claims local processing. For personal files, read the privacy policy and use the browser Network panel to look for large POST or PUT requests after selecting a file. An offline test can be supporting evidence, but cache state means it is not proof by itself.'
      }
    ],
    example: 'Before handling documents containing personal identifiers, check the approved-tool policy, keep a source copy, and remove pages that are not needed. Inspect the result for accidental disclosure and describe errors without attaching the actual document to a support email.',
    caveat: 'Local processing reduces exposure to a conversion server, but it does not secure your device, browser extensions, screen captures, or the folder where the result is saved. Organizational policy takes priority for work documents.',
    faqs: [
      {
        question: 'Does PDFFlow store any metadata about my files?',
        answer: 'The tools do not send document contents or filenames to a PDFFlow processing server. Website connection and advertising requests are separate and are described in the Privacy Policy.'
      },
      {
        question: 'Is local processing slower than server processing?',
        answer: 'Local processing avoids a document upload and download, but speed depends on the device, browser memory, document complexity, and number of pages. A server may be faster on low-powered devices.'
      },
      {
        question: 'Can I use local tools on my mobile phone?',
        answer: 'Current mobile browsers support the required file APIs, but large or image-heavy documents can exceed mobile memory. Keep the original and use smaller batches when a tab reloads or becomes unresponsive.'
      }
    ],
    relatedTools: [
      { name: 'PDFFlow Home', path: '/en' },
      { name: 'Privacy Policy', path: '/en/privacy' }
    ]
  },
  {
    slug: 'delete-pdf-pages-tips',
    title: 'What to Check Before Deleting PDF Pages',
    description: 'Learn how to remove unwanted pages from a PDF file safely and what structural checks you should perform to ensure the document remains valid.',
    date: '2026-06-07',
    readTime: '5 min',
    category: 'PDF Tips',
    introduction: 'After finalizing a document or project report, you might notice blank pages or draft notes that should not be shared. Removing these pages is a great way to clean up the document. However, deleting pages can sometimes disrupt the document structure, breaking links or shifting page references. In this guide, we will discuss the best practices for deleting PDF pages and how to verify that your document remains consistent after editing.',
    sections: [
      {
        heading: '1. Removing Blank Pages and Margins',
        content: 'Many documents prepared for printing contain blank spacer pages to align chapters. When distributing these files digitally, these blank pages are unnecessary and interrupt the reading flow. Deleting them improves readability. Additionally, removing pages containing confidential calculations or raw drafts ensures that only the final approved content is distributed.'
      },
      {
        heading: '2. The Importance of Backing Up Your Files',
        content: 'Deleting pages is a destructive editing process. If you accidentally delete a copyright page or an annex index, you cannot easily restore it unless you have a copy of the original file. Always keep a backup of the original document in a separate folder before you apply deletions.'
      },
      {
        heading: '3. Verifying Links and Document Integrity',
        content: 'After deleting pages, open the new PDF and inspect the structure. Some PDFs contain internal page links or table of contents bookmarks. If a page that was target of a bookmark is deleted, that bookmark may become inactive or redirect to the wrong page. Double-check your table of contents to verify all links function correctly.'
      }
    ],
    example: 'If draft notes occupy page 45 of a thesis, keep the source and remove that page from a new copy. Check the pages on either side and any appendix references before submitting the result.',
    caveat: 'When entering the page numbers to delete, verify the ranges (e.g. 2, 4, 7-9). You must keep at least one page in the document, as a PDF cannot exist with zero pages.',
    faqs: [
      {
        question: 'Does deleting pages reduce the file size?',
        answer: 'Yes, removing pages will generally reduce the file size. However, if the pages contain font files or shared assets that are still used by other pages in the document, the reduction in file size might be small.'
      },
      {
        question: 'Can I delete multiple ranges of pages at once?',
        answer: 'Yes, you can enter multiple single pages and page ranges separated by commas (e.g., "3, 6, 8-12"). The tool will compile the list and remove all specified pages at once.'
      },
      {
        question: 'Is it possible to undo a page deletion after downloading?',
        answer: 'Once the document is saved and downloaded, the pages are permanently removed from that specific file. You will need to refer back to your backup copy if you need to recover deleted pages.'
      }
    ],
    relatedTools: [
      { name: 'Delete PDF Pages Tool', path: '/en/pdf-delete-pages' },
      { name: 'Extract PDF Pages Tool', path: '/en/pdf-extract-pages' }
    ]
  },
  {
    "slug": "jpg-to-pdf-guide",
    "title": "JPG to PDF: Reduce Photo File Size Without Losing Readable Text",
    "description": "Choose image compression for smaller PDFs, understand why photos make large files, and check small text before sharing or OCR.",
    "date": "2026-06-08",
    "updatedDate": "2026-09-14",
    "readTime": "6 min",
    "category": "PDF Tips",
    "introduction": "A PDF is a container, not an automatic photo compressor. Several large phone photos can remain large when placed on PDF pages. Making the displayed page smaller does not necessarily remove image pixels. PDFFlow offers image quality settings during JPG-to-PDF conversion so you can balance attachment size against the detail you need.",
    "sections": [
      {
        "heading": "1. Start with the submission requirement",
        "content": "Check the receiving website for a maximum file size, page count, accepted format, and required paper size before converting. These are different requirements: a smaller file can still have the wrong page dimensions. PDFFlow creates a page for each image and preserves its proportions. It does not turn every image into an A4 or US Letter page. Keep original photos so you can retry with more detail if a receiving office rejects the result."
      },
      {
        "heading": "2. Choose a quality setting for your document",
        "content": "Balanced is the default for ordinary documents. Small file prioritizes attachment size; High quality keeps more detail for small print or later OCR. Original embeds image data without image compression and may produce a much larger PDF. Compressed modes reduce oversized images and encode them as JPEG. Transparent PNG regions become white in those modes, while Original preserves transparency. A diagram with fine lines may need High quality or Original even when a normal photo looks good at Balanced."
      },
      {
        "heading": "3. Why there is no guaranteed compression percentage",
        "content": "Results depend on the source. Large photos with more pixels than you need often have room for reduction. A JPEG that is already optimized may shrink little, and the PDF container adds its own overhead. Repeatedly converting PDF to JPG and back can reduce detail without a useful size saving. Work from the original images when trying another quality setting, and compare the downloaded file size rather than assuming that every conversion will be smaller."
      },
      {
        "heading": "4. Check the details that matter",
        "content": "Arrange the photos in the intended order, choose a setting, convert, and open the downloaded PDF. Compare the smallest text, stamps, dates, and receipt totals with the source. Check the page at normal reading size, then zoom in around thin strokes. If text is smeared or punctuation disappears, move to a higher-quality setting. If the file remains too large, remove unnecessary pages only when the recipient allows it, or ask whether separate attachments are accepted."
      },
      {
        "heading": "5. Prepare for OCR without confusing it with compression",
        "content": "An image-only PDF still contains pictures of words, even when those words look sharp. JPG-to-PDF conversion does not create searchable or editable text. For Word output, open the PDF in PDF to Word and choose English or English + Korean for OCR. Keep small text clear before that step; increasing the resolution of an already blurred image cannot recover missing details. Read the OCR result against the source, especially amounts and reference numbers."
      },
      {
        "heading": "6. Handle browser limits",
        "content": "The converter accepts up to 50 images, 150 MB in total, and 40 megapixels per image. These are input limits, not a promise that every device can process the maximum. Decoding an image uses more memory than its compressed file size suggests. If a mobile tab reloads or fails, use fewer images in each batch or a device with more available memory. Do not close or refresh the tab until the output is ready."
      }
    ],
    "example": "For a hypothetical receipt submission, start with Balanced, arrange receipts by date, and compare the exported size with the portal limit. Inspect the faintest receipt and the smallest totals. If they are difficult to read, retry from the original images at High quality. This is a suggested checking sequence, not a measured file-size saving.",
    "caveat": "Compression can discard image detail. This tool creates a PDF from JPG, JPEG, and PNG images; it is not a general compressor for an existing PDF and does not add an OCR text layer.",
    "faqs": [
      {
        "question": "Can I guarantee a result below 1 MB or 5 MB?",
        "answer": "No fixed output size is guaranteed. Image count, detail, dimensions, and chosen quality affect the result. Check the actual exported size against your destination limit."
      },
      {
        "question": "Does a smaller PDF automatically remain good for OCR?",
        "answer": "No. OCR needs distinguishable character strokes. Use High quality for small print and compare the recognized text with the original. Good lighting and a sharp source matter as well."
      },
      {
        "question": "What image formats are supported?",
        "answer": "JPG, JPEG, and PNG. Convert other formats to a supported image format first; do not rename an extension and expect the image format to change."
      }
    ],
    "relatedTools": [
      {
        "name": "JPG to PDF with compression",
        "path": "/en/jpg-to-pdf"
      },
      {
        "name": "PDF to Word with OCR",
        "path": "/en/pdf-to-word"
      }
    ]
  },
  {
    slug: 'pdf-to-jpg-quality',
    title: 'Does Converting PDF to JPG Reduce Quality?',
    description: 'Learn the technical differences between PDF and JPG formats, how rendering resolution affects quality, and tips to keep your images sharp.',
    date: '2026-06-09',
    updatedDate: '2026-09-14',
    readTime: '6 min',
    category: 'PDF Tips',
    introduction: 'PDF is a versatile format that can contain text, vectors, and embedded images. However, if you want to share a document on social media or view it without a PDF reader, converting the pages into JPG images is a convenient solution. A common concern during this process is quality loss. Will the text become blurry or pixelated? In this article, we explain the conversion process and how you can maintain high image quality.',
    sections: [
      {
        heading: '1. Vector vs. Raster Formats',
        content: 'A PDF can contain text, vector shapes, and raster images. Vector shapes and ordinary text can remain sharp as you zoom, but embedded scans already have a fixed pixel resolution. JPG stores a grid of pixels. Rendering a PDF page to JPG fixes the entire page at one resolution, so it can no longer preserve the unlimited scalability of vector content.'
      },
      {
        heading: '2. The Role of Rendering Scale (DPI)',
        content: 'Rendering scale controls the number of output pixels. A larger scale can preserve more detail from vector text, while using more memory. It cannot recover missing strokes from a blurred scan. PDFFlow uses its configured rendering scale rather than offering a DPI selector, so inspect the exported image at its intended display size instead of assuming that the conversion improves every source.'
      },
      {
        heading: '3. Managing File Size and Compression',
        content: 'Higher resolution means more pixels in both dimensions, so memory use and file size grow quickly. For web sharing, convert one representative page first and inspect small text at its intended display size. If the document is long, render only the pages you need before committing to a large ZIP download.'
      }
    ],
    example: 'To prepare a PDF page for an image post, convert the required page and inspect small lettering at the intended display size. Check whether a separate crop is needed for the publishing platform.',
    caveat: 'When converting multiple pages to JPG, downloading them individually can cause browser pop-up blocks. PDFFlow solves this by packaging all pages into a single ZIP file for download.',
    faqs: [
      {
        question: 'Can I extract text from the JPG file after conversion?',
        answer: 'No, once a page is converted to a JPG, it becomes a flat image file. You can no longer select, copy, or search for text within the image.'
      },
      {
        question: 'Can I convert only specific pages instead of the whole file?',
        answer: 'Yes, you can specify page ranges (e.g., "1, 3, 5-7") in the options panel to render and extract only the pages you need, saving time and storage space.'
      },
      {
        question: 'Is my document content secure during conversion?',
        answer: 'Yes, because the rendering is performed entirely in your browser using local canvas elements, the PDF pages are never sent to external servers.'
      }
    ],
    relatedTools: [
      { name: 'PDF to JPG Converter', path: '/en/pdf-to-jpg' },
      { name: 'JPG to PDF Converter', path: '/en/jpg-to-pdf' }
    ]
  }
];
