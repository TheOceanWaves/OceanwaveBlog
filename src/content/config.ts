import { defineCollection, z } from "astro:content";

const postsCollection = defineCollection({
	schema: z.object({
		title: z.string(),
		published: z.date(),
		updated: z.date().optional(),
		draft: z.boolean().optional().default(false),
		description: z.string().optional().default(""),
		image: z.string().optional().default(""),
		tags: z.array(z.string()).optional().default([]),
		category: z.string().optional().nullable().default(""),
		lang: z.string().optional().default(""),

		/* Learning path: module / chapter / section assignment */
		module: z.string().optional().default("python"), // Which learn module, e.g. "python" / "leetcode" / "agents"
		chapter: z.string().optional().default(""), // Chapter number, e.g. "02"
		chapterTitle: z.string().optional().default(""), // Chapter title, e.g. "基础语法"
		section: z.string().optional().default(""), // Section number, e.g. "2.2"
		sectionTitle: z.string().optional().default(""), // Section title, e.g. "数据类型与类型转换"

		/* For internal use */
		prevTitle: z.string().default(""),
		prevSlug: z.string().default(""),
		nextTitle: z.string().default(""),
		nextSlug: z.string().default(""),
	}),
});
const specCollection = defineCollection({
	schema: z.object({}),
});
export const collections = {
	posts: postsCollection,
	spec: specCollection,
};
