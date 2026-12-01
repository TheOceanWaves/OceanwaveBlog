/**
 * LeetCode Hot 100 刷题模块的目录 —— 分类与题目清单来自力扣官方学习计划
 * (https://leetcode.cn/studyplan/top-100-liked)，共 17 个分类、100 道题。
 *
 * 章节 id 是分类序号（01~17），小节 id 是题号，小节 title 是「题号. 题名」，
 * meta 记录难度与知识点标签，url 指向力扣题目页。
 *
 * 刷题记录写成 content collection 的条目，module 标为 leetcode，
 * chapter/section 对应这里的分类与题号。
 */

import type { LearnModule } from "@/types/learn";

export const leetcodeModule: LearnModule = {
	id: "leetcode",
	title: "LeetCode Hot 100",
	subtitle: "力扣 Hot 100 刷题记录",
	path: "/learn/leetcode/",
	intro:
		"力扣官方学习计划里的 Hot 100，按 17 个分类组织。每一道题下记录我的解法、踩过的坑和用到的知识点；还没写记录的题会标「待记录」。",
	chapters: [
		{
			id: "01",
			title: "哈希",
			sections: [
				{
					id: "1",
					title: "1. 两数之和",
					meta: "简单 · 数组 / 哈希表",
					url: "https://leetcode.cn/problems/two-sum/",
				},
				{
					id: "49",
					title: "49. 字母异位词分组",
					meta: "中等 · 数组 / 哈希表 / 字符串 / 排序",
					url: "https://leetcode.cn/problems/group-anagrams/",
				},
				{
					id: "128",
					title: "128. 最长连续序列",
					meta: "中等 · 并查集 / 数组 / 哈希表",
					url: "https://leetcode.cn/problems/longest-consecutive-sequence/",
				},
			],
		},
		{
			id: "02",
			title: "双指针",
			sections: [
				{
					id: "283",
					title: "283. 移动零",
					meta: "简单 · 数组 / 双指针",
					url: "https://leetcode.cn/problems/move-zeroes/",
				},
				{
					id: "11",
					title: "11. 盛最多水的容器",
					meta: "中等 · 贪心 / 数组 / 双指针",
					url: "https://leetcode.cn/problems/container-with-most-water/",
				},
				{
					id: "15",
					title: "15. 三数之和",
					meta: "中等 · 数组 / 双指针 / 排序",
					url: "https://leetcode.cn/problems/3sum/",
				},
				{
					id: "42",
					title: "42. 接雨水",
					meta: "困难 · 栈 / 数组 / 双指针 / 动态规划 / 单调栈",
					url: "https://leetcode.cn/problems/trapping-rain-water/",
				},
			],
		},
		{
			id: "03",
			title: "滑动窗口",
			sections: [
				{
					id: "3",
					title: "3. 无重复字符的最长子串",
					meta: "中等 · 哈希表 / 字符串 / 滑动窗口",
					url: "https://leetcode.cn/problems/longest-substring-without-repeating-characters/",
				},
				{
					id: "438",
					title: "438. 找到字符串中所有字母异位词",
					meta: "中等 · 哈希表 / 字符串 / 滑动窗口",
					url: "https://leetcode.cn/problems/find-all-anagrams-in-a-string/",
				},
			],
		},
		{
			id: "04",
			title: "子串",
			sections: [
				{
					id: "560",
					title: "560. 和为 K 的子数组",
					meta: "中等 · 数组 / 哈希表 / 前缀和",
					url: "https://leetcode.cn/problems/subarray-sum-equals-k/",
				},
				{
					id: "239",
					title: "239. 滑动窗口最大值",
					meta: "困难 · 队列 / 数组 / 滑动窗口 / 单调队列 / 堆（优先队列） / ",
					url: "https://leetcode.cn/problems/sliding-window-maximum/",
				},
				{
					id: "76",
					title: "76. 最小覆盖子串",
					meta: "困难 · 哈希表 / 字符串 / 滑动窗口",
					url: "https://leetcode.cn/problems/minimum-window-substring/",
				},
			],
		},
		{
			id: "05",
			title: "普通数组",
			sections: [
				{
					id: "53",
					title: "53. 最大子数组和",
					meta: "中等 · 数组 / 分治 / 动态规划",
					url: "https://leetcode.cn/problems/maximum-subarray/",
				},
				{
					id: "56",
					title: "56. 合并区间",
					meta: "中等 · 数组 / 排序 / ",
					url: "https://leetcode.cn/problems/merge-intervals/",
				},
				{
					id: "189",
					title: "189. 轮转数组",
					meta: "中等 · 数组 / 数学 / 双指针",
					url: "https://leetcode.cn/problems/rotate-array/",
				},
				{
					id: "238",
					title: "238. 除了自身以外数组的乘积",
					meta: "中等 · 数组 / 前缀和",
					url: "https://leetcode.cn/problems/product-of-array-except-self/",
				},
				{
					id: "41",
					title: "41. 缺失的第一个正数",
					meta: "困难 · 数组 / 哈希表",
					url: "https://leetcode.cn/problems/first-missing-positive/",
				},
			],
		},
		{
			id: "06",
			title: "矩阵",
			sections: [
				{
					id: "73",
					title: "73. 矩阵置零",
					meta: "中等 · 数组 / 哈希表 / 矩阵",
					url: "https://leetcode.cn/problems/set-matrix-zeroes/",
				},
				{
					id: "54",
					title: "54. 螺旋矩阵",
					meta: "中等 · 数组 / 矩阵 / 模拟",
					url: "https://leetcode.cn/problems/spiral-matrix/",
				},
				{
					id: "48",
					title: "48. 旋转图像",
					meta: "中等 · 数组 / 数学 / 矩阵",
					url: "https://leetcode.cn/problems/rotate-image/",
				},
				{
					id: "240",
					title: "240. 搜索二维矩阵 II",
					meta: "中等 · 数组 / 二分查找 / 分治 / 矩阵",
					url: "https://leetcode.cn/problems/search-a-2d-matrix-ii/",
				},
			],
		},
		{
			id: "07",
			title: "链表",
			sections: [
				{
					id: "160",
					title: "160. 相交链表",
					meta: "简单 · 哈希表 / 链表 / 双指针",
					url: "https://leetcode.cn/problems/intersection-of-two-linked-lists/",
				},
				{
					id: "206",
					title: "206. 反转链表",
					meta: "简单 · 递归 / 链表",
					url: "https://leetcode.cn/problems/reverse-linked-list/",
				},
				{
					id: "234",
					title: "234. 回文链表",
					meta: "简单 · 栈 / 递归 / 链表 / 双指针",
					url: "https://leetcode.cn/problems/palindrome-linked-list/",
				},
				{
					id: "141",
					title: "141. 环形链表",
					meta: "简单 · 哈希表 / 链表 / 双指针 / ",
					url: "https://leetcode.cn/problems/linked-list-cycle/",
				},
				{
					id: "142",
					title: "142. 环形链表 II",
					meta: "中等 · 哈希表 / 链表 / 双指针 / ",
					url: "https://leetcode.cn/problems/linked-list-cycle-ii/",
				},
				{
					id: "21",
					title: "21. 合并两个有序链表",
					meta: "简单 · 递归 / 链表",
					url: "https://leetcode.cn/problems/merge-two-sorted-lists/",
				},
				{
					id: "2",
					title: "2. 两数相加",
					meta: "中等 · 递归 / 链表 / 数学",
					url: "https://leetcode.cn/problems/add-two-numbers/",
				},
				{
					id: "19",
					title: "19. 删除链表的倒数第 N 个结点",
					meta: "中等 · 链表 / 双指针",
					url: "https://leetcode.cn/problems/remove-nth-node-from-end-of-list/",
				},
				{
					id: "24",
					title: "24. 两两交换链表中的节点",
					meta: "中等 · 递归 / 链表",
					url: "https://leetcode.cn/problems/swap-nodes-in-pairs/",
				},
				{
					id: "25",
					title: "25. K 个一组翻转链表",
					meta: "困难 · 递归 / 链表",
					url: "https://leetcode.cn/problems/reverse-nodes-in-k-group/",
				},
				{
					id: "138",
					title: "138. 随机链表的复制",
					meta: "中等 · 哈希表 / 链表",
					url: "https://leetcode.cn/problems/copy-list-with-random-pointer/",
				},
				{
					id: "148",
					title: "148. 排序链表",
					meta: "中等 · 链表 / 双指针 / 分治 / 排序 / 归并排序",
					url: "https://leetcode.cn/problems/sort-list/",
				},
				{
					id: "23",
					title: "23. 合并 K 个升序链表",
					meta: "困难 · 链表 / 分治 / 堆（优先队列） / 归并排序 / ",
					url: "https://leetcode.cn/problems/merge-k-sorted-lists/",
				},
				{
					id: "146",
					title: "146. LRU 缓存",
					meta: "中等 · 设计 / 哈希表 / 链表 / 双向链表",
					url: "https://leetcode.cn/problems/lru-cache/",
				},
			],
		},
		{
			id: "08",
			title: "二叉树",
			sections: [
				{
					id: "94",
					title: "94. 二叉树的中序遍历",
					meta: "简单 · 栈 / 树 / 深度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/binary-tree-inorder-traversal/",
				},
				{
					id: "104",
					title: "104. 二叉树的最大深度",
					meta: "简单 · 树 / 深度优先搜索 / 广度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/maximum-depth-of-binary-tree/",
				},
				{
					id: "226",
					title: "226. 翻转二叉树",
					meta: "简单 · 树 / 深度优先搜索 / 广度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/invert-binary-tree/",
				},
				{
					id: "101",
					title: "101. 对称二叉树",
					meta: "简单 · 树 / 深度优先搜索 / 广度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/symmetric-tree/",
				},
				{
					id: "543",
					title: "543. 二叉树的直径",
					meta: "简单 · 树 / 深度优先搜索 / 二叉树 / ",
					url: "https://leetcode.cn/problems/diameter-of-binary-tree/",
				},
				{
					id: "102",
					title: "102. 二叉树的层序遍历",
					meta: "中等 · 树 / 广度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/binary-tree-level-order-traversal/",
				},
				{
					id: "108",
					title: "108. 将有序数组转换为二叉搜索树",
					meta: "简单 · 树 / 二叉搜索树 / 数组 / 分治 / 二叉树",
					url: "https://leetcode.cn/problems/convert-sorted-array-to-binary-search-tree/",
				},
				{
					id: "98",
					title: "98. 验证二叉搜索树",
					meta: "中等 · 树 / 深度优先搜索 / 二叉搜索树 / 二叉树",
					url: "https://leetcode.cn/problems/validate-binary-search-tree/",
				},
				{
					id: "230",
					title: "230. 二叉搜索树中第 K 小的元素",
					meta: "中等 · 树 / 深度优先搜索 / 二叉搜索树 / 二叉树",
					url: "https://leetcode.cn/problems/kth-smallest-element-in-a-bst/",
				},
				{
					id: "199",
					title: "199. 二叉树的右视图",
					meta: "中等 · 树 / 深度优先搜索 / 广度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/binary-tree-right-side-view/",
				},
				{
					id: "114",
					title: "114. 二叉树展开为链表",
					meta: "中等 · 栈 / 树 / 深度优先搜索 / 链表 / 二叉树",
					url: "https://leetcode.cn/problems/flatten-binary-tree-to-linked-list/",
				},
				{
					id: "105",
					title: "105. 从前序与中序遍历序列构造二叉树",
					meta: "中等 · 树 / 数组 / 哈希表 / 分治 / 二叉树",
					url: "https://leetcode.cn/problems/construct-binary-tree-from-preorder-and-inorder-traversal/",
				},
				{
					id: "437",
					title: "437. 路径总和 III",
					meta: "中等 · 树 / 深度优先搜索 / 二叉树",
					url: "https://leetcode.cn/problems/path-sum-iii/",
				},
				{
					id: "236",
					title: "236. 二叉树的最近公共祖先",
					meta: "中等 · 树 / 深度优先搜索 / 二叉树 /  / ",
					url: "https://leetcode.cn/problems/lowest-common-ancestor-of-a-binary-tree/",
				},
				{
					id: "124",
					title: "124. 二叉树中的最大路径和",
					meta: "困难 · 树 / 深度优先搜索 / 动态规划 / 二叉树 / ",
					url: "https://leetcode.cn/problems/binary-tree-maximum-path-sum/",
				},
			],
		},
		{
			id: "09",
			title: "图论",
			sections: [
				{
					id: "200",
					title: "200. 岛屿数量",
					meta: "中等 · 深度优先搜索 / 广度优先搜索 / 并查集 / 数组 / 矩阵",
					url: "https://leetcode.cn/problems/number-of-islands/",
				},
				{
					id: "994",
					title: "994. 腐烂的橘子",
					meta: "中等 · 广度优先搜索 / 数组 / 矩阵",
					url: "https://leetcode.cn/problems/rotting-oranges/",
				},
				{
					id: "207",
					title: "207. 课程表",
					meta: "中等 · 深度优先搜索 / 广度优先搜索 / 图 / 拓扑排序 / ",
					url: "https://leetcode.cn/problems/course-schedule/",
				},
				{
					id: "208",
					title: "208. 实现 Trie (前缀树)",
					meta: "中等 · 设计 / 字典树 / 哈希表 / 字符串",
					url: "https://leetcode.cn/problems/implement-trie-prefix-tree/",
				},
			],
		},
		{
			id: "10",
			title: "回溯",
			sections: [
				{
					id: "46",
					title: "46. 全排列",
					meta: "中等 · 数组 / 回溯",
					url: "https://leetcode.cn/problems/permutations/",
				},
				{
					id: "78",
					title: "78. 子集",
					meta: "中等 · 位运算 / 数组 / 回溯",
					url: "https://leetcode.cn/problems/subsets/",
				},
				{
					id: "17",
					title: "17. 电话号码的字母组合",
					meta: "中等 · 哈希表 / 字符串 / 回溯",
					url: "https://leetcode.cn/problems/letter-combinations-of-a-phone-number/",
				},
				{
					id: "39",
					title: "39. 组合总和",
					meta: "中等 · 数组 / 回溯",
					url: "https://leetcode.cn/problems/combination-sum/",
				},
				{
					id: "22",
					title: "22. 括号生成",
					meta: "中等 · 字符串 / 动态规划 / 回溯 / ",
					url: "https://leetcode.cn/problems/generate-parentheses/",
				},
				{
					id: "79",
					title: "79. 单词搜索",
					meta: "中等 · 深度优先搜索 / 数组 / 字符串 / 回溯 / 矩阵",
					url: "https://leetcode.cn/problems/word-search/",
				},
				{
					id: "131",
					title: "131. 分割回文串",
					meta: "中等 · 字符串 / 动态规划 / 回溯",
					url: "https://leetcode.cn/problems/palindrome-partitioning/",
				},
				{
					id: "51",
					title: "51. N 皇后",
					meta: "困难 · 数组 / 回溯 / ",
					url: "https://leetcode.cn/problems/n-queens/",
				},
			],
		},
		{
			id: "11",
			title: "二分查找",
			sections: [
				{
					id: "35",
					title: "35. 搜索插入位置",
					meta: "简单 · 数组 / 二分查找",
					url: "https://leetcode.cn/problems/search-insert-position/",
				},
				{
					id: "74",
					title: "74. 搜索二维矩阵",
					meta: "中等 · 数组 / 二分查找 / 矩阵",
					url: "https://leetcode.cn/problems/search-a-2d-matrix/",
				},
				{
					id: "34",
					title: "34. 在排序数组中查找元素的第一个和最后一个位置",
					meta: "中等 · 数组 / 二分查找",
					url: "https://leetcode.cn/problems/find-first-and-last-position-of-element-in-sorted-array/",
				},
				{
					id: "33",
					title: "33. 搜索旋转排序数组",
					meta: "中等 · 数组 / 二分查找",
					url: "https://leetcode.cn/problems/search-in-rotated-sorted-array/",
				},
				{
					id: "153",
					title: "153. 寻找旋转排序数组中的最小值",
					meta: "中等 · 数组 / 二分查找",
					url: "https://leetcode.cn/problems/find-minimum-in-rotated-sorted-array/",
				},
				{
					id: "4",
					title: "4. 寻找两个正序数组的中位数",
					meta: "困难 · 数组 / 二分查找 / 分治",
					url: "https://leetcode.cn/problems/median-of-two-sorted-arrays/",
				},
			],
		},
		{
			id: "12",
			title: "栈",
			sections: [
				{
					id: "20",
					title: "20. 有效的括号",
					meta: "简单 · 栈 / 字符串 / ",
					url: "https://leetcode.cn/problems/valid-parentheses/",
				},
				{
					id: "155",
					title: "155. 最小栈",
					meta: "中等 · 栈 / 设计",
					url: "https://leetcode.cn/problems/min-stack/",
				},
				{
					id: "394",
					title: "394. 字符串解码",
					meta: "中等 · 栈 / 递归 / 字符串",
					url: "https://leetcode.cn/problems/decode-string/",
				},
				{
					id: "739",
					title: "739. 每日温度",
					meta: "中等 · 栈 / 数组 / 单调栈",
					url: "https://leetcode.cn/problems/daily-temperatures/",
				},
				{
					id: "84",
					title: "84. 柱状图中最大的矩形",
					meta: "困难 · 栈 / 数组 / 单调栈 / ",
					url: "https://leetcode.cn/problems/largest-rectangle-in-histogram/",
				},
			],
		},
		{
			id: "13",
			title: "堆",
			sections: [
				{
					id: "215",
					title: "215. 数组中的第K个最大元素",
					meta: "中等 · 数组 / 分治 / 快速选择 / 排序 / 堆（优先队列）",
					url: "https://leetcode.cn/problems/kth-largest-element-in-an-array/",
				},
				{
					id: "347",
					title: "347. 前 K 个高频元素",
					meta: "中等 · 数组 / 哈希表 / 分治 / 桶排序 / 计数 / 快速选择 / 排序 / 堆（优先队列）",
					url: "https://leetcode.cn/problems/top-k-frequent-elements/",
				},
				{
					id: "295",
					title: "295. 数据流的中位数",
					meta: "困难 · 设计 / 双指针 / 数据流 / 排序 / 堆（优先队列）",
					url: "https://leetcode.cn/problems/find-median-from-data-stream/",
				},
			],
		},
		{
			id: "14",
			title: "贪心算法",
			sections: [
				{
					id: "121",
					title: "121. 买卖股票的最佳时机",
					meta: "简单 · 数组 / 动态规划",
					url: "https://leetcode.cn/problems/best-time-to-buy-and-sell-stock/",
				},
				{
					id: "55",
					title: "55. 跳跃游戏",
					meta: "中等 · 贪心 / 数组 / 动态规划",
					url: "https://leetcode.cn/problems/jump-game/",
				},
				{
					id: "45",
					title: "45. 跳跃游戏 II",
					meta: "中等 · 贪心 / 数组 / 动态规划",
					url: "https://leetcode.cn/problems/jump-game-ii/",
				},
				{
					id: "763",
					title: "763. 划分字母区间",
					meta: "中等 · 贪心 / 哈希表 / 双指针 / 字符串",
					url: "https://leetcode.cn/problems/partition-labels/",
				},
			],
		},
		{
			id: "15",
			title: "动态规划",
			sections: [
				{
					id: "70",
					title: "70. 爬楼梯",
					meta: "简单 · 记忆化 / 数学 / 动态规划",
					url: "https://leetcode.cn/problems/climbing-stairs/",
				},
				{
					id: "118",
					title: "118. 杨辉三角",
					meta: "简单 · 数组 / 动态规划",
					url: "https://leetcode.cn/problems/pascals-triangle/",
				},
				{
					id: "198",
					title: "198. 打家劫舍",
					meta: "中等 · 数组 / 动态规划",
					url: "https://leetcode.cn/problems/house-robber/",
				},
				{
					id: "279",
					title: "279. 完全平方数",
					meta: "中等 · 广度优先搜索 / 数学 / 动态规划 /  / ",
					url: "https://leetcode.cn/problems/perfect-squares/",
				},
				{
					id: "322",
					title: "322. 零钱兑换",
					meta: "中等 · 广度优先搜索 / 数组 / 动态规划 /  / ",
					url: "https://leetcode.cn/problems/coin-change/",
				},
				{
					id: "139",
					title: "139. 单词拆分",
					meta: "中等 · 字典树 / 记忆化 / 数组 / 哈希表 / 字符串 / 动态规划 / ",
					url: "https://leetcode.cn/problems/word-break/",
				},
				{
					id: "300",
					title: "300. 最长递增子序列",
					meta: "中等 · 数组 / 二分查找 / 动态规划 / ",
					url: "https://leetcode.cn/problems/longest-increasing-subsequence/",
				},
				{
					id: "152",
					title: "152. 乘积最大子数组",
					meta: "中等 · 数组 / 动态规划",
					url: "https://leetcode.cn/problems/maximum-product-subarray/",
				},
				{
					id: "416",
					title: "416. 分割等和子集",
					meta: "中等 · 数组 / 动态规划 /  / ",
					url: "https://leetcode.cn/problems/partition-equal-subset-sum/",
				},
				{
					id: "32",
					title: "32. 最长有效括号",
					meta: "困难 · 栈 / 字符串 / 动态规划 / ",
					url: "https://leetcode.cn/problems/longest-valid-parentheses/",
				},
			],
		},
		{
			id: "16",
			title: "多维动态规划",
			sections: [
				{
					id: "62",
					title: "62. 不同路径",
					meta: "中等 · 数学 / 动态规划 / 组合数学",
					url: "https://leetcode.cn/problems/unique-paths/",
				},
				{
					id: "64",
					title: "64. 最小路径和",
					meta: "中等 · 数组 / 动态规划 / 矩阵",
					url: "https://leetcode.cn/problems/minimum-path-sum/",
				},
				{
					id: "5",
					title: "5. 最长回文子串",
					meta: "中等 · 双指针 / 字符串 / 动态规划 / ",
					url: "https://leetcode.cn/problems/longest-palindromic-substring/",
				},
				{
					id: "1143",
					title: "1143. 最长公共子序列",
					meta: "中等 · 字符串 / 动态规划 / ",
					url: "https://leetcode.cn/problems/longest-common-subsequence/",
				},
				{
					id: "72",
					title: "72. 编辑距离",
					meta: "中等 · 字符串 / 动态规划",
					url: "https://leetcode.cn/problems/edit-distance/",
				},
			],
		},
		{
			id: "17",
			title: "技巧",
			sections: [
				{
					id: "136",
					title: "136. 只出现一次的数字",
					meta: "简单 · 位运算 / 数组",
					url: "https://leetcode.cn/problems/single-number/",
				},
				{
					id: "169",
					title: "169. 多数元素",
					meta: "简单 · 数组 / 哈希表 / 分治 / 计数 / 排序 / ",
					url: "https://leetcode.cn/problems/majority-element/",
				},
				{
					id: "75",
					title: "75. 颜色分类",
					meta: "中等 · 数组 / 双指针 /  / 排序 / ",
					url: "https://leetcode.cn/problems/sort-colors/",
				},
				{
					id: "31",
					title: "31. 下一个排列",
					meta: "中等 · 数组 / 双指针",
					url: "https://leetcode.cn/problems/next-permutation/",
				},
				{
					id: "287",
					title: "287. 寻找重复数",
					meta: "中等 · 位运算 / 数组 / 双指针 / 二分查找 /  / ",
					url: "https://leetcode.cn/problems/find-the-duplicate-number/",
				},
			],
		},
	],
};
