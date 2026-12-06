import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blogType = z.enum(['resources', 'knowledge', 'thoughts', 'ctf']);
// Challenge category for CTF writeups, mirroring the usual CTF Wiki split.
const ctfCategory = z.enum(['web', 'crypto', 'pwn', 'reverse', 'misc', 'osint']);

const blog = defineCollection({
	// Load Markdown and MDX files in the `src/content/blog/` directory.
	loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
	// Type-check frontmatter using a schema
	schema: () =>
		z.object({
			title: z.string(),
			description: z.string(),
			// Transform string to Date object
			pubDate: z.coerce.date(),
			updatedDate: z.coerce.date().optional(),
			heroImage: z.string().optional(),
			type: blogType.optional(),
			category: ctfCategory.optional(),
		}),
});

export const collections = { blog };
