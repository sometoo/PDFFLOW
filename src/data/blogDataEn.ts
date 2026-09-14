import type { BlogPostData } from './blogData';

export const blogPostsEn: BlogPostData[] = [
  {
    "slug": "scanned-pdf-to-word-ocr",
    "title": "Scanned PDF to Word: OCR, Languages, and Layout Limits",
    "description": "Convert image-only PDFs into editable Word text with English or Korean OCR. Learn what happens to tables and columns and what to check before using the result.",
    "date": "2026-09-14",
    "readTime": "6 min",
    "category": "Conversion Guide",
    "introduction": "If dragging across a sentence selects a whole page instead of individual words, your PDF may contain photographs rather than text. Renaming it to .docx cannot make those words editable. OCR must recognize the characters before they can become Word paragraphs. PDFFlow reads existing PDF text first and uses OCR for pages without usable text.",
    "sections": [
      {
        "heading": "1. Choose automatic detection or OCR every page",
        "content": "Automatic mode first extracts existing text and applies OCR to pages with very little text. A page can mix a selectable header with a photographed table; automatic detection may then use the header and miss words inside the image. Choose OCR every page for mixed pages or a scan with an incorrect hidden text layer. This re-recognizes the entire page rather than merging old text with OCR, so compare spelling and numbers with the source."
      },
      {
        "heading": "2. Choose the language in the document",
        "content": "English is the default. Choose English + Korean for Korean or mixed-language documents; website language and document language are separate. The PDF input limit is 100 MB, and at most 30 pages can undergo OCR in one conversion. OCR every page counts all pages toward that limit. Split a longer scan into smaller PDFs first. Engine and language downloads come from jsDelivr on first use, so internet access is needed even though the document stays in your browser."
      },
      {
        "heading": "3. Improve the source before conversion",
        "content": "Enlarging a blurred photograph cannot recover missing character strokes. If you can retake the photo, flatten the paper, hold the camera parallel to it, and avoid glare and shadows. Keep small letters legible when compressing images into a PDF. Do not assume that perspective, curved pages, or shadows are automatically corrected. Handwriting and mathematical notation also need special care and are not promised to convert accurately."
      },
      {
        "heading": "4. Understand tables and multiple columns",
        "content": "The output focuses on editable text and paragraphs. Table cells, two-column reading order, pictures, and original fonts may not be reconstructed. Table and column formatting is in beta and being improved. Compare each column heading with the values below it: readable words in the wrong row can change the meaning. If a table is essential, you may need to create a new Word table and move verified values into its cells."
      },
      {
        "heading": "5. Review the Word file against the scan",
        "content": "Check names, dates, totals, decimal points, minus signs, and reference numbers first. The letter O and digit 0, or lowercase l and digit 1, can be confused even in an otherwise readable sentence. Compare every source page for missing paragraphs and check whether headers or footers have entered the main text. Keep the scan alongside the corrected Word file so another person can verify uncertain passages."
      }
    ],
    "example": "For a four-page English notice with one photographed Korean attachment, choose English + Korean. If the attachment shares a page with selectable text, enable OCR every page. Compare the attachment table row by row and check all four pages for missing text.",
    "caveat": "OCR can misread or omit characters. Exact restoration of tables, columns, images, fonts, and complex layouts is not guaranteed. This tool produces DOCX; creating a searchable PDF with a hidden text layer is a different task.",
    "faqs": [
      {
        "question": "Is my PDF uploaded for OCR?",
        "answer": "The document is processed in your browser rather than uploaded to a document-processing server. Downloads of OCR software and language data, and normal website or advertising requests, are separate from the document contents."
      },
      {
        "question": "Does the Word file just contain pictures of the pages?",
        "answer": "OCR turns recognized characters into editable paragraphs instead of simply placing a full-page image in Word. That also means the original visual layout is not preserved exactly."
      },
      {
        "question": "Is Korean recognition as accurate as English?",
        "answer": "Both are available, but equal accuracy is not guaranteed. Font, image clarity, and character size affect results. Check a representative page from your own document before processing a large batch."
      }
    ],
    "relatedTools": [
      {
        "name": "PDF to Word with OCR",
        "path": "/en/pdf-to-word"
      },
      {
        "name": "JPG to PDF",
        "path": "/en/jpg-to-pdf"
      },
      {
        "name": "Extract selected pages",
        "path": "/en/pdf-extract-pages"
      }
    ],
    "updatedDate": "2026-09-15"
  },
  {
    "slug": "merge-vs-split-pdf",
    "title": "When Should You Merge or Split PDF Files?",
    "description": "Choose merge, split, or extraction by the files you need at the end. Includes page-range examples, ZIP outputs, and checks before sharing.",
    "date": "2026-06-01",
    "readTime": "6 min",
    "category": "PDF Tips",
    "introduction": "Start with the output you need. Merge joins several PDFs into one. Split produces a separate PDF for each page or range. Extraction collects selected pages from one source into one new PDF. Choosing by output avoids splitting a file into dozens of pieces when you only need one attachment.",
    "sections": [
      {
        "heading": "1. Merge when several source files must become one",
        "content": "Select the PDFs and use the up and down buttons to put them in the required order. All pages from a file stay together; the file list does not rearrange individual pages inside it. If the second report contains an unwanted appendix, prepare that report with extraction or deletion before merging. Check the last page of one report and the first page of the next in the downloaded document."
      },
      {
        "heading": "2. Split when you need separate outputs",
        "content": "The split tool has an all-pages mode and a range mode. All-pages mode makes one PDF per page in a ZIP. In range mode, entering 1-3, 8-10 makes two three-page PDFs in a ZIP; entering only 1-3 downloads one PDF directly. Pages outside the specified ranges are not included. Use the page counter in your viewer, not the printed page labels."
      },
      {
        "heading": "3. Extract when selected pages belong in one file",
        "content": "If you need pages 1-3 and 8-10 in a single six-page attachment, use Extract PDF Pages with the same input. To collect pages from different source documents, extract from each source first, then merge those outputs. Count the expected pages before processing so you can spot omissions or accidental repeats afterwards."
      },
      {
        "heading": "4. Check more than the page count",
        "content": "Open the download and confirm report order, orientation, and any required contents pages. Merging and splitting do not intentionally turn ordinary text into images, but bookmarks, forms, attachments, signatures, and links may change. Do not assume a smaller page count guarantees a particular file size; check the actual download against the submission limit."
      }
    ],
    "example": "For five branch reports, check each cover and page orientation. Exclude unnecessary appendices, merge in branch order, then confirm the final page count and boundaries between reports.",
    "caveat": "Protected PDFs are rejected; this workflow does not decrypt passwords. Get an authorized unprotected copy if needed. Keep the source files and leave the tab open until the result is ready.",
    "faqs": [
      {
        "question": "Can I reorder individual pages while merging?",
        "answer": "The merge controls reorder whole files. Use extraction to prepare pages in the desired sequence, then merge those prepared files."
      },
      {
        "question": "Why did I get a ZIP instead of one PDF?",
        "answer": "Splitting all pages or specifying more than one range creates multiple outputs, packaged in a ZIP. For selected pages in one PDF, use extraction instead."
      },
      {
        "question": "Will splitting make each file fit an upload limit?",
        "answer": "Not necessarily. A few photo-heavy pages can still be large. Open the ZIP, inspect each PDF size, and compare it with the receiving site limit."
      }
    ],
    "relatedTools": [
      {
        "name": "Merge PDF",
        "path": "/en/pdf-merge"
      },
      {
        "name": "Split PDF",
        "path": "/en/pdf-split"
      },
      {
        "name": "Extract PDF Pages",
        "path": "/en/pdf-extract-pages"
      }
    ],
    "updatedDate": "2026-09-15"
  },
  {
    "slug": "extract-selected-pdf-pages",
    "title": "How to Save Only Selected Pages from a PDF",
    "description": "Select PDF pages by viewer number, control their order, and check the new file before sharing.",
    "date": "2026-06-03",
    "readTime": "5 min",
    "category": "PDF Tips",
    "introduction": "Extraction copies selected pages into one new PDF. It is useful when an attachment needs a certificate plus selected supporting pages, without the rest of a portfolio. Prepare a list of viewer page numbers first, then compare the resulting file with that list.",
    "sections": [
      {
        "heading": "1. Identifying the Correct Page Numbers",
        "content": "Before using an extraction utility, open your PDF in a viewer and note the physical page numbers you want to keep. Be careful: the numbers printed on the pages (such as Roman numerals in a preface) may not match the actual page sequence numbers recognized by PDF readers. Always use the absolute sequential numbers (e.g., page 5 of 50) shown in the reader interface to avoid extracting the wrong pages."
      },
      {
        "heading": "2. Control order and avoid accidental duplicates",
        "content": "Enter individual numbers and ascending ranges separated by commas. For example, 8, 2-4 produces four pages in the order 8, 2, 3, 4. Extraction keeps the entered order and does not remove duplicates: 2, 2-3 includes page 2 twice. Reverse ranges such as 4-2 are invalid; list 4, 3, 2 if that order is intended."
      },
      {
        "heading": "3. Check context as well as disclosure",
        "content": "A signature or table may refer to definitions on an earlier page. Include the context the recipient needs instead of sending a page that changes meaning on its own. Check retained pages for private details; extraction is not redaction or a guarantee that metadata, annotations, and attached material have been sanitized. Links, forms, bookmarks, and signatures may also change when pages are copied."
      }
    ],
    "example": "To share selected work from a portfolio, enter \"5, 12, 18-20\" in the extraction tool. The result should contain five pages in that order. Check the first and last page of each case study before sending it.",
    "caveat": "Use numbers from 1 through the source page count. A range ending past the last page is rejected. The download is named extracted-pages.pdf; give it a descriptive name and open it before sharing.",
    "faqs": [
      {
        "question": "Can I extract non-consecutive page ranges at once?",
        "answer": "Yes, you can combine individual pages and ranges using commas. For example, typing \"1, 3, 5-8\" will extract page 1, page 3, and pages 5 through 8, compiling all of them into a single new PDF document."
      },
      {
        "question": "Does page extraction delete the pages from the original file?",
        "answer": "No. The selected pages are copied into a new download and the source file is not written to. Keep your own source copy and inspect the new document before deleting anything."
      },
      {
        "question": "Can I extract pages from a document that is encrypted?",
        "answer": "This tool does not decrypt password-protected PDFs. If a protected file is rejected, obtain an unprotected copy from its owner or use an authorized application to prepare one."
      }
    ],
    "relatedTools": [
      {
        "name": "Extract PDF Pages Tool",
        "path": "/en/pdf-extract-pages"
      },
      {
        "name": "Delete PDF Pages Tool",
        "path": "/en/pdf-delete-pages"
      }
    ],
    "updatedDate": "2026-09-15"
  },
  {
    "slug": "browser-based-pdf-privacy",
    "title": "Local PDF Processing: What Stays on Your Device?",
    "description": "Compare server uploads with local browser processing and learn what else to check before working with a sensitive document.",
    "date": "2026-06-05",
    "readTime": "7 min",
    "category": "PDF Tips",
    "introduction": "Online PDF tools can look similar while processing documents in different places. Some send files to a remote server; others download code that works on the file in browser memory. For contracts, identity records, and financial evidence, this distinction matters—but local processing does not solve every security risk. This guide explains what it changes and what you should still verify.",
    "sections": [
      {
        "heading": "1. What a document-processing server receives",
        "content": "With server-side processing, the browser sends a file to a remote system and downloads the result later. This is not automatically unsafe, but it requires you to trust the provider's encryption, retention period, access controls, processing region, and incident response. If your organization prohibits unapproved external storage, convenience is not permission to upload a document."
      },
      {
        "heading": "2. How Client-Side Processing Works",
        "content": "A client-side tool first downloads the application code and PDF library, then reads the selected file in device memory and creates an output locally. The important distinction is that document bytes are not submitted to a conversion server. Ordinary page, advertising, or error-reporting requests can still occur, and local processing cannot protect a compromised device or malicious browser extension."
      },
      {
        "heading": "3. Check requests with a harmless sample",
        "content": "If you know your browser developer tools, open the Network panel before loading the tool. Use a non-sensitive sample, then select it, convert it, and inspect the request destinations and payloads. OCR may download an engine and language data from jsDelivr; a model download is not a document upload. Large POST requests are only one clue: small requests, other methods, or encoded data also need inspection. An empty list or an offline success is not a complete security audit."
      },
      {
        "heading": "4. Check the saved copy and sharing destination",
        "content": "Browser processing does not decide where your download folder is stored. A folder synchronized to cloud storage may upload the result independently of PDFFlow. Confirm the destination on shared devices and follow your organization policy for work documents. Before contacting support, describe the browser and error without attaching the sensitive document."
      }
    ],
    "example": "Before handling documents containing personal identifiers, check the approved-tool policy, keep a source copy, and remove pages that are not needed. Inspect the result for accidental disclosure and describe errors without attaching the actual document to a support email.",
    "caveat": "Local processing reduces exposure to a conversion server, but it does not secure your device, browser extensions, screen captures, or the folder where the result is saved. Organizational policy takes priority for work documents.",
    "faqs": [
      {
        "question": "Does local processing mean the website makes no network requests?",
        "answer": "No. Application files, OCR engine and language downloads, page requests, and advertising can use the network. The relevant distinction is whether your document contents are sent for processing. See the Privacy Policy for website data."
      },
      {
        "question": "Does a failed offline test mean the document was uploaded?",
        "answer": "No. Missing application or OCR files can prevent offline use even when document processing is local. Offline results depend on what has already been downloaded or cached."
      },
      {
        "question": "Will every mobile device process a large PDF?",
        "answer": "No. Browser memory, available storage, and document complexity differ. Try a representative page first and work in smaller batches if the tab reloads or becomes unresponsive."
      }
    ],
    "relatedTools": [
      {
        "name": "PDFFlow Home",
        "path": "/en"
      },
      {
        "name": "Privacy Policy",
        "path": "/en/privacy"
      }
    ],
    "updatedDate": "2026-09-15"
  },
  {
    "slug": "delete-pdf-pages-tips",
    "title": "What to Check Before Deleting PDF Pages",
    "description": "Remove unwanted PDF pages, count what should remain, and check references and sensitive content in the saved copy.",
    "date": "2026-06-07",
    "readTime": "5 min",
    "category": "PDF Tips",
    "introduction": "Delete pages when a PDF contains unwanted whole pages, such as draft notes or duplicates. This does not crop margins or erase selected words on a retained page. Decide which pages to remove using the viewer counter, then verify both the remaining count and the content around each gap.",
    "sections": [
      {
        "heading": "1. Decide whether a blank page is actually unnecessary",
        "content": "A blank spacer can keep a new chapter on the correct side of a printed spread. Removing it may be appropriate for a screen-only copy but can change duplex printing. If you are excluding private notes, check whether the same information also appears on retained pages, annotations, or attachments. Removing a page is not a complete redaction workflow."
      },
      {
        "heading": "2. Enter source page numbers once",
        "content": "Use source viewer numbers even when deleting several pages at once. In a 12-page source, 2, 4, 10-12 removes five distinct pages and leaves seven. You do not need to adjust later numbers for the earlier deletions. Repeated numbers are treated as the same deletion. Out-of-range numbers are rejected, and this tool requires at least one page to remain."
      },
      {
        "heading": "3. Review the copy, not just the success message",
        "content": "The download is a separate file named deleted-pages.pdf; the source on your device is not overwritten by the tool. Open the copy and inspect the page before and after every gap. Check printed references, bookmarks, forms, and signatures. Page removal does not certify that unreferenced PDF objects, metadata, or attachments have been securely erased. Use a dedicated redaction workflow when that is required."
      }
    ],
    "example": "If draft notes occupy page 45 of a thesis, keep the source and remove that page from a new copy. Check the pages on either side and any appendix references before submitting the result.",
    "caveat": "Keep the original for correction. If you removed the wrong page, rerun the operation from the source rather than expecting an undo command in the downloaded copy.",
    "faqs": [
      {
        "question": "Why did the file size barely change?",
        "answer": "Page count is not a reliable measure of PDF size. Shared images, fonts, and other stored objects can remain. This tool removes pages; it does not promise image recompression or a particular reduction."
      },
      {
        "question": "Can I delete several ranges at once?",
        "answer": "Yes. Enter numbers and ranges separated by commas, such as 3, 6, 8-12. Check all numbers against the original page count before running."
      },
      {
        "question": "Does deletion remove words on a page I keep?",
        "answer": "No. It removes whole pages from the page sequence. It does not locate or redact personal information inside retained pages."
      }
    ],
    "relatedTools": [
      {
        "name": "Delete PDF Pages Tool",
        "path": "/en/pdf-delete-pages"
      },
      {
        "name": "Extract PDF Pages Tool",
        "path": "/en/pdf-extract-pages"
      }
    ],
    "updatedDate": "2026-09-15"
  },
  {
    "slug": "jpg-to-pdf-guide",
    "title": "JPG to PDF: Choose Compression and Check Text Clarity",
    "description": "Choose image compression for smaller PDFs, understand why photos make large files, and check small text before sharing or OCR.",
    "date": "2026-06-08",
    "updatedDate": "2026-09-15",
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
        "content": "Balanced is the default for ordinary documents. Small file prioritizes attachment size; High quality keeps more detail for small print or later OCR. Original embeds image data without image compression and may produce a much larger PDF. Compressed modes reduce oversized images and encode them as JPEG. Transparent PNG regions become white in those modes, while Original preserves transparency. A diagram with fine lines may need High quality or Original even when a normal photo looks good at Balanced. A scan that must be printed at an exact physical size needs a separate page-size check; these quality choices control image detail, not an A4 or Letter layout."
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
    "example": "For a receipt submission, start with Balanced, arrange receipts by date, and compare the exported size with the portal limit. Inspect the faintest receipt and the smallest totals. If they are difficult to read, retry from the original images at High quality.",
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
    "slug": "pdf-to-jpg-quality",
    "title": "Does Converting PDF to JPG Reduce Quality?",
    "description": "Understand fixed-resolution JPG output, select the pages you need, and check small text, filenames, and image size after conversion.",
    "date": "2026-06-09",
    "updatedDate": "2026-09-15",
    "readTime": "6 min",
    "category": "PDF Tips",
    "introduction": "Use PDF to JPG when the destination needs an image, such as a page preview or an image attachment. Keep the PDF when searchable text or scalable diagrams matter. A JPG records the page as pixels; it cannot retain all the behavior of the source PDF.",
    "sections": [
      {
        "heading": "1. Distinguish a text page from a scan",
        "content": "PDF can contain text, vector shapes, and raster images. Text and vector shapes can stay sharp as they scale, but a scan already has a fixed number of pixels. Rendering the page to JPG fixes the whole page at one resolution. Increasing the pixel count cannot recreate detail absent from a blurred scan."
      },
      {
        "heading": "2. Know which settings are available",
        "content": "PDFFlow lets you choose all pages or selected page numbers and ranges. It currently renders at a fixed 2.0 scale and saves JPEG at quality 0.9; there is no user-selectable DPI or quality slider. These values describe the renderer, not a guarantee of readable small print. Check an exported page at the size in which it will be displayed."
      },
      {
        "heading": "3. Check the selected pages and output files",
        "content": "One selected page downloads as a JPG. Multiple pages download as a ZIP containing names such as page-3.jpg. Selection is sorted by original page number and duplicate numbers are removed. For example, 5, 1, 5 produces images for pages 1 and 5, not three images in the entered order. Check filenames and image count after extracting the ZIP."
      },
      {
        "heading": "4. Inspect the intended use before converting the rest",
        "content": "Try a page containing the smallest text or thinnest lines first. Compare it with the original at normal viewing size and at 100% image zoom. Check the destination size and aspect ratio requirements; a social post may need a separate crop. If the source is already blurred, obtain a better scan. If the image is still unsuitable for detailed reading, share the PDF where the recipient allows it."
      }
    ],
    "example": "To prepare a PDF page for an image post, convert the required page and inspect small lettering at the intended display size. Check whether a separate crop is needed for the publishing platform.",
    "caveat": "Conversion produces image files, not editable text or preserved PDF links and forms. A long or image-heavy document can exceed browser memory; select fewer pages if the tab becomes unresponsive.",
    "faqs": [
      {
        "question": "Can I select or search text in the JPG?",
        "answer": "The JPG itself contains pixels, not the PDF text layer. A separate OCR-capable app may recognize those pixels. If your goal is editable paragraphs, use PDF to Word directly instead of converting to JPG first."
      },
      {
        "question": "Can I export PNG or choose a DPI?",
        "answer": "This tool exports JPG at its configured rendering settings. It does not currently offer PNG output or a DPI selector."
      },
      {
        "question": "Will a higher-resolution source always give a small file?",
        "answer": "No. Output dimensions and image detail affect size. Inspect one representative result before creating a large ZIP, and check the final size against the destination requirements."
      }
    ],
    "relatedTools": [
      {
        "name": "PDF to JPG Converter",
        "path": "/en/pdf-to-jpg"
      },
      {
        "name": "JPG to PDF Converter",
        "path": "/en/jpg-to-pdf"
      },
      {
        "name": "PDF to Word",
        "path": "/en/pdf-to-word"
      }
    ]
  }
];
