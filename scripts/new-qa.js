/* Create a new Q&A entry markdown file for the Python learning notebook.
 *
 * Usage:
 *   node scripts/new-qa.js --chapter 02 --section 2.2 --slug type-of-age \
 *     --title "print(type(age)) 的作用是什么" --tags "类型转换,input"
 *
 * Options:
 *   --chapter      章节号，如 02                (必填)
 *   --section      小节号，如 2.2               (必填)
 *   --slug         URL 短名，如 type-of-age    (必填)
 *   --title        问题原文（作为文章标题）      (必填)
 *   --tags         知识点标签，逗号分隔          (可选)
 *   --description  一句话摘要                    (可选)
 *
 * 章节名 / 小节名会自动从 src/constants/curriculum.ts 中查出来，
 * 避免手写导致与目录不一致。生成后请把答案正文填进文件末尾。
 */

import fs from "fs";
import path from "path";

function getDate() {
	const today = new Date();
	const year = today.getFullYear();
	const month = String(today.getMonth() + 1).padStart(2, "0");
	const day = String(today.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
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

/** Look up a chapter/section title in the curriculum source of truth. */
function lookupTitle(curriculumSource, id) {
	const escaped = id.replace(/\./g, "\\.");
	const match = curriculumSource.match(
		new RegExp(`id: "${escaped}",\\s*title: "([^"]+)"`),
	);
	return match ? match[1] : "";
}

const args = parseArgs(process.argv.slice(2));

const required = ["chapter", "section", "slug", "title"];
const missing = required.filter((key) => !args[key] || args[key] === true);
if (missing.length > 0) {
	console.error(
		`Error: missing required option(s): ${missing.join(", ")}\n\nUsage:\n` +
			`  node scripts/new-qa.js --chapter 02 --section 2.2 --slug type-of-age --title "问题原文" --tags "标签1,标签2"`,
	);
	process.exit(1);
}

const curriculumPath = path.join("src", "constants", "curriculum.ts");
const curriculumSource = fs.existsSync(curriculumPath)
	? fs.readFileSync(curriculumPath, "utf-8")
	: "";

const chapterTitle = lookupTitle(curriculumSource, String(args.chapter));
const sectionTitle = lookupTitle(curriculumSource, String(args.section));

if (!chapterTitle) {
	console.warn(
		`Warning: chapter "${args.chapter}" not found in ${curriculumPath}; ` +
			`add it there first so the entry shows up in the /learn/ outline.`,
	);
}
if (!sectionTitle) {
	console.warn(
		`Warning: section "${args.section}" not found in ${curriculumPath}; ` +
			`add it there first so the entry shows up in the /learn/ outline.`,
	);
}

const tags = String(args.tags || "")
	.split(",")
	.map((tag) => tag.trim())
	.filter(Boolean);

const slug = String(args.slug);
const fileName = `py-${args.chapter}-${args.section}-${slug}.md`;
const targetDir = path.join("src", "content", "posts");
const fullPath = path.join(targetDir, fileName);

if (fs.existsSync(fullPath)) {
	console.error(`Error: file ${fullPath} already exists`);
	process.exit(1);
}

const content = `---
title: "${String(args.title).replace(/"/g, '\\"')}"
published: ${getDate()}
description: "${String(args.description || "").replace(/"/g, '\\"')}"
image: ''
tags: [${tags.map((tag) => `"${tag}"`).join(", ")}]
category: "${chapterTitle}"
chapter: "${args.chapter}"
chapterTitle: "${chapterTitle}"
section: "${args.section}"
sectionTitle: "${sectionTitle}"
draft: false
lang: ''
---

<!-- 在这里写答案正文 -->
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(fullPath, content);

console.log(`Q&A entry created: ${fullPath}`);
console.log(`  chapter : ${args.chapter} ${chapterTitle || "(未匹配)"}`);
console.log(`  section : ${args.section} ${sectionTitle || "(未匹配)"}`);
console.log(`  url     : /posts/py-${args.chapter}-${args.section}-${slug}/`);
