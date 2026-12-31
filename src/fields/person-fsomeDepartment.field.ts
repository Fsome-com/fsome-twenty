import { defineField, FieldType, STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS } from 'twenty-sdk/define';

export default defineField({
  universalIdentifier: '8a1a400a-0ac4-4ed0-9039-b5973f1c8c47',
  objectUniversalIdentifier: STANDARD_OBJECT_UNIVERSAL_IDENTIFIERS.person.universalIdentifier,
  type: FieldType.TEXT,
  name: 'fsomeDepartment',
  label: 'Department',
  description: 'Department from FSOME',
  icon: 'IconBriefcase',
  isNullable: true,
});
