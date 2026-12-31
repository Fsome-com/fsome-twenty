export type Row = Record<string, unknown>;

const BASE_URL = 'https://fsome.com/api/v2';
const TIMEOUT_MS = 30_000;

const isRow = (value: unknown): value is Row =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The matching record, or null when nothing matches. Errors never contain the key. */
export async function enrich(table: 'contacts' | 'companies', match: Row): Promise<Row | null> {
  const apiKey = process.env.FSOME_API_KEY?.trim();
  if (!apiKey) throw new Error('Add your FSOME API key in the settings of the FSOME app.');
  const response = await fetch(`${BASE_URL}/${table}/enrich`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'X-FSOME-Client': 'twenty',
    },
    body: JSON.stringify({ ...match, allow_empty: true }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const parsed: unknown = await response.json().catch(() => null);
  const answer = isRow(parsed) ? parsed : {};
  if (!response.ok) {
    throw new Error(`FSOME answered ${response.status}: ${String(answer.detail ?? answer.message ?? 'no details')}`);
  }
  return answer.found === true ? answer : null;
}
