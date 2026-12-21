#!/usr/bin/env node

// Scaffolds a new Work case study: prompts for the front matter, then writes
// src/case-studies/<slug>.md ready to write in.
//
// Usage: npm run new-case-study

const fs = require('fs');
const path = require('path');
const readline = require('readline/promises');
const { stdin, stdout } = require('process');

const ROOT = path.join(__dirname, '..');
const CASE_STUDIES_DIR = path.join(ROOT, 'src/case-studies');
const IMAGES_DIR = path.join(ROOT, 'src/assets/images/work');
const IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

// Must match the categories listed in src/work/index.njk. A case study with
// any other category builds, but doesn't appear on the Work page.
const CATEGORIES = ['Creative Side Projects', 'Federal'];

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function yamlString(value) {
  return `"${String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
}

// Next free `order` value (lower numbers sort first on the Work page).
function nextOrder() {
  const orders = fs
    .readdirSync(CASE_STUDIES_DIR)
    .filter((file) => file.endsWith('.md'))
    .map((file) => fs.readFileSync(path.join(CASE_STUDIES_DIR, file), 'utf8').match(/^order:\s*([\d.]+)\s*$/m))
    .filter(Boolean)
    .map((match) => parseFloat(match[1]));
  return orders.length ? Math.floor(Math.max(...orders)) + 1 : 0;
}

async function main() {
  const rl = readline.createInterface({ input: stdin, output: stdout });
  const ask = async (question, fallback) => {
    const suffix = fallback !== undefined && fallback !== '' ? ` (${fallback})` : '';
    const answer = (await rl.question(`${question}${suffix}: `)).trim();
    return answer || (fallback !== undefined ? String(fallback) : '');
  };
  const fail = (message) => {
    console.error(`\n${message}`);
    rl.close();
    process.exit(1);
  };

  console.log('New case study\n');

  const title = await ask('Title');
  if (!title) fail('A title is required.');

  console.log('\nCategory (as grouped on the Work page):');
  CATEGORIES.forEach((c, i) => console.log(`  ${i + 1}. ${c}`));
  const categoryIndex = parseInt(await ask('Pick a number', 1), 10);
  if (!(categoryIndex >= 1 && categoryIndex <= CATEGORIES.length)) fail('Pick one of the listed category numbers.');
  const category = CATEGORIES[categoryIndex - 1];

  const summary = await ask('\nSummary (one line, shown under the title and on the Work card)');
  const role = await ask('Role (e.g. Lead Designer)');
  const company = await ask('Company or client');
  const year = await ask('Year', new Date().getFullYear());
  const order = await ask('Order on the Work page (lower comes first)', nextOrder());
  const tags = (await ask('Disciplines / tags (comma-separated)'))
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
  const slug = slugify(await ask('URL slug', slugify(title)));
  if (!slug) fail('Could not derive a URL slug — use one with letters or numbers.');

  const casePath = path.join(CASE_STUDIES_DIR, `${slug}.md`);
  if (fs.existsSync(casePath)) fail(`src/case-studies/${slug}.md already exists — pick a different slug.`);

  // Image: used for both the Work card thumbnail and the hero image.
  const foundImage = IMAGE_EXTENSIONS.map((ext) => `${slug}${ext}`).find((file) =>
    fs.existsSync(path.join(IMAGES_DIR, file))
  );
  const image = foundImage
    ? await ask('\nImage found — use it?', `/assets/images/work/${foundImage}`)
    : await ask('\nImage path (leave blank to skip, e.g. /assets/images/work/<slug>.png)');
  const imageAlt = image ? await ask('Image alt text (describe what the image shows)') : '';
  // Work page cards crop thumbnails to 4:3. Wide device mockups lose their
  // edges, so they can opt in to showing the whole image instead.
  const fitThumbnail = image
    ? (await ask('Show the whole image on the Work card instead of cropping to 4:3? (for wide mockups) y/n', 'n'))
        .toLowerCase()
        .startsWith('y')
    : false;

  console.log('\nLinks (all optional, press Enter to skip):');
  const projectUrl = await ask('Live project URL (main button)');
  const repoUrl = await ask('Source code / repo URL (secondary link)');
  const resourceUrl = await ask('Design Bytes Resource URL (makes Design Bytes the main button)');
  let canonical = '';
  if (resourceUrl) {
    const useCanonical = (await ask('Treat the Resource as the original (canonical)? y/n', 'y')).toLowerCase();
    if (useCanonical.startsWith('y')) canonical = resourceUrl;
  }

  rl.close();

  const lines = ['---'];
  lines.push(`title: ${yamlString(title)}`);
  if (summary) lines.push(`summary: ${yamlString(summary)}`);
  lines.push(`category: ${category}`);
  if (role) lines.push(`role: ${yamlString(role)}`);
  if (company) lines.push(`company: ${yamlString(company)}`);
  lines.push(`year: ${year}`);
  lines.push(`order: ${order}`);
  if (image) {
    lines.push(`thumbnail: ${image}`);
    if (fitThumbnail) lines.push('thumbnail_fit: contain');
    lines.push(`hero_image: ${image}`);
    lines.push(`hero_image_alt: ${yamlString(imageAlt || title)}`);
  }
  if (projectUrl) lines.push(`project_url: ${projectUrl}`);
  if (repoUrl) lines.push(`repo_url: ${repoUrl}`);
  if (resourceUrl) lines.push(`resource_url: ${resourceUrl}`);
  if (canonical) lines.push(`canonical: ${canonical}`);
  if (tags.length) {
    lines.push('tags:');
    tags.forEach((tag) => lines.push(`  - ${tag}`));
  }
  lines.push('---');
  lines.push('');
  lines.push('## The problem');
  lines.push('');
  lines.push('Write here.');
  lines.push('');
  lines.push('## Approach');
  lines.push('');
  lines.push('Write here.');
  lines.push('');
  lines.push('## Outcome');
  lines.push('');
  lines.push('Write here.');
  lines.push('');

  fs.writeFileSync(casePath, lines.join('\n'));

  console.log(`\nCreated src/case-studies/${slug}.md.`);
  if (image && !fs.existsSync(path.join(ROOT, 'src', image))) {
    console.log(`Note: ${image} doesn't exist yet — add the image before publishing.`);
  }
  console.log(`Preview at /work/${slug}/ once the dev server picks it up.`);
}

main();
