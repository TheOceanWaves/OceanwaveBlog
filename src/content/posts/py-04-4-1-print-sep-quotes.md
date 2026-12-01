---
title: 'print(2025, "03", 18, sep=".") 为什么中间这个要加引号'
published: 2026-11-30T15:58:21
description: "03 前面带前导零，写成数字字面量在 Python 3 会直接报语法错误，加引号才是字符串。"
image: ''
tags: ["print", "字符串", "字面量"]
category: "常用内置函数与字符串"
chapter: "04"
chapterTitle: "常用内置函数与字符串"
section: "4.1"
sectionTitle: "print 与格式化"
draft: false
lang: ''
---

因为 `03` 前面有个 `0`，Python 会把它当成**数字**来解析，而不是文本。

**不加引号** `print(2025, 03, 18, sep=".")` → Python 3 直接报语法错误：

```text
SyntaxError: leading zeros in decimal integer literals are not permitted
```

（Python 2 里 `03` 是八进制字面量，等于 `3`，结果是 `2025.3.18`，前导零丢了）

**加引号** `"03"` 就是普通字符串，按字符原样保留，`sep="."` 把三个参数用点连起来 → 输出 `2025.03.18`。

所以引号的唯一作用就是**保住前导零**，让 `03` 仍然是两位月份，而不是数字 3。

## 更规范的做法

用格式化直接控制补零，不用手写引号：

```python
y, m, d = 2025, 3, 18
print(f"{y:04d}.{m:02d}.{d:02d}")   # 2025.03.18
```

`:02d` 表示按宽度 2 补零输出整数，这样无论输入的月份是 `3` 还是 `03` 都能正确排版。
