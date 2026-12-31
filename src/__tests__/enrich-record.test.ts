import type { CoreApiClient } from 'twenty-client-sdk/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { enrichCompany, enrichPerson } from 'src/enrich-record';

const fetchMock = vi.fn();
const answer = (body: unknown, status = 200) =>
  fetchMock.mockResolvedValue(new Response(JSON.stringify(body), { status }));
const sent = () => JSON.parse(String((fetchMock.mock.calls[0]![1] as RequestInit).body));

function twenty(kind: 'people' | 'companies', node?: object) {
  const mutation = vi.fn().mockResolvedValue({});
  const query = vi.fn().mockResolvedValue({ [kind]: { edges: node ? [{ node }] : [] } });
  return { client: { query, mutation } as unknown as CoreApiClient, mutation };
}

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
  vi.stubEnv('FSOME_API_KEY', 'test-key');
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const jane = {
  found: true,
  name: 'Jane Doe',
  job_title: 'VP of Sales',
  level: 'VP',
  department: 'Sales',
  email: 'jane.doe@example.com',
  personal_email: 'jane.doe@example.net',
  mobile: '+1 512 555 0142',
  work_mobile: null,
  linkedin_url: 'linkedin.com/in/jane-doe-example',
};

describe('people', () => {
  it('fills only empty fields and never stores the personal email', async () => {
    answer(jane);
    const { client, mutation } = twenty('people', {
      id: 'p1',
      name: { firstName: 'Jane', lastName: 'Doe' },
      jobTitle: 'Head of Sales',
      company: { domainName: { primaryLinkUrl: 'https://www.example.com/about' } },
    });
    const result = await enrichPerson(client, { recordId: 'p1' });
    expect(sent()).toEqual({ name: 'Jane Doe', domain: 'example.com', allow_empty: true });
    expect(mutation).toHaveBeenCalledWith({
      updatePerson: {
        __args: {
          id: 'p1',
          data: {
            emails: { primaryEmail: 'jane.doe@example.com' },
            phones: { primaryPhoneNumber: '+1 512 555 0142' },
            linkedinLink: { primaryLinkUrl: 'https://linkedin.com/in/jane-doe-example' },
            fsomeLevel: 'VP',
            fsomeDepartment: 'Sales',
          },
        },
        id: true,
      },
    });
    expect(result).toMatchObject({ success: true, status: 'UPDATED' });
    expect(JSON.stringify(mutation.mock.calls)).not.toContain('example.net');
  });

  it('asks FSOME nothing when there is no way to match', async () => {
    const { client, mutation } = twenty('people', { id: 'p1', name: { firstName: 'Jane', lastName: '' } });
    expect((await enrichPerson(client, { recordId: 'p1' })).status).toBe('NO_MATCH_KEY');
    expect(fetchMock).not.toHaveBeenCalled();
    expect(mutation).not.toHaveBeenCalled();
  });

  it('leaves the record alone when nothing matches', async () => {
    answer({ found: false });
    const { client, mutation } = twenty('people', { id: 'p1', emails: { primaryEmail: 'nobody@example.com' } });
    expect((await enrichPerson(client, { recordId: 'p1' })).status).toBe('NOT_FOUND');
    expect(mutation).not.toHaveBeenCalled();
  });
});

describe('companies', () => {
  it('fills the address, links and ranges', async () => {
    answer({
      found: true,
      name: 'Example Robotics Inc.',
      website: 'https://www.example.com',
      headquarters: 'Austin, Texas, United States',
      country: 'United States',
      employees: '51-100',
      revenue_range: '$10M-$50M',
      linkedin_url: 'linkedin.com/company/example-robotics',
      logo_url: 'x',
    });
    const { client, mutation } = twenty('companies', {
      id: 'c1',
      name: 'Example',
      domainName: { primaryLinkUrl: 'example.com' },
      address: { addressCity: '', addressCountry: '' },
    });
    await enrichCompany(client, { recordId: 'c1' });
    expect(sent()).toEqual({ domain: 'example.com', allow_empty: true });
    expect(mutation.mock.calls[0]![0].updateCompany.__args.data).toEqual({
      linkedinLink: { primaryLinkUrl: 'https://linkedin.com/company/example-robotics' },
      address: { addressCity: 'Austin', addressState: 'Texas', addressCountry: 'United States' },
      fsomeEmployees: '51-100',
      fsomeRevenueRange: '$10M-$50M',
    });
  });
});

describe('failures', () => {
  const company = { id: 'c1', domainName: { primaryLinkUrl: 'example.com' } };

  it('explains a missing key', async () => {
    vi.stubEnv('FSOME_API_KEY', '');
    await expect(enrichCompany(twenty('companies', company).client, { recordId: 'c1' })).rejects.toThrow('Add your FSOME API key');
  });

  it('explains a refused request without the key', async () => {
    answer({ detail: 'Unknown key' }, 401);
    const error = await enrichCompany(twenty('companies', company).client, { recordId: 'c1' }).catch((e: Error) => e.message);
    expect(error).toBe('FSOME answered 401: Unknown key');
  });

  it('needs a record that exists', async () => {
    await expect(enrichCompany(twenty('companies').client, { recordId: 'c1' })).rejects.toThrow('does not exist');
    await expect(enrichCompany(twenty('companies').client, {})).rejects.toThrow('Choose a record');
  });
});
