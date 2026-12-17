import type { BlogPostData } from '../data/blogData.ts';

// Reading time is computed from the text a reader actually sees, so the label
// cannot drift from the article length when a post is edited.
// English: about 230 words per minute. Korean: about 500 characters per minute
// (spaces excluded), a common estimate for adult silent reading of Hangul.
const EN_WORDS_PER_MINUTE = 230;
const KO_CHARS_PER_MINUTE = 500;

export const articleText = (post: BlogPostData): string => [
  post.title,
  post.introduction,
  ...post.sections.flatMap((section) => [section.heading, section.content]),
  post.example,
  post.caveat,
  ...post.faqs.flatMap((faq) => [faq.question, faq.answer])
].join(' ');

export const readingMinutes = (post: BlogPostData, isEn: boolean): number => {
  const text = articleText(post);
  const minutes = isEn
    ? text.trim().split(/\s+/).filter(Boolean).length / EN_WORDS_PER_MINUTE
    : text.replace(/\s+/g, '').length / KO_CHARS_PER_MINUTE;
  return Math.max(1, Math.round(minutes));
};

export const readingTimeLabel = (post: BlogPostData, isEn: boolean): string => {
  const minutes = readingMinutes(post, isEn);
  return isEn ? `${minutes} min` : `${minutes}분`;
};
