import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const indexUrl = new URL('https://rbxinvest.com/.well-known/agent-skills/index.json');
const skills = new Map([
  ['rbxinvest-market-data', 'roblox-limiteds-market-data'],
  ['rbxinvest-markdown-pages', 'roblox-limiteds-markdown-pages'],
]);

async function get(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
}

const index = await (await get(indexUrl)).json();
const guides = await Promise.all(Array.from(skills, async ([sourceName, name]) => {
  const entry = index.skills.find(skill => skill.name === sourceName);
  const url = new URL(`${sourceName}/SKILL.md`, indexUrl);
  if (entry?.type !== 'skill-md' || entry.url !== url.href) {
    throw new Error(`No matching public skill entry for ${sourceName}`);
  }

  const bytes = Buffer.from(await (await get(url)).arrayBuffer());
  const digest = `sha256:${createHash('sha256').update(bytes).digest('hex')}`;
  if (digest !== entry.digest) throw new Error(`Digest mismatch for ${sourceName}`);

  const source = bytes.toString('utf8').replaceAll('\r\n', '\n');
  const frontMatter = source.match(/^---\n([\s\S]*?)\n---\n/);
  if (!frontMatter || !frontMatter[1].split('\n').includes(`name: ${sourceName}`)) {
    throw new Error(`Missing published skill name in ${url}`);
  }
  const header = frontMatter[0].replace(`\nname: ${sourceName}\n`, `\nname: ${name}\n`);
  let body = source.slice(frontMatter[0].length);
  for (const [original, published] of skills) {
    body = body.replaceAll('`' + original + '`', '`' + published + '`');
  }
  return { name, markdown: header + body };
}));

for (const { name, markdown } of guides) {
  const directory = new URL(`../skills/${name}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('SKILL.md', directory), markdown);
  console.log(`Updated ${name}`);
}
