import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

export default defineField({
  universalIdentifier: '2102aa6b-6c07-4d5e-994a-dffe8e8f268c',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.company.universalIdentifier,
  type: FieldType.TEXT,
  name: 'fsomeEmployees',
  label: 'Employee range',
  description: 'Number of employees, as a range, from FSOME',
  icon: 'IconUsers',
  isNullable: true,
});
