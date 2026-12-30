/* Create a new Q&A entry markdown file for the learn notebook.
 *
 * Usage:
 *   node scripts/new-qa.js --module python --chapter 02 --section 2.2 \
 *     --slug type-of-age --title "print(type(age)) 的作用是什么" --tags "类型转换,input"
 *
 *   node scripts/new-qa.js --module leetcode --chapter 01 --section 1 \
 *     --slug two-sum --title "1. 两数之和" --tags "哈希表,数组"
 *
 *   node scripts/new-qa.js --module agents --chapter 02 --section 2.3 \
 *     --slug kv-cache --title "KV Cache 的原理与约束" --tags "KV Cache,上下文"
 *
 * Options:
 *   --module      学习模块，python / leetcode / agents  (必填)
 *   --chapter     章节 / 分类编号，如 02            (必填)
 *   --section     小节编号 / 题号，如 2.2           (必填)
 *   --slug        URL 短名，如 type-of-age          (必填)
 *   --title       问题原文（作为文章标题）            (必填)
 *   --tags        知识点标签，逗号分隔                (可选)
 *   --description 一句话摘要                          (可选)
 *
 * 章节名与小节名会直接从 src/constants/ 下的目录数据里查出来，
 * 不会与 /learn/ 页面显示的目录跑偏。
 */

import fs from "fs";
import path from "path";

const FILE_PREFIX = { python: "py", leetcode: "lc", agents: "ag" };

function getDate() {
	// Keep the local wall-clock date AND time. Written without a timezone
	// offset, YAML reads it as UTC, so the date rendered on the site stays the
	// local date, while the time part gives every entry a unique timestamp —
	// otherwise entries published on the same day have no defined order.
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	const hours = String(now.getHours()).padStart(2, "0");
	const minutes = String(now.getMinutes()).padStart(2, "0");
	const seconds = String(now.getSeconds()).padStart(2, "0");
	return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

function parseArgs(argv) {
	const args = {};
	for (let i = 0; i < argv.length; i++) {
		const token = argv[i];
		if (!token.startsWith("--")) continue;
		const key = token.slice(2);
		const next = argv[i + 1];
		if (next === undefined || next.startsWith("--")) {
			args[key] = true;
		} else {
			args[key] = next;
			i++;
		}
	}
	return args;
}

const args = parseArgs(process.argv.slice(2));

const required = ["module", "chapter", "section", "slug", "title"];
const missing = required.filter((key) => !args[key] || args[key] === true);
if (missing.length > 0) {
	console.error(
		`Error: missing required option(s): ${missing.join(", ")}\n\nUsage:\n` +
			`  node scripts/new-qa.js --module python --chapter 02 --section 2.2 --slug type-of-age --title "问题原文" --tags "标签1,标签2"`,
	);
	process.exit(1);
}

const moduleId = String(args.module);

// Load the real curriculum so chapter / section titles can never drift.
const curriculumUrl = new URL("../src/constants/curriculum.ts", import.meta.url);
const { modules } = await import(curriculumUrl.href);

const module = modules.find((m) => m.id === moduleId);
if (!module) {
	console.error(
		`Error: unknown module "${moduleId}". Available: ${modules.map((m) => m.id).join(", ")}`,
	);
	process.exit(1);
}

const chapter = module.chapters.find((c) => c.id === String(args.chapter));
if (!chapter) {
	console.error(
		`Error: chapter "${args.chapter}" not found in module "${moduleId}".\n` +
			`Available: ${module.chapters.map((c) => `${c.id}(${c.title})`).join(", ")}`,
	);
	process.exit(1);
}

const section = chapter.sections.find((s) => s.id === String(args.section));
if (!section) {
	console.error(
		`Error: section "${args.section}" not found in chapter "${args.chapter}".\n` +
			`Available: ${chapter.sections.map((s) => s.id).join(", ")}`,
	);
	process.exit(1);
}

const tags = String(args.tags || "")
	.split(",")
	.map((tag) => tag.trim())
	.filter(Boolean);

const prefix = FILE_PREFIX[moduleId] ?? moduleId.slice(0, 2);
const slug = String(args.slug);
// Section ids such as "6.3" become "6-3" in file names, keeping the existing
// py-<chapter>-<section>-<slug> naming style and URL-friendly paths.
const sectionPart = String(args.section).replace(/\./g, "-");
const fileName = `${prefix}-${args.chapter}-${sectionPart}-${slug}.md`;
const targetDir = path.join("src", "content", "posts");
const fullPath = path.join(targetDir, fileName);

if (fs.existsSync(fullPath)) {
	console.error(`Error: file ${fullPath} already exists`);
	process.exit(1);
}

const escape = (value) =>
	String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');

const content = `---
title: "${escape(args.title)}"
published: ${getDate()}
description: "${escape(args.description || "")}"
image: ''
tags: [${tags.map((tag) => `"${escape(tag)}"`).join(", ")}]
category: "${escape(chapter.title)}"
module: "${moduleId}"
chapter: "${args.chapter}"
chapterTitle: "${escape(chapter.title)}"
section: "${args.section}"
sectionTitle: "${escape(section.title)}"
draft: false
lang: ''
---

<!-- 在这里写答案正文 -->
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(fullPath, content);

console.log(`entry created: ${fullPath}`);
console.log(`  module  : ${moduleId} ${module.title}`);
console.log(`  chapter : ${chapter.id} ${chapter.title}`);
console.log(`  section : ${section.id} ${section.title}`);
if (section.url) console.log(`  problem : ${section.url}`);
console.log(`  url     : /posts/${prefix}-${args.chapter}-${sectionPart}-${slug}/`);
