---
title: "为什么这两个 print 一个要缩进一个不要"
published: 2026-11-30T15:58:19
description: "缩进在 Python 里是语法，用来表示语句属于哪个代码块；顶格的 print 在循环外，只执行一次。"
image: ''
tags: ["缩进", "代码块", "for"]
category: "基础语法"
chapter: "02"
chapterTitle: "基础语法"
section: "2.4"
sectionTitle: "代码块与缩进"
draft: false
lang: ''
---

```python
for i in range(5):
    print(i, end=" ")
print()
```

因为 Python 用**缩进**来表示"哪些语句属于哪一层代码块"，而不是像 C/Java 那样用 `{}`。缩进不是装饰，是语法。

这两行的归属不同：

```python
for i in range(5):        # ← for 语句本身，顶格
    print(i, end=" ")     # ← 循环体，缩进 1 层，属于 for
print()                   # ← 顶格，不属于 for，循环结束后只执行一次
```

- 第一个 `print` **缩进** ⇒ 它在 for 的代码块里 ⇒ 循环执行 5 次
- 第二个 `print` **不缩进** ⇒ 它在 for 的外面 ⇒ 整个循环跑完后执行 1 次

输出结果：

```text
0 1 2 3 4 
```

第一行末尾那个 `end=" "` 让 5 个数字不换行、挤在同一行；第二个 `print()` 不带参数，等价于 `print("")`，作用是**换行收尾**，把光标推到下一行。

## 如果把第二个 print 也缩进进去

它就会变成循环体的一部分，每次迭代都执行一次，输出变成：

```text
0 1 2 3 4 
0 1 2 3 4 
0 1 2 3 4 
0 1 2 3 4 
0 1 2 3 4 
```

## 两个相关注意点

1. **缩进量必须一致**，同层级用 4 个空格（或 1 个 Tab）都行，但同一个文件里不能混用，混用会报 `TabError: inconsistent use of tabs and spaces in indentation`。
2. Python 允许**任意层数**的缩进（不像 C 固定 4 空格），但社区惯例是 4 空格一层，IDE 默认就是这么配的。

判断"要不要缩进"的简单方法：**看它是否要在循环/if 里重复执行**。需要重复 → 缩进；只做一次（收尾、汇总、打印结果）→ 顶格。
