import { createHash } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';

const indexUrl = new URL('https://rbxinvest.com/.well-known/agent-skills/index.json');
const skills = [
  {
    sourceName: 'rbxinvest-market-data',
    name: 'roblox-limiteds-market-data',
    title: 'Roblox Limiteds Market Data from RBX Invest',
  },
  {
    sourceName: 'rbxinvest-markdown-pages',
    name: 'roblox-limiteds-markdown-pages',
    title: 'Roblox Limiteds Markdown Pages from RBX Invest',
  },
];

async function get(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
}

const index = await (await get(indexUrl)).json();
const guides = await Promise.all(skills.map(async ({ sourceName, name, title }) => {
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
  const sourceBody = source.slice(frontMatter[0].length);
  const heading = /^# [^\n]+$/m;
  if (!heading.test(sourceBody)) throw new Error(`Missing guide heading in ${url}`);
  let body = sourceBody.replace(heading, `# ${title}`);
  for (const other of skills) {
    body = body.replaceAll('`' + other.sourceName + '`', '`' + other.name + '`');
  }
  return { name, markdown: header + body };
}));

for (const { name, markdown } of guides) {
  const directory = new URL(`../skills/${name}/`, import.meta.url);
  await mkdir(directory, { recursive: true });
  await writeFile(new URL('SKILL.md', directory), markdown);
  console.log(`Updated ${name}`);
}
