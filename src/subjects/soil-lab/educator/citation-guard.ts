/** Citation guard: every Soil claim carries claim-specific
 * primary-source citations with a section/page locator. The
 * boilerplate failure this prevents is one identical source pair
 * pasted onto every record in a topic. Pure, no I/O. */
export interface ClaimCitation {
  agency?: unknown;
  title?: unknown;
  url?: unknown;
  locator?: unknown;
  supports?: unknown;
}
export interface CitedRecord {
  id: string;
  topicId: string;
  sources?: unknown;
}

const LOCATOR = /(p\.|pp\.|section|§|table|figure|chapter|part|heading|code|slide|definition|purpose|principles|specification|workflow|legend|entries|list|glossary|ratings|description|catalog|\d{3}-\d|CPS)/i;
const PRIMARY_HOST = /^https:\/\/([a-z]+\.)*(nrcs\.usda\.gov|efotg\.sc\.egov\.usda\.gov|websoilsurvey\.nrcs\.usda\.gov|directives\.nrcs\.usda\.gov)\//;

export function citationProblems(records: readonly CitedRecord[]): string[] {
  const problems: string[] = [];
  const pairsByTopic = new Map<string, Map<string, number>>();
  for (const record of records) {
    const sources = record.sources;
    if (!Array.isArray(sources) || sources.length < 2) {
      problems.push(`${record.id}: needs at least two claim citations`);
      continue;
    }
    const pair: string[] = [];
    for (const raw of sources as ClaimCitation[]) {
      if (typeof raw.url !== "string" || !PRIMARY_HOST.test(raw.url))
        problems.push(`${record.id}: citation URL is not a primary USDA NRCS source: ${String(raw.url)}`);
      if (typeof raw.locator !== "string" || !LOCATOR.test(raw.locator))
        problems.push(`${record.id}: citation missing section/page locator`);
      if (typeof raw.supports !== "string" || raw.supports.length < 20)
        problems.push(`${record.id}: citation missing what it supports`);
      pair.push(`${String(raw.url)}|${String(raw.locator)}`);
    }
    const byPair = pairsByTopic.get(record.topicId) ?? new Map<string, number>();
    const key = pair.sort().join(" + ");
    byPair.set(key, (byPair.get(key) ?? 0) + 1);
    pairsByTopic.set(record.topicId, byPair);
  }
  for (const [topicId, byPair] of pairsByTopic) {
    const total = [...byPair.values()].reduce((a, b) => a + b, 0);
    if (total > 1 && byPair.size === 1)
      problems.push(`${topicId}: identical citation pair on all ${total} records (boilerplate)`);
    for (const [pair, count] of byPair)
      if (count > 4)
        problems.push(`${topicId}: citation pair reused ${count} times: ${pair}`);
  }
  return problems;
}
