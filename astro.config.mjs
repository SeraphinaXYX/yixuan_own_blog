// @ts-check

import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';

// The GitHub Pages mirror is served from a subdirectory, so it needs its own
// `site`/`base`. The Actions workflow sets GITHUB_PAGES=true; every other build
// (Vercel, local dev) is unaffected and keeps serving from the domain root.
const isGitHubPages = process.env.GITHUB_PAGES === 'true';
const BASE = isGitHubPages ? '/yixuan_own_blog' : '';

/**
 * Wrap every highlighted code block in an editor-style "card": a title bar
 * with traffic-light dots, the language label, and a Copy button. This runs
 * after Astro's Shiki highlighter, so the `<pre>` already carries the
 * `astro-code` class and a `data-language` attribute. The Copy button is
 * wired up by a small inline script in BlogPost.astro; line numbers come
 * from CSS counters on the `.line` spans Shiki emits.
 */
function rehypeCodeCard() {
	const el = (tagName, properties, children = []) => ({
		type: 'element',
		tagName,
		properties,
		children,
	});
	const text = (value) => ({ type: 'text', value });

	const isHighlightedPre = (node) =>
		node.type === 'element' &&
		node.tagName === 'pre' &&
		typeof (node.properties && node.properties.class) === 'string' &&
		node.properties.class.split(/\s+/).includes('astro-code');

	return (tree) => {
		const walk = (node) => {
			if (!node.children) return;
			node.children = node.children.map((child) => {
				walk(child);
				if (!isHighlightedPre(child)) return child;

				const lang = child.properties.dataLanguage || 'code';
				const header = el('figcaption', { className: ['code-card-top'] }, [
					el('span', { className: ['code-dots'], ariaHidden: 'true' }, [
						el('span', { className: ['dot', 'dot-r'] }),
						el('span', { className: ['dot', 'dot-y'] }),
						el('span', { className: ['dot', 'dot-g'] }),
					]),
					el('span', { className: ['code-lang'] }, [text(lang)]),
					el(
						'button',
						{ type: 'button', className: ['code-copy'], dataCopy: true, ariaLabel: 'Copy code' },
						[text('Copy')],
					),
				]);
				return el('figure', { className: ['code-card'] }, [header, child]);
			});
		};
		walk(tree);
	};
}

/**
 * Rewrite root-relative links written inside post markdown (e.g. `](/about/)`)
 * so they resolve under the configured base. No-op when BASE is '' — the
 * Vercel output is byte-for-byte unchanged.
 */
function rehypeBaseLinks() {
	const attrFor = { a: 'href', img: 'src' };
	return (tree) => {
		const walk = (node) => {
			const attr = attrFor[node.tagName];
			if (attr && node.properties) {
				const value = node.properties[attr];
				if (
					typeof value === 'string' &&
					value.startsWith('/') &&
					!value.startsWith('//') &&
					!value.startsWith(`${BASE}/`)
				) {
					node.properties[attr] = `${BASE}${value}`;
				}
			}
			for (const child of node.children || []) walk(child);
		};
		walk(tree);
	};
}

// https://astro.build/config
export default defineConfig({
	site: isGitHubPages
		? 'https://seraphinaxyx.github.io/yixuan_own_blog/'
		: 'https://yixuan-own-blog.vercel.app/',
	base: isGitHubPages ? '/yixuan_own_blog/' : '/',
	integrations: [mdx(), sitemap()],
	markdown: { rehypePlugins: [rehypeCodeCard, rehypeBaseLinks] },
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson',
			cssVariable: '--font-atkinson',
			fallbacks: ['sans-serif'],
			options: {
				variants: [
					{
						src: ['./src/assets/fonts/atkinson-regular.woff'],
						weight: 400,
						style: 'normal',
						display: 'swap',
					},
					{
						src: ['./src/assets/fonts/atkinson-bold.woff'],
						weight: 700,
						style: 'normal',
						display: 'swap',
					},
				],
			},
		},
	],
});
