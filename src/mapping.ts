import type { Row } from 'src/fsome';

export type PersonNode = {
  id: string;
  name?: { firstName?: string | null; lastName?: string | null } | null;
  emails?: { primaryEmail?: string | null } | null;
  phones?: { primaryPhoneNumber?: string | null } | null;
  jobTitle?: string | null;
  linkedinLink?: { primaryLinkUrl?: string | null } | null;
  company?: { domainName?: { primaryLinkUrl?: string | null } | null } | null;
  fsomeLevel?: string | null;
  fsomeDepartment?: string | null;
};

export type CompanyNode = {
  id: string;
  name?: string | null;
  domainName?: { primaryLinkUrl?: string | null } | null;
  linkedinLink?: { primaryLinkUrl?: string | null } | null;
  address?: { addressCity?: string | null; addressState?: string | null; addressCountry?: string | null } | null;
  fsomeEmployees?: string | null;
  fsomeRevenueRange?: string | null;
};

export const text = (value: unknown): string | undefined =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined;

const link = (value: unknown) => {
  const url = text(value);
  return url && { primaryLinkUrl: /^https?:\/\//i.test(url) ? url : `https://${url}` };
};

const host = (value: unknown): string | undefined =>
  text(value)?.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0] || undefined;

/** Only the entries that have a value and are still empty in Twenty. */
const fill = (entries: [name: string, current: unknown, value: unknown][]): Row =>
  Object.fromEntries(entries.filter(([, current, value]) => !text(current) && value).map(([name, , value]) => [name, value]));

export function personMatch(person: PersonNode): Row | null {
  const email = text(person.emails?.primaryEmail);
  if (email) return { email };
  const linkedin_url = text(person.linkedinLink?.primaryLinkUrl);
  if (linkedin_url) return { linkedin_url };
  const first = text(person.name?.firstName);
  const last = text(person.name?.lastName);
  const domain = host(person.company?.domainName?.primaryLinkUrl);
  return first && last && domain ? { name: `${first} ${last}`, domain } : null;
}

export function companyMatch(company: CompanyNode): Row | null {
  const domain = host(company.domainName?.primaryLinkUrl);
  if (domain) return { domain };
  const linkedin_url = text(company.linkedinLink?.primaryLinkUrl);
  return linkedin_url ? { linkedin_url } : null;
}

export function personUpdate(person: PersonNode, found: Row): Row {
  const email = text(found.email);
  const phone = text(found.work_mobile) ?? text(found.mobile) ?? text(found.work_phone);
  return fill([
    ['emails', person.emails?.primaryEmail, email && { primaryEmail: email }],
    ['phones', person.phones?.primaryPhoneNumber, phone && { primaryPhoneNumber: phone }],
    ['jobTitle', person.jobTitle, text(found.job_title)],
    ['linkedinLink', person.linkedinLink?.primaryLinkUrl, link(found.linkedin_url)],
    ['fsomeLevel', person.fsomeLevel, text(found.level)],
    ['fsomeDepartment', person.fsomeDepartment, text(found.department)],
  ]);
}

export function companyUpdate(company: CompanyNode, found: Row): Row {
  const country = text(found.country);
  // "Austin, Texas, United States": the city is only sure when a state and a country follow.
  const parts = (text(found.headquarters) ?? '').split(',').map((part) => part.trim());
  const place = parts.length === 3 ? { addressCity: parts[0], addressState: parts[1] } : {};
  const { addressCity, addressState, addressCountry } = company.address ?? {};
  return fill([
    ['name', company.name, text(found.name)],
    ['domainName', company.domainName?.primaryLinkUrl, link(found.website)],
    ['linkedinLink', company.linkedinLink?.primaryLinkUrl, link(found.linkedin_url)],
    [
      'address',
      text(addressCity) ?? text(addressState) ?? text(addressCountry),
      country && { ...place, addressCountry: country },
    ],
    ['fsomeEmployees', company.fsomeEmployees, text(found.employees)],
    ['fsomeRevenueRange', company.fsomeRevenueRange, text(found.revenue_range)],
  ]);
}
