<script lang="ts">
import { onMount } from "svelte";

import I18nKey from "../i18n/i18nKey";
import { i18n } from "../i18n/translation";
import { getPostUrlBySlug } from "../utils/url-utils";

export let tags: string[] = [];
export let categories: string[] = [];
export let sortedPosts: Post[] = [];

interface Post {
	slug: string;
	data: {
		title: string;
		tags: string[];
		category?: string | null;
		published: Date;
		module?: string;
	};
}

interface ModuleCount {
	id: string;
	label: string;
	count: number;
}

interface Group {
	year: number;
	posts: Post[];
	moduleCounts: ModuleCount[];
}

// Module display names. Deliberately kept local instead of importing the
// curriculum: that file holds the full 17-chapter outline and would bloat the
// client bundle of this hydrated component.
const MODULE_ORDER = ["python", "leetcode", "agents"];
const MODULE_LABELS: Record<string, string> = {
	python: "Python",
	leetcode: "LeetCode",
	agents: "AI Agents",
};

function moduleLabel(id: string): string {
	return MODULE_LABELS[id] ?? id;
}

// Each module gets its own row tint in the archive. Kept as one helper so the
// markup stays a single expression and a new module only needs one line here.
function entryClass(module?: string): string {
	if (module === "leetcode") return "entry-leetcode";
	if (module === "agents") return "entry-agents";
	return "";
}

let uncategorized = false;
let groups: Group[] = [];

function formatDate(date: Date) {
	// UTC on purpose: the article page and the learn pages render the date
	// through toISOString(), so the archive must show the very same day.
	const month = (date.getUTCMonth() + 1).toString().padStart(2, "0");
	const day = date.getUTCDate().toString().padStart(2, "0");
	return `${month}-${day}`;
}

function formatTag(tagList: string[]) {
	return tagList.map((t) => `#${t}`).join(" ");
}

/**
 * Group the posts by year and apply the active filters.
 *
 * The grouping runs while rendering, so the archive list is part of the
 * server rendered HTML and the page is never blank on first paint. The
 * filters come from the query string, which a static build cannot know, so
 * they are read on the client in onMount.
 */
function buildGroups(
	posts: Post[],
	activeTags: string[],
	activeCategories: string[],
	onlyUncategorized: boolean,
): Group[] {
	let filteredPosts: Post[] = posts;

	if (activeTags.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) =>
				Array.isArray(post.data.tags) &&
				post.data.tags.some((tag) => activeTags.includes(tag)),
		);
	}

	if (activeCategories.length > 0) {
		filteredPosts = filteredPosts.filter(
			(post) =>
				post.data.category && activeCategories.includes(post.data.category),
		);
	}

	if (onlyUncategorized) {
		filteredPosts = filteredPosts.filter((post) => !post.data.category);
	}

	const grouped = filteredPosts.reduce(
		(acc, post) => {
			const year = post.data.published.getUTCFullYear();
			if (!acc[year]) {
				acc[year] = [];
			}
			acc[year].push(post);
			return acc;
		},
		{} as Record<number, Post[]>,
	);

	const groupedPostsArray = Object.keys(grouped).map((yearStr) => ({
		year: Number.parseInt(yearStr, 10),
		posts: grouped[Number.parseInt(yearStr, 10)],
	}));

	// Per-module breakdown of each year group, so the header can say how many
	// entries belong to Python and how many to LeetCode.
	for (const group of groupedPostsArray) {
		const tally = group.posts.reduce<Record<string, number>>((acc, post) => {
			const id = post.data.module ?? "python";
			acc[id] = (acc[id] ?? 0) + 1;
			return acc;
		}, {});
		group.moduleCounts = Object.entries(tally)
			.map(([id, count]) => ({ id, label: moduleLabel(id), count }))
			.sort((a, b) => {
				const ia = MODULE_ORDER.indexOf(a.id);
				const ib = MODULE_ORDER.indexOf(b.id);
				if (ia !== ib) return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
				return a.id.localeCompare(b.id);
			});
	}

	groupedPostsArray.sort((a, b) => b.year - a.year);

	return groupedPostsArray;
}

// The dependencies are passed explicitly on purpose: a reactive statement only
// tracks the variables it references, not the ones a helper function uses.
$: groups = buildGroups(sortedPosts, tags, categories, uncategorized);

onMount(() => {
	const params = new URLSearchParams(window.location.search);
	tags = params.has("tag") ? params.getAll("tag") : [];
	categories = params.has("category") ? params.getAll("category") : [];
	uncategorized = params.has("uncategorized");
});
</script>

<div class="card-base px-8 py-6">
    {#each groups as group}
        <div>
            <div class="flex flex-row w-full items-center h-[3.75rem]">
                <div class="w-[15%] md:w-[10%] transition text-2xl font-bold text-right text-75">
                    {group.year}
                </div>
                <div class="w-[15%] md:w-[10%]">
                    <div
                            class="h-3 w-3 bg-none rounded-full outline outline-[var(--primary)] mx-auto
                  -outline-offset-[2px] z-50 outline-3"
                    ></div>
                </div>
                <div class="w-[70%] md:w-[80%] transition text-left text-50">
                    {group.posts.length} {i18n(group.posts.length === 1 ? I18nKey.postCount : I18nKey.postsCount)}
                    {#if group.moduleCounts.length > 1}
                        <span class="text-75">
                            · {group.moduleCounts.map((m) => `${m.label} ${m.count}`).join(" / ")}
                        </span>
                    {/if}
                </div>
            </div>

            {#each group.posts as post}
                <a
                        href={getPostUrlBySlug(post.slug)}
                        aria-label={post.data.title}
                        class="group entry-row btn-plain !block h-10 w-full rounded-lg hover:text-[initial] {entryClass(post.data.module)}"
                >
                    <div class="flex flex-row justify-start items-center h-full">
                        <!-- date -->
                        <div class="w-[15%] md:w-[10%] transition text-sm text-right text-50">
                            {formatDate(post.data.published)}
                        </div>

                        <!-- dot and line -->
                        <div class="w-[15%] md:w-[10%] relative dash-line h-full flex items-center">
                            <div
                                    class="timeline-dot transition-all mx-auto w-1 h-1 rounded group-hover:h-5
                       bg-[oklch(0.5_0.05_var(--hue))] group-hover:bg-[var(--primary)]
                       outline outline-4 z-50
                       outline-[var(--card-bg)]
                       group-hover:outline-[var(--btn-plain-bg-hover)]
                       group-active:outline-[var(--btn-plain-bg-active)]"
                            ></div>
                        </div>

                        <!-- post title -->
                        <div
                                class="w-[70%] md:max-w-[65%] md:w-[65%] text-left font-bold
                     group-hover:translate-x-1 transition-all group-hover:text-[var(--primary)]
                     text-75 pr-8 whitespace-nowrap overflow-ellipsis overflow-hidden"
                        >
                            {post.data.title}
                        </div>

                        <!-- tag list -->
                        <div
                                class="hidden md:block md:w-[15%] text-left text-sm transition
                     whitespace-nowrap overflow-ellipsis overflow-hidden text-30"
                        >
                            {formatTag(post.data.tags)}
                        </div>
                    </div>
                </a>
            {/each}
        </div>
    {/each}
</div>

<style>
    /* LeetCode 条目用琥珀色带标出。双类选择器是必须的：.btn-plain 及其 :hover
       规则的特异性高于单个类，而 .entry-row.entry-leetcode:hover 能稳定压住它。 */
    .entry-row.entry-leetcode {
        background-color: var(--leetcode-bg);
    }
    .entry-row.entry-leetcode:hover {
        background-color: var(--leetcode-bg-hover);
    }
    /* 圆点原本用 --card-bg（白色）在虚线里挖空，暖色带上必须同步换成暖色，
       否则会浮出一圈白边。 */
    .entry-row.entry-leetcode .timeline-dot {
        background-color: var(--leetcode-accent);
        outline-color: var(--leetcode-bg);
    }
    /* AI Agents 条目用浅绿色带标出，规则与 LeetCode 完全同构。 */
    .entry-row.entry-agents {
        background-color: var(--agents-bg);
    }
    .entry-row.entry-agents:hover {
        background-color: var(--agents-bg-hover);
    }
    .entry-row.entry-agents .timeline-dot {
        background-color: var(--agents-accent);
        outline-color: var(--agents-bg);
    }
</style>
