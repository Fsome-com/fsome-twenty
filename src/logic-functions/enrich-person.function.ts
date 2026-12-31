import { CoreApiClient } from 'twenty-client-sdk/core';
import { defineLogicFunction, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

import { enrichPerson, type Input } from 'src/enrich-record';

const handler = (input: Input) => enrichPerson(new CoreApiClient(), input);

export default defineLogicFunction({
  universalIdentifier: 'd3f520ce-b36b-4ee3-9a68-67fb6b811e70',
  name: 'enrich-person',
  description: 'Fill in the empty fields of one person with FSOME data. Uses one FSOME credit when a match is found.',
  timeoutSeconds: 60,
  handler,
  workflowActionTriggerSettings: {
    label: 'Enrich person with FSOME',
    icon: 'IconSparkles',
    inputSchema: [
      {
        type: 'object',
        properties: {
          recordId: {
            type: 'record',
            objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
            label: 'Person',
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
      properties: { recordId: { type: 'string', description: 'The id of the person to fill in.' } },
      required: ['recordId'],
      additionalProperties: false,
    },
  },
});
