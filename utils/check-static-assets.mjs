// Keeps static/ from growing back to the size it had before the 2026 asset diet (494 MB, now
// about 220 MB). Everything in static/ is deployed with every build, so a file that is too big
// or used by nothing costs every deploy and every clone.
//
// It fails on:
//   - an animated GIF. Use an MP4 video instead (see "Videos" in .github/CONTRIBUTING.md).
//   - an image over 1 MiB. Save it as WebP, and scale it down if it's wider than it's shown.
//   - a video over 25 MiB. Lower the resolution or raise the CRF.
//   - a file whose path, relative to static/, appears in no tracked text file. That catches an
//     image left behind when a page stops using it. Delete it, or if something outside this
//     repository links to it, add it to KEEP with the reason.
//   - an image or video under img/user-manual/ or video/user-manual/ whose folder matches none of
//     the User Manual pages that use it. A page's media go in the folder that matches its path:
//     for docs/user-manual/graphics/lighting/shadows.md, graphics/lighting/ or
//     graphics/lighting/shadows/ (and below). That catches media left behind when a page moves.
//
// Usage:
//   node utils/check-static-assets.mjs
//   node utils/check-static-assets.mjs --root /path/to/another/checkout
//
// Exits 1 when anything is reported. Every line of the report names the file and what to do.

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MiB = 1024 * 1024;
const IMAGE_LIMIT = 1 * MiB;
const VIDEO_LIMIT = 25 * MiB;
const IMAGE_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);
const VIDEO_EXTENSIONS = new Set(['.mp4', '.webm', '.mov']);
const TEXT_EXTENSIONS = new Set([
    '.md', '.mdx', '.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.css', '.html',
    '.txt', '.yml', '.yaml', '.svg'
]);

// Images allowed over IMAGE_LIMIT, relative to static/, with why
const LARGE_IMAGES = {
    'img/user-manual/optimization/texture-compression/basis-vs-no-compression-brick.webp':
        'lossless on purpose: readers zoom in to compare compression artefacts',
    'img/user-manual/optimization/texture-compression/basis-vs-no-compression-cube.webp':
        'lossless on purpose: readers zoom in to compare compression artefacts',
    'assets/materials/concrete/normal.webp': 'normal map, near-lossless so lighting stays smooth',
    'assets/materials/granite/normal.webp': 'normal map, near-lossless so lighting stays smooth',
    'assets/museum-rgbp.webp': '4096 x 2048 RGBP environment map, sharp enough for a full-screen skybox',
    'assets/wide-street-rgbp.webp': '4096 x 2048 RGBP environment map, sharp enough for a full-screen skybox'
};

// Files no tracked text file names by path, relative to static/, with why they stay
const KEEP = {
    'robots.txt': 'fetched by crawlers at the site root; lists the en and ja sitemaps',
    'user-manual/context7.json': 'claims the site on context7.com',
    'assets/audio-credits.txt': 'provenance of the generated audio in assets/',
    'assets/fonts/arial.png': 'atlas loaded beside arial.json',
    'assets/fonts/source-sans.png': 'atlas loaded beside source-sans.json'
};

// Folders, relative to static/, whose media may sit apart from the pages that use them, with why
const FOLDER_EXCEPTIONS = {
    'img/user-manual/2D/texture-packer/': 'pull request #1428 adds an image here. Once it lands or closes, ' +
        'move the folder to 2D/texture-packing/ and remove this entry'
};

const args = process.argv.slice(2);
const rootFlag = args.indexOf('--root');
const root = rootFlag === -1
    ? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
    : path.resolve(args[rootFlag + 1]);

const tracked = execFileSync('git', ['ls-files', '-z'], { cwd: root, encoding: 'utf8' })
    .split('\0')
    .filter(Boolean);

const corpus = tracked
    .filter(file => TEXT_EXTENSIONS.has(path.extname(file).toLowerCase()) && !file.endsWith('package-lock.json'))
    .map(file => fs.readFileSync(path.join(root, file), 'utf8'))
    .join('\n');

// User Manual media path (relative to static/) -> ids of the User Manual pages, in either locale,
// that name it, such as graphics/lighting/shadows or graphics/lighting/index
const PAGE_PREFIX = /^(docs|i18n\/ja\/docusaurus-plugin-content-docs\/current)\/user-manual\//;
const MEDIA_LINK = /(?:img|video)\/user-manual\/[^\s"'`)\]?#>]+/g;
const mediaPages = new Map();
for (const file of tracked.filter(f => PAGE_PREFIX.test(f) && /\.mdx?$/.test(f))) {
    const page = file.replace(PAGE_PREFIX, '').replace(/\.mdx?$/, '');
    for (const [link] of fs.readFileSync(path.join(root, file), 'utf8').matchAll(MEDIA_LINK)) {
        let rel = link;
        try {
            rel = decodeURI(link);
        } catch {
            // keep the link as written
        }
        if (!mediaPages.has(rel)) {
            mediaPages.set(rel, new Set());
        }
        mediaPages.get(rel).add(page);
    }
}

// The folders, below user-manual/, that a page's media may use: its own folder (and below), or
// the folder its Markdown file is in
const pageFolders = (page) => {
    const dir = path.posix.dirname(page);
    return { dir, own: path.posix.basename(page) === 'index' ? dir : page };
};
const inPageFolder = (rel, pages) => {
    const folder = path.posix.dirname(rel.replace(/^(img|video)\/user-manual\//, ''));
    return [...pages].some((page) => {
        const { dir, own } = pageFolders(page);
        return folder === dir || folder === own || folder.startsWith(`${own}/`);
    });
};

const problems = [];
const mib = bytes => `${(bytes / MiB).toFixed(1)} MiB`;

for (const file of tracked.filter(f => f.startsWith('static/'))) {
    const rel = file.slice('static/'.length);
    const ext = path.extname(rel).toLowerCase();
    const size = fs.statSync(path.join(root, file)).size;

    if (ext === '.gif') {
        problems.push(`${file}: GIF. Convert it to an MP4 video (see "Videos" in .github/CONTRIBUTING.md)`);
    } else if (IMAGE_EXTENSIONS.has(ext) && size > IMAGE_LIMIT && !LARGE_IMAGES[rel]) {
        problems.push(`${file}: ${mib(size)} image, over ${mib(IMAGE_LIMIT)}. Save it as WebP at the size it's shown`);
    } else if (VIDEO_EXTENSIONS.has(ext) && size > VIDEO_LIMIT) {
        problems.push(`${file}: ${mib(size)} video, over ${mib(VIDEO_LIMIT)}. Lower its resolution or raise the CRF`);
    }

    if (!KEEP[rel] && !corpus.includes(rel) && !corpus.includes(encodeURI(rel))) {
        problems.push(`${file}: used by nothing. Delete it, or add it to KEEP in utils/check-static-assets.mjs with the reason`);
    }

    const pages = mediaPages.get(rel);
    const excepted = Object.keys(FOLDER_EXCEPTIONS).some(folder => rel.startsWith(folder));
    if (pages && !excepted && !inPageFolder(rel, pages)) {
        const [first] = [...pages].sort();
        const kind = rel.split('/')[0];
        problems.push(`${file}: in no folder of the pages that use it (${[...pages].sort().join(', ')}). ` +
            `Move it to static/${kind}/user-manual/${pageFolders(first).own}/ and update the links in both locales`);
    }
}

for (const rel of [...Object.keys(LARGE_IMAGES), ...Object.keys(KEEP)]) {
    if (!tracked.includes(`static/${rel}`)) {
        problems.push(`static/${rel}: listed in utils/check-static-assets.mjs but missing. Remove it from the list`);
    }
}
for (const folder of Object.keys(FOLDER_EXCEPTIONS)) {
    if (!tracked.some(file => file.startsWith(`static/${folder}`))) {
        problems.push(`static/${folder}: listed in FOLDER_EXCEPTIONS but empty. Remove it from the list`);
    }
}

if (problems.length) {
    console.error(problems.join('\n'));
    console.error(`\n${problems.length} problem${problems.length === 1 ? '' : 's'} in static/`);
    process.exit(1);
}
console.log(`static/: ${tracked.filter(f => f.startsWith('static/')).length} files, all used, within size limits and beside their pages`);
