/** What a finished tool hands to the browser, for the completion notice. */
export interface DoneInfo {
  fileName: string;
  bytes: number;
  /** Page count of a PDF result, or number of files inside a ZIP. */
  pages?: number;
  files?: number;
}

const formatSize = (bytes: number): string => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export const describeDone = (info: DoneInfo, isEn: boolean): string => {
  const parts = [formatSize(info.bytes)];
  if (info.pages !== undefined) parts.push(isEn ? `${info.pages} ${info.pages === 1 ? 'page' : 'pages'}` : `${info.pages}쪽`);
  if (info.files !== undefined) parts.push(isEn ? `${info.files} files inside` : `파일 ${info.files}개`);
  return `${info.fileName} (${parts.join(', ')})`;
};
