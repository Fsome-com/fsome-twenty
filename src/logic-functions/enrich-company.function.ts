import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { enrichCompany, type Input } from 'src/enrich-record';

const handler = (input: Input) => enrichCompany(new CoreApiClient(), input);

export default defineLogicFunction({
  universalIdentifier: '13c41178-2525-49ad-859b-10687ed11515',
  name: 'enrich-company',
  description: 'Fill in the empty fields of one company with FSOME data. Uses one FSOME credit when a match is found.',
  timeoutSeconds: 60,
  handler,
  workflowActionTriggerSettings: {
    label: 'Enrich company with FSOME',
    icon: 'IconSparkles',
    inputSchema: [
      {
        type: 'object',
        properties: {
          recordId: {
            type: 'record',
            objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
            label: 'Company',
          },
        },
      },
    ],
    outputSchema: [
      {
        type: 'object',
        properties: {
          success: { type: 'boolean', label: 'Success' },
          status: { type: 'string', label: 'Status' },
          updatedFields: { type: 'array', items: { type: 'string' }, label: 'Updated fields' },
          message: { type: 'string', label: 'Message' },
        },
      },
    ],
  },
  toolTriggerSettings: {
    inputSchema: {
      type: 'object',
      properties: { recordId: { type: 'string', description: 'The id of the company to fill in.' } },
      required: ['recordId'],
      additionalProperties: false,
    },
  },
});
