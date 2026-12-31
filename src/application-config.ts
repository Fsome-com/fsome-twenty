import { defineApplication } from 'twenty-sdk/define';

export default defineApplication({
  universalIdentifier: '1d990cef-3cc2-4bd7-90d0-33e4f4eab28b',
  displayName: 'FSOME',
  description: 'Fill in people and companies with business contact and company data from FSOME.',
  logo: 'public/logo.png',
  category: 'Enrichment',
  author: 'FSOME Team',
  websiteUrl: 'https://fsome.com',
  termsUrl: 'https://fsome.com/terms',
  applicationVariables: {
    FSOME_API_KEY: {
      universalIdentifier: '08747506-2054-4578-bdb4-ca2b663543ca',
      label: 'FSOME API key',
      description: 'A key with the enrich scope, created in your account at https://fsome.com',
      isSecret: true,
      isRequired: true,
    },
  },
});
