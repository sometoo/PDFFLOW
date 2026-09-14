import { createRequire } from 'node:module';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import JSZip from 'jszip';

// Set PLAYWRIGHT_MODULE to an installed Playwright package. No runtime test dependency ships to users.
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin = process.env.SMOKE_ORIGIN || 'http://127.0.0.1:4173';
const output = await mkdtemp(join(tmpdir(), 'pdfflow-smoke-'));
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const context = await browser.newContext({ acceptDownloads: true });
const page = await context.newPage();
const errors = [];
page.on('pageerror', error => errors.push(`${page.url()}: ${error.message}`));
page.on('dialog', async dialog => { errors.push(dialog.message()); await dialog.dismiss(); });
const documentPosts = [];
const performancePosts = [];
page.on('request', request => {
  if (request.method() !== 'POST') return;
  // Cloudflare injects performance telemetry only on production. Classify its
  // observed JSON schema separately; do not silently ignore arbitrary POSTs.
  const url = new URL(request.url());
  const allowedKeys = new Set(['startTime','pageloadId','eventType','nt','location','versions','bi','memory','firstPaint','firstContentfulPaint','timingsV2','siteToken','st','lcp','fid','cls','fcp','ttfb','inp','referrer']);
  let telemetry;
  try { telemetry = request.postDataJSON(); } catch { /* Not telemetry JSON. */ }
  if (url.origin === new URL(origin).origin && url.pathname === '/cdn-cgi/rum' &&
      request.headers()['content-type']?.includes('application/json') && telemetry &&
      typeof telemetry.eventType === 'number' && Object.keys(telemetry).every(key => allowedKeys.has(key))) {
    performancePosts.push({url:request.url(),keys:Object.keys(telemetry)});
  } else documentPosts.push(request.url());
});
// Advertising is unrelated to document conversion and should not pollute synthetic checks.
await page.route(/googlesyndication|doubleclick|google-analytics/, route => route.abort());
try {
  await page.goto(`${origin}/en/jpg-to-pdf/`);
  const jpeg = Buffer.from(await page.evaluate(async () => {
    const canvas = document.createElement('canvas'); canvas.width = 3000; canvas.height = 2000;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white'; ctx.fillRect(0,0,3000,2000);
    ctx.fillStyle = '#111'; ctx.font = '90px Arial';
    for (let y = 150; y < 1900; y += 130) ctx.fillText('PDFFlow invoice 12345 - readable document', 90, y);
    return Array.from(new Uint8Array(await (await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.98))).arrayBuffer()));
  }));
  await page.locator('input[type=file]').first().setInputFiles({name:'sample.jpg',mimeType:'image/jpeg',buffer:jpeg});
  const compressedDownload = page.waitForEvent('download');
  await page.getByRole('button', {name:/Convert to PDF/i}).click();
  const compressed = await compressedDownload;
  const compressedPath = join(output,'compressed.pdf'); await compressed.saveAs(compressedPath);
  const compressedBytes = await readFile(compressedPath);
  const compressedPdf = await PDFDocument.load(compressedBytes);
  assert.equal(compressedPdf.getPageCount(),1);
  assert.ok(compressedBytes.length < jpeg.length, 'Balanced should reduce this high-quality JPEG fixture');
  console.log(JSON.stringify({check:'jpeg-compression',inputBytes:jpeg.length,pdfBytes:compressedBytes.length}));

  for (const [language, text, needle] of [['eng','Invoice number 12345. Payment received.','12345'],['eng+kor','한글 문서 변환 테스트 12345','한글']]) {
    await page.goto(`${origin}/en/pdf-to-word/`);
    const png = Buffer.from(await page.evaluate(async text => {
      const canvas=document.createElement('canvas'); canvas.width=1600;canvas.height=500;
      const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,1600,500);
      ctx.fillStyle='black';ctx.font='64px "Malgun Gothic", Arial';ctx.fillText(text,60,150);
      return Array.from(new Uint8Array(await (await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))).arrayBuffer()));
    },text));
    const pdf=await PDFDocument.create();const image=await pdf.embedPng(png);pdf.addPage([800,250]).drawImage(image,{x:0,y:0,width:800,height:250});
    await page.locator('input[type=file]').setInputFiles({name:`scan-${language}.pdf`,mimeType:'application/pdf',buffer:Buffer.from(await pdf.save())});
    await page.locator('#ocr-language').selectOption(language);
    const downloadPromise=page.waitForEvent('download',{timeout:180000});
    await page.getByRole('button',{name:'Convert to Word',exact:true}).click();
    const download=await downloadPromise;const path=join(output,`scan-${language}.docx`);await download.saveAs(path);
    const zip=await JSZip.loadAsync(await readFile(path));const xml=await zip.file('word/document.xml').async('string');
    assert.ok(xml.includes(needle),`OCR must recover ${needle}: ${xml}`);
    console.log(JSON.stringify({check:'scan-to-docx',language,text:xml.replace(/<[^>]+>/g,'').trim()}));
  }
  await page.goto(`${origin}/en/pdf-to-word/`);
  const textPdf=await PDFDocument.create();const font=await textPdf.embedFont(StandardFonts.Helvetica);
  textPdf.addPage().drawText('Native text remains editable 67890',{font,size:20,x:40,y:700});
  await page.locator('input[type=file]').setInputFiles({name:'native.pdf',mimeType:'application/pdf',buffer:Buffer.from(await textPdf.save())});
  const nativeDownload=page.waitForEvent('download');await page.getByRole('button',{name:'Convert to Word',exact:true}).click();
  const native=await nativeDownload;await native.saveAs(join(output,'native.docx'));
  const nativeZip=await JSZip.loadAsync(await readFile(join(output,'native.docx')));
  assert.ok((await nativeZip.file('word/document.xml').async('string')).includes('67890'));
  let cancelledDownloads=0;
  const countDownload=()=>cancelledDownloads++;
  page.on('download',countDownload);
  await page.getByRole('checkbox').check();
  await page.getByRole('button',{name:'Convert to Word',exact:true}).click();
  await page.getByRole('button',{name:'Cancel',exact:true}).click();
  await page.getByRole('status').filter({hasText:'Conversion cancelled.'}).waitFor();
  await page.getByRole('button',{name:'Convert to Word',exact:true}).waitFor();
  assert.equal(cancelledDownloads,0);
  page.off('download',countDownload);
  console.log(JSON.stringify({check:'ocr-cancellation',cancelledDownloads}));
  await page.setViewportSize({width:390,height:844});
  for (const route of ['/en/','/en/blog/scanned-pdf-to-word-ocr/','/en/jpg-to-pdf/','/en/pdf-to-word/']) {
    await page.goto(`${origin}${route}`);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile horizontal overflow: '+route);
    assert.equal(await page.locator('h1').count(),1);
  }
  await page.screenshot({path:join(output,'mobile-ocr.png'),fullPage:true});
  const failureContext=await browser.newContext({acceptDownloads:true});
  const failurePage=await failureContext.newPage();
  const expectedFailures=[];
  failurePage.on('dialog',async dialog=>{expectedFailures.push(dialog.message());await dialog.dismiss();});
  failurePage.on('pageerror',error=>errors.push(error.message));
  await failurePage.route(/googlesyndication|doubleclick|google-analytics/,route=>route.abort());
  await failurePage.route(/traineddata/,route=>route.abort());
  await failurePage.goto(`${origin}/en/pdf-to-word/`);
  await failurePage.locator('input[type=file]').setInputFiles({name:'retry.pdf',mimeType:'application/pdf',buffer:Buffer.from(await textPdf.save())});
  await failurePage.getByRole('checkbox').check();
  const failedDialog=failurePage.waitForEvent('dialog',{timeout:120000});
  await failurePage.getByRole('button',{name:'Convert to Word',exact:true}).click();
  await failedDialog;
  await failurePage.getByRole('button',{name:'Convert to Word',exact:true}).waitFor();
  assert.ok(expectedFailures.some(message=>message.includes('OCR could not process')));
  const ocrWorkers=()=>failurePage.workers().filter(worker=>!worker.url().includes('pdf.worker'));
  assert.equal(ocrWorkers().length,0,'Failed initialization must terminate OCR worker');
  await failurePage.unroute(/traineddata/);
  const retryDownload=failurePage.waitForEvent('download',{timeout:180000});
  await failurePage.getByRole('button',{name:'Convert to Word',exact:true}).click();
  await retryDownload;
  await failurePage.getByRole('button',{name:'Convert to Word',exact:true}).waitFor();
  assert.equal(ocrWorkers().length,0,'Successful conversion must terminate OCR worker');
  const startingWorker=failurePage.waitForEvent('worker',{predicate:worker=>!worker.url().includes('pdf.worker')});
  await failurePage.getByRole('button',{name:'Convert to Word',exact:true}).click();
  const activeWorker=await startingWorker;
  const workerClosed=activeWorker.waitForEvent('close');
  await failurePage.getByRole('button',{name:'Cancel',exact:true}).click();
  await workerClosed;
  await failurePage.getByRole('status').filter({hasText:'Conversion cancelled.'}).waitFor();
  assert.equal(ocrWorkers().length,0,'Cancellation during initialization must terminate OCR worker');
  console.log(JSON.stringify({check:'ocr-initialization-failure-and-retry',expectedFailures:expectedFailures.length,remainingOcrWorkers:ocrWorkers().length}));
  await failureContext.close();
  assert.deepEqual(errors,[]);assert.deepEqual(documentPosts,[]);
  console.log(JSON.stringify({check:'native-text-and-browser-errors',errors,documentPosts,performancePosts,output}));
} finally {await browser.close();}
