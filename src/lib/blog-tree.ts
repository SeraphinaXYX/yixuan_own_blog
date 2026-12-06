import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'blog'>;

/** Top-level sections, in the order they appear in the sidebar + top nav. */
export const TYPE_ORDER = ['ctf', 'knowledge', 'resources', 'thoughts'] as const;
export type BlogType = (typeof TYPE_ORDER)[number];

export const TYPE_LABELS: Record<BlogType, string> = {
	ctf: 'CTF Writeups',
	knowledge: 'Knowledge',
	resources: 'Resources',
	thoughts: 'Thoughts',
};

/** CTF challenge categories, mirroring the usual CTF Wiki split. */
export const CATEGORY_ORDER = ['web', 'crypto', 'pwn', 'reverse', 'misc', 'osint'] as const;
export type CtfCategory = (typeof CATEGORY_ORDER)[number];

export const CATEGORY_LABELS: Record<CtfCategory, string> = {
	web: 'Web',
	crypto: 'Crypto',
	pwn: 'Pwn',
	reverse: 'Reverse',
	misc: 'Misc / Forensic',
	osint: 'OSINT',
};

export interface TreeLeaf {
	key: string;
	label: string;
	href: string; // section landing page / anchor
	count: number;
	posts: Post[];
}

export interface TreeSection {
	key: BlogType;
	label: string;
	href: string;
	count: number;
	posts?: Post[]; // present for non-CTF sections
	children?: TreeLeaf[]; // present for the CTF section (per category)
}

/** All posts, newest first. */
export async function getSortedPosts(): Promise<Post[]> {
	return (await getCollection('blog')).sort(
		(a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
	);
}

/** Posts that fall back to "thoughts" when they carry no explicit type. */
function typeOf(post: Post): BlogType {
	const t = post.data.type;
	return (t && (TYPE_ORDER as readonly string[]).includes(t) ? t : 'thoughts') as BlogType;
}

/** Build the nested sidebar tree from a (sorted) list of posts. */
export function buildTree(posts: Post[]): TreeSection[] {
	const byType: Record<string, Post[]> = {};
	for (const post of posts) (byType[typeOf(post)] ??= []).push(post);

	return TYPE_ORDER.filter((type) => byType[type]?.length).map((type) => {
		const items = byType[type];
		if (type === 'ctf') {
			const byCategory: Record<string, Post[]> = {};
			for (const post of items) {
				const category = post.data.category ?? 'misc';
				(byCategory[category] ??= []).push(post);
			}
			const children: TreeLeaf[] = CATEGORY_ORDER.filter(
				(category) => byCategory[category]?.length,
			).map((category) => ({
				key: category,
				label: CATEGORY_LABELS[category],
				href: `/blog/ctf/#${category}`,
				count: byCategory[category].length,
				posts: byCategory[category],
			}));
			return { key: type, label: TYPE_LABELS[type], href: '/blog/ctf/', count: items.length, children };
		}
		return {
			key: type,
			label: TYPE_LABELS[type],
			href: `/blog/${type}/`,
			count: items.length,
			posts: items,
		};
	});
}
