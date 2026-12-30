/**
 * 学习模块（Learn）共用的类型定义。
 *
 * 一个「模块」是一套独立的学习目录，例如：
 * - python   —— Python 语言知识点问答，按章节 / 小节组织
 * - leetcode —— 力扣 Hot 100 刷题记录，按分类 / 题目组织
 * - agents   —— AI Agents 读书问答，按书里的章 / 节组织，第三级只作展示
 *
 * 目录结构统一为三层：模块 → 章节（chapter）→ 小节（section）→ 条目（entry）。
 * 条目本身存在 posts 内容集合里，通过 frontmatter 的 module / chapter / section 字段挂进来。
 */

export type CurriculumSubsection = {
	/** 第三级编号，如 "2.3.1" */
	id: string;
	/** 第三级标题 */
	title: string;
};

export type CurriculumSection = {
	/** 小节编号。Python 模块形如 "2.2"，LeetCode 模块是题号 */
	id: string;
	/** 小节标题，如「数据类型与类型转换」「1. 两数之和」 */
	title: string;
	/** 副信息，如 LeetCode 的「简单 · 数组 / 哈希表」 */
	meta?: string;
	/** 可选外链，如力扣题目页 */
	url?: string;
	/** 第三级小节，仅作为路线图展示；不参与条目归属，也不产生 URL */
	subsections?: CurriculumSubsection[];
};

export type CurriculumChapter = {
	/** 章节编号，模块内唯一 */
	id: string;
	/** 章节标题，如「基础语法」「哈希」 */
	title: string;
	sections: CurriculumSection[];
};

export type LearnModule = {
	/** 模块标识，同时作为条目 frontmatter 的 module 值 */
	id: string;
	/** 模块标题，如「Python 学习笔记」 */
	title: string;
	/** 一句话副标题 */
	subtitle: string;
	/** 模块页顶部的说明文字 */
	intro: string;
	/** 模块详情页路径（不含 base） */
	path: string;
	chapters: CurriculumChapter[];
};

export type LearnEntry = {
	slug: string;
	title: string;
	description: string;
	published: Date;
};

export type LearnSectionOutline = CurriculumSection & {
	entries: LearnEntry[];
};

export type LearnChapterOutline = {
	id: string;
	title: string;
	sections: LearnSectionOutline[];
};

export type LearnOutline = {
	learnModule: LearnModule;
	chapters: LearnChapterOutline[];
	/** 该模块下已收录的条目总数 */
	totalEntries: number;
	/** 该模块下已有记录的小节数 */
	recordedSections: number;
};

export type LearnModuleSummary = {
	id: string;
	title: string;
	subtitle: string;
	intro: string;
	path: string;
	chapterCount: number;
	sectionCount: number;
	totalEntries: number;
	recordedSections: number;
	/** 最近若干条记录，用于模块入口页预览 */
	recent: LearnEntry[];
};
