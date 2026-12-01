import { type CollectionEntry, getCollection } from "astro:content";
import { curriculum } from "@constants/curriculum";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getCategoryUrl } from "@utils/url-utils.ts";

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const sorted = allBlogPosts.sort((a, b) => {
		const dateA = new Date(a.data.published);
		const dateB = new Date(b.data.published);
		return dateA > dateB ? -1 : 1;
	});
	return sorted;
}

export async function getSortedPosts() {
	const sorted = await getRawSortedPosts();

	for (let i = 1; i < sorted.length; i++) {
		sorted[i].data.nextSlug = sorted[i - 1].slug;
		sorted[i].data.nextTitle = sorted[i - 1].data.title;
	}
	for (let i = 0; i < sorted.length - 1; i++) {
		sorted[i].data.prevSlug = sorted[i + 1].slug;
		sorted[i].data.prevTitle = sorted[i + 1].data.title;
	}

	return sorted;
}
export type PostForList = {
	slug: string;
	data: CollectionEntry<"posts">["data"];
};
export async function getSortedPostsList(): Promise<PostForList[]> {
	const sortedFullPosts = await getRawSortedPosts();

	// delete post.body
	const sortedPostsList = sortedFullPosts.map((post) => ({
		slug: post.slug,
		data: post.data,
	}));

	return sortedPostsList;
}
export type Tag = {
	name: string;
	count: number;
};

export async function getTagList(): Promise<Tag[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	const countMap: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { tags: string[] } }) => {
		post.data.tags.forEach((tag: string) => {
			if (!countMap[tag]) countMap[tag] = 0;
			countMap[tag]++;
		});
	});

	// sort tags
	const keys: string[] = Object.keys(countMap).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	return keys.map((key) => ({ name: key, count: countMap[key] }));
}

export type Category = {
	name: string;
	count: number;
	url: string;
};
export async function getCategoryList(): Promise<Category[]> {
	const allBlogPosts = await getCollection<"posts">("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});
	const count: { [key: string]: number } = {};
	allBlogPosts.forEach((post: { data: { category: string | null } }) => {
		if (!post.data.category) {
			const ucKey = i18n(I18nKey.uncategorized);
			count[ucKey] = count[ucKey] ? count[ucKey] + 1 : 1;
			return;
		}

		const categoryName =
			typeof post.data.category === "string"
				? post.data.category.trim()
				: String(post.data.category).trim();

		count[categoryName] = count[categoryName] ? count[categoryName] + 1 : 1;
	});

	const lst = Object.keys(count).sort((a, b) => {
		return a.toLowerCase().localeCompare(b.toLowerCase());
	});

	const ret: Category[] = [];
	for (const c of lst) {
		ret.push({
			name: c,
			count: count[c],
			url: getCategoryUrl(c),
		});
	}
	return ret;
}

export type LearnEntry = {
	slug: string;
	title: string;
	description: string;
	published: Date;
};

export type LearnSectionOutline = {
	id: string;
	title: string;
	entries: LearnEntry[];
};

export type LearnChapterOutline = {
	id: string;
	title: string;
	sections: LearnSectionOutline[];
};

export type LearnOutline = {
	chapters: LearnChapterOutline[];
	totalEntries: number;
	recordedChapters: number;
	recordedSections: number;
};

/**
 * Join the static curriculum with the recorded posts to build the
 * chapter -> section -> entry outline used by the /learn/ page.
 *
 * Sections with no recorded entry are kept (and shown as "待记录"),
 * because the curriculum doubles as a study roadmap.
 * Entries whose section is missing from the curriculum are collected into
 * an extra chapter so that nothing silently disappears from the outline.
 */
export async function getLearnOutline(): Promise<LearnOutline> {
	const posts = await getSortedPostsList();

	const bySection = new Map<string, LearnEntry[]>();
	for (const post of posts) {
		const sectionId = post.data.section;
		if (!sectionId) continue;
		const list = bySection.get(sectionId) ?? [];
		list.push({
			slug: post.slug,
			title: post.data.title,
			description: post.data.description,
			published: post.data.published,
		});
		bySection.set(sectionId, list);
	}

	for (const list of bySection.values()) {
		list.sort((a, b) => b.published.getTime() - a.published.getTime());
	}

	const knownSectionIds = new Set(
		curriculum.flatMap((chapter) => chapter.sections.map((s) => s.id)),
	);

	const chapters: LearnChapterOutline[] = curriculum.map((chapter) => ({
		id: chapter.id,
		title: chapter.title,
		sections: chapter.sections.map((section) => ({
			id: section.id,
			title: section.title,
			entries: bySection.get(section.id) ?? [],
		})),
	}));

	// Entries that point at a section absent from the curriculum: keep them visible.
	const orphans = [...bySection.entries()]
		.filter(([sectionId]) => !knownSectionIds.has(sectionId))
		.flatMap(([, entries]) => entries);
	if (orphans.length > 0) {
		chapters.push({
			id: "99",
			title: "待归类",
			sections: [
				{
					id: "99.1",
					title: "尚未纳入学习路径",
					entries: orphans,
				},
			],
		});
	}

	let recordedSections = 0;
	for (const chapter of chapters) {
		for (const section of chapter.sections) {
			if (section.entries.length > 0) recordedSections++;
		}
	}

	return {
		chapters,
		totalEntries: posts.filter((post) => post.data.section).length,
		recordedChapters: chapters.filter((chapter) =>
			chapter.sections.some((section) => section.entries.length > 0),
		).length,
		recordedSections,
	};
}
