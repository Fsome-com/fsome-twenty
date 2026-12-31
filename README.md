# FSOME for Twenty

Fill in people and companies in Twenty with business contact and company data from [FSOME](https://fsome.com).

## What it does

| Action | Finds a match by | Fills in |
|---|---|---|
| Enrich person with FSOME | email, LinkedIn page, or full name and the company's website | work email, phone, job title, LinkedIn page, level, department |
| Enrich company with FSOME | website or LinkedIn page | name, website, LinkedIn page, address, employee range, revenue range |

- Only empty fields are filled in. What you wrote stays as it is.
- Use the actions as workflow steps, or let Twenty's AI call them.
- Each match uses one FSOME credit. No match, no credit.
- The app can read and update people and companies. It cannot delete anything or see other records.

## Set up

1. Create a key with the `enrich` scope in your account at https://fsome.com. There is a 7-day free trial with 1,000 contacts.
2. In Twenty, open **Settings → Applications → FSOME** and paste it as **FSOME API key**. It is stored as a secret.
3. Add **Enrich person with FSOME** to a workflow, for example one that starts when a person is created.

## Data

The app sends FSOME only the email, LinkedIn page, name and website it matches on. Privacy policy: https://fsome.com/privacy.

## Help

support@fsome.com
