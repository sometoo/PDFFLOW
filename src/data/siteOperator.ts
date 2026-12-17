/**
 * Public details about who runs PDFFlow.
 *
 * The empty fields are placeholders. Fill them in only after the site owner
 * has decided what to publish; an empty field is simply not shown on the
 * About and Contact pages.
 */
export interface SiteOperator {
  supportEmail: string;
  /** Person or team name shown as the operator. */
  operatorName: { ko: string; en: string };
  /** Registered business name, if the owner chooses to show one. */
  businessName: { ko: string; en: string };
  /** City and country, for example 'Busan, South Korea'. */
  location: { ko: string; en: string };
}

export const siteOperator: SiteOperator = {
  supportEmail: 'sometoo8435@gmail.com',
  operatorName: { ko: '', en: '' },
  businessName: { ko: '', en: '' },
  location: { ko: '', en: '' }
};

export const operatorDetails = (isEn: boolean): { label: string; value: string }[] => {
  const lang = isEn ? 'en' : 'ko';
  return [
    { label: isEn ? 'Operator' : '운영자', value: siteOperator.operatorName[lang] },
    { label: isEn ? 'Business name' : '상호', value: siteOperator.businessName[lang] },
    { label: isEn ? 'Location' : '소재지', value: siteOperator.location[lang] }
  ].filter((item) => item.value.trim() !== '');
};
