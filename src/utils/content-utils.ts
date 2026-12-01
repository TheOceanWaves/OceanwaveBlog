import { type CollectionEntry, getCollection } from "astro:content";
import { modules } from "@constants/curriculum";
import I18nKey from "@i18n/i18nKey";
import { i18n } from "@i18n/translation";
import { getCategoryUrl } from "@utils/url-utils.ts";
import type {
	LearnChapterOutline,
	LearnEntry,
	LearnModule,
	LearnModuleSummary,
	LearnOutline,
} from "@/types/learn";

// // Retrieve posts and sort them by publication date
async function getRawSortedPosts() {
	const allBlogPosts = await getCollection("posts", ({ data }) => {
		return import.meta.env.PROD ? data.draft !== true : true;
	});

	// Newest first. The comparator has to be consistent: the old version
	// returned 1 for equal dates instead of 0, which left the order of
	// same-timestamp entries undefined — that is why entries published on the
	// same day showed up in a random order on the home page and in the
	// archive. Equal timestamps now fall back to the slug, so the order is
	// stable and reproducible.
	const sorted = allBlogPosts.sort((a, b) => {
		const timeA = new Date(a.data.published).getTime();
		const timeB = new Date(b.data.published).getTime();
		if (timeA !== timeB) return timeB - timeA;
		return a.slug.localeCompare(b.slug);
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

/**
 * Join a module's static curriculum with the recorded posts to build the
 * chapter -> section -> entry outline used by the module pages.
 *
 * Sections with no recorded entry are kept (and shown as "待记录"),
 * because the curriculum doubles as a study roadmap.
 * Entries whose section is missing from the curriculum are collected into
 * an extra chapter so that nothing silently disappears from the outline.
 */
export async function getLearnOutline(
	learnModule: LearnModule,
): Promise<LearnOutline> {
	const posts = await getSortedPostsList();

	// Key entries by "chapter|section" so that modules with overlapping
	// section ids (e.g. "1" vs "2.2") never mix.
	const bySection = new Map<string, LearnEntry[]>();
	for (const post of posts) {
		if (post.data.module !== learnModule.id) continue;
		const sectionId = post.data.section;
		if (!sectionId) continue;
		const key = `${post.data.chapter}|${sectionId}`;
		const list = bySection.get(key) ?? [];
		list.push({
			slug: post.slug,
			title: post.data.title,
			description: post.data.description,
			published: post.data.published,
		});
		bySection.set(key, list);
	}

	for (const list of bySection.values()) {
		list.sort((a, b) => b.published.getTime() - a.published.getTime());
	}

	const knownSectionKeys = new Set(
		learnModule.chapters.flatMap((chapter) =>
			chapter.sections.map((s) => `${chapter.id}|${s.id}`),
		),
	);

	const chapters: LearnChapterOutline[] = learnModule.chapters.map(
		(chapter) => ({
			id: chapter.id,
			title: chapter.title,
			sections: chapter.sections.map((section) => ({
				...section,
				entries: bySection.get(`${chapter.id}|${section.id}`) ?? [],
			})),
		}),
	);

	// Entries that point at a section absent from the curriculum: keep them visible.
	const orphans = [...bySection.entries()]
		.filter(([key]) => !knownSectionKeys.has(key))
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
		learnModule,
		chapters,
		totalEntries: posts.filter(
			(post) => post.data.module === learnModule.id && post.data.section,
		).length,
		recordedSections,
	};
}

/**
 * Summary of every learn module: counts plus the most recent entries,
 * used by the /learn/ module index page.
 */
export async function getLearnModuleSummaries(
	recentPerModule = 5,
): Promise<LearnModuleSummary[]> {
	const posts = await getSortedPostsList();

	return Promise.all(
		modules.map(async (learnModule) => {
			const modulePosts = posts.filter(
				(post) => post.data.module === learnModule.id && post.data.section,
			);
			const sectionCount = learnModule.chapters.reduce(
				(sum, chapter) => sum + chapter.sections.length,
				0,
			);
			const recordedSections = new Set(
				modulePosts.map((post) => `${post.data.chapter}|${post.data.section}`),
			).size;

			return {
				id: learnModule.id,
				title: learnModule.title,
				subtitle: learnModule.subtitle,
				intro: learnModule.intro,
				path: learnModule.path,
				chapterCount: learnModule.chapters.length,
				sectionCount,
				totalEntries: modulePosts.length,
				recordedSections,
				recent: modulePosts.slice(0, recentPerModule).map((post) => ({
					slug: post.slug,
					title: post.data.title,
					description: post.data.description,
					published: post.data.published,
				})),
			};
		}),
	);
}
