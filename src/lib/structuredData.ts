export const SITE_ORIGIN = 'https://www.pdfflow.xyz';

interface ToolSchemaInput {
  name: string;
  description: string;
  /** Trailing-slash path of the page, such as /en/compress-pdf/. */
  path: string;
  isEn: boolean;
  faqs: { question: string; answer: string }[];
}

/**
 * schema.org data for a tool page: the tool itself as a free WebApplication,
 * its FAQ as an FAQPage, and a breadcrumb back to the home page. Everything
 * here repeats text that is visible on the page, as search engines require.
 */
export const toolStructuredData = ({ name, description, path, isEn, faqs }: ToolSchemaInput): Record<string, unknown> => {
  const url = `${SITE_ORIGIN}${path}`;
  const home = `${SITE_ORIGIN}${isEn ? '/en/' : '/'}`;
  const publisher = { '@type': 'Organization', name: 'PDFFlow', url: `${SITE_ORIGIN}/` };
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebApplication',
      name,
      url,
      description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript and a current web browser',
      inLanguage: isEn ? 'en' : 'ko',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: isEn ? 'USD' : 'KRW' },
      publisher
    },
    {
      '@type': 'FAQPage',
      url,
      inLanguage: isEn ? 'en' : 'ko',
      mainEntity: faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: { '@type': 'Answer', text: faq.answer }
      }))
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: isEn ? 'Home' : '홈', item: home },
        { '@type': 'ListItem', position: 2, name, item: url }
      ]
    }
  ];
  if (faqs.length === 0) graph.splice(1, 1);
  return { '@context': 'https://schema.org', '@graph': graph };
};
