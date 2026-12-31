import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

export default defineField({
  universalIdentifier: '839d0476-ff7d-4805-8c7f-0cf71af918b5',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'fsomeRevenueRange',
  label: 'Revenue range',
  description: 'Annual revenue, as a range, from FSOME',
  icon: 'IconCoins',
  isNullable: true,
});
