import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

export default defineField({
  universalIdentifier: 'db834c96-d354-4c3f-bf47-6c3c63e50a81',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.TEXT,
  name: 'fsomeLevel',
  label: 'Level',
  description: 'Seniority level from FSOME',
  icon: 'IconStairsUp',
  isNullable: true,
});
