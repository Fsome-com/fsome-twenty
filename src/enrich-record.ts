import type { CoreApiClient } from 'twenty-client-sdk/core';

import { enrich, type Row } from 'src/fsome';
import { companyMatch, companyUpdate, personMatch, personUpdate, type CompanyNode, type PersonNode } from 'src/mapping';

export type Input = { recordId?: string };
export type Result = {
  success: boolean;
  status: 'UPDATED' | 'NOTHING_TO_ADD' | 'NOT_FOUND' | 'NO_MATCH_KEY';
  updatedFields: string[];
  message: string;
};

const done = (status: Result['status'], message: string, updatedFields: string[] = []): Result => ({
  success: status !== 'NO_MATCH_KEY',
  status,
  updatedFields,
  message,
});

async function run<Node extends { id: string }>(options: {
  read: () => Promise<Node | undefined>;
  match: (node: Node) => Row | null;
  table: 'contacts' | 'companies';
  update: (node: Node, found: Row) => Row;
  write: (data: Row) => Promise<unknown>;
  needs: string;
}): Promise<Result> {
  const node = await options.read();
  if (!node) throw new Error('This record does not exist or cannot be read.');
  const match = options.match(node);
  if (!match) return done('NO_MATCH_KEY', options.needs);
  const found = await enrich(options.table, match);
  if (!found) return done('NOT_FOUND', 'FSOME has no match. No credit was used.');
  const data = options.update(node, found);
  const fields = Object.keys(data);
  if (fields.length === 0) return done('NOTHING_TO_ADD', 'Everything FSOME knows is already filled in.');
  await options.write(data);
  return done('UPDATED', `Filled in ${fields.length} empty fields.`, fields);
}

const recordId = (input: Input): string => {
  const id = input.recordId?.trim();
  if (!id) throw new Error('Choose a record.');
  return id;
};

export async function enrichPerson(client: CoreApiClient, input: Input): Promise<Result> {
  const id = recordId(input);
  return run<PersonNode>({
    read: async () => {
      const answer = (await client.query({
        people: {
          __args: { filter: { id: { eq: id } }, first: 1 },
          edges: {
            node: {
              id: true,
              name: { firstName: true, lastName: true },
              emails: { primaryEmail: true },
              phones: { primaryPhoneNumber: true },
              jobTitle: true,
              linkedinLink: { primaryLinkUrl: true },
              company: { domainName: { primaryLinkUrl: true } },
              fsomeLevel: true,
              fsomeDepartment: true,
            },
          },
        },
      })) as { people?: { edges?: { node: PersonNode }[] } };
      return answer.people?.edges?.[0]?.node;
    },
    match: personMatch,
    table: 'contacts',
    update: personUpdate,
    write: (data) => client.mutation({ updatePerson: { __args: { id, data }, id: true } }),
    needs: 'Add an email, a LinkedIn page, or a full name and a company with a website, then try again.',
  });
}

export async function enrichCompany(client: CoreApiClient, input: Input): Promise<Result> {
  const id = recordId(input);
  return run<CompanyNode>({
    read: async () => {
      const answer = (await client.query({
        companies: {
          __args: { filter: { id: { eq: id } }, first: 1 },
          edges: {
            node: {
              id: true,
              name: true,
              domainName: { primaryLinkUrl: true },
              linkedinLink: { primaryLinkUrl: true },
              address: { addressCity: true, addressState: true, addressCountry: true },
              fsomeEmployees: true,
              fsomeRevenueRange: true,
            },
          },
        },
      })) as { companies?: { edges?: { node: CompanyNode }[] } };
      return answer.companies?.edges?.[0]?.node;
    },
    match: companyMatch,
    table: 'companies',
    update: companyUpdate,
    write: (data) => client.mutation({ updateCompany: { __args: { id, data }, id: true } }),
    needs: 'Add a website or a LinkedIn page, then try again.',
  });
}
