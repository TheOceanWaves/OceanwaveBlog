---
title: "介绍这段代码以及 sorted() 函数"
published: 2026-12-01T15:58:22
description: "sorted() 的 key 与 reverse 参数、稳定排序的含义，以及它和 list.sort() 的区别。"
image: ''
tags: ["sorted", "排序", "key", "lambda"]
category: "常用内置函数与字符串"
chapter: "04"
chapterTitle: "常用内置函数与字符串"
section: "4.3"
sectionTitle: "排序 sorted 与 key"
draft: false
lang: ''
---

```python
# 一组学生，每个人是 (姓名, 成绩) 的元组
students = [("Alice", 88), ("Bob", 95), ("Charlie", 72), ("Diana", 91)]

# 按成绩从高到低排序
# key 参数告诉 sorted 用什么规则排序
# lambda x: x[1] 表示取每个元组的第二个元素（成绩）
ranked = sorted(students, key=lambda x: x[1], reverse=True)
print(ranked)

# 按姓名长度排序
by_name_len = sorted(students, key=lambda x: len(x[0]))
print(by_name_len)

# 对普通列表也行：按绝对值排序
nums = [-3, 1, -4, 1, 5, -9, 2, -6]
sorted_nums = sorted(nums, key=lambda x: abs(x))
print(sorted_nums)
```

这是一段演示**自定义排序**的代码，核心是 `sorted()` 的 `key` 参数。实际输出：

```text
[('Bob', 95), ('Diana', 91), ('Alice', 88), ('Charlie', 72)]
[('Bob', 95), ('Alice', 88), ('Diana', 91), ('Charlie', 72)]
[1, 1, 2, -3, -4, 5, -6, -9]
```

## sorted() 的完整签名

```python
sorted(iterable, /, *, key=None, reverse=False)
```

| 参数 | 作用 |
|---|---|
| `iterable` | 任何可迭代对象：列表、元组、字符串、字典（排 key）、集合、生成器 |
| `key` | **函数**。对每个元素调用一次，用返回值作为排序依据 |
| `reverse` | `True` 表示降序，默认 `False` 升序 |

`key` 是关键词参数，`/` 表示 `iterable` 只能用位置传参。

## key 参数到底在做什么

`key=lambda x: x[1]` 是 Python 的**匿名函数**写法，等价于：

```python
def 取成绩(学生):
    return 学生[1]

ranked = sorted(students, key=取成绩, reverse=True)
```

它的工作方式是：**不比较元素本身，只比较 key 的返回值**。

```text
元素 ('Alice', 88)  →  key 调用 → 88
元素 ('Bob', 95)    →  key 调用 → 95
...
然后对 88, 95, 72, 91 这组数字排序，再把原元素按这个顺序摆回去
```

几个关键推论：

- **给了 `key` 之后，元组本身从不被比较**。如果两个元组的成绩一样，Python 不会退回去比较姓名。
- **不给 `key` 的话**，元组会按元素逐个比较（先比姓名，姓名相同再比成绩），所以 `sorted(students)` 得到的是按字母序。

`x[1]` 是元组下标：第 0 项是姓名，第 1 项是成绩。`x[-1]` 也等于成绩（负数下标取末尾）。

## 第三个例子的关键陷阱

`key=lambda x: abs(x)` 排出来是 `[1, 1, 2, -3, -4, 5, -6, -9]`——注意 **`-6` 排在 `5` 后面**，因为 `abs(-6) = 6 > abs(5) = 5`。按绝对值排序和按数值排序是两回事：

```python
sorted(nums)                      # [-9, -6, -4, -3, 1, 1, 2, 5]
sorted(nums, key=abs)             # [1, 1, 2, -3, -4, 5, -6, -9]
```

另外 `abs` 是内置函数，可以直接传，不用包一层 lambda：

```python
sorted(nums, key=abs)             # 和 key=lambda x: abs(x) 完全等价
```

## 稳定性：为什么 Alice 在 Diana 前面

第二个例子里 Alice 和 Diana 的姓名长度都是 5，但 Alice 排在前面。原因是 **Python 的排序是稳定的（stable sort）**：当两个元素的 key 相等时，它们**保持原有的相对顺序**。原列表里 Alice 在 Diana 前面，所以排完还在前面。

（Python 用的是 Timsort，稳定是语言规范里明确保证的，不只是实现细节。）

顺带一个高级细节：`reverse=True` **也保持稳定性**——它不会把升序结果整个翻转过来。所以下面两种写法结果不同：

```python
sorted(students, key=lambda x: x[1], reverse=True)      # 稳定
sorted(students, key=lambda x: x[1])[::-1]               # 不稳定：成绩相同的会颠倒
```

## sorted() vs list.sort()

这是最容易踩的坑：

```python
sorted(students)        # 返回新列表，原列表不变
students.sort()         # 原地排序，返回 None！
```

所以这两种写法结果完全不同：

```python
ranked = sorted(students, key=...)     # ✅ ranked 是排好的列表
ranked = students.sort(key=...)        # ❌ ranked 变成 None
```

选哪个：需要保留原顺序（比如还要按另一套规则再排一次）用 `sorted()`；确定原列表不要了就用 `.sort()`，省一次拷贝。

## 常用扩展

**按多个字段排序**——用元组作 key，按位置优先级依次比较：

```python
# 先按成绩降序，成绩相同再按姓名升序
ranked = sorted(students, key=lambda x: (-x[1], x[0]))
```

**用 operator 模块代替 lambda**——更快也更直观：

```python
import operator
sorted(students, key=operator.itemgetter(1))   # 等价于 key=lambda x: x[1]
sorted(students, key=operator.itemgetter(0, 1)) # 先比姓名再比成绩
```

**排序字典的键值对**：

```python
scores = {"小明": 90, "小红": 85, "小刚": 95}
sorted(scores.items(), key=lambda kv: kv[1], reverse=True)
# [('小刚', 95), ('小明', 90), ('小红', 85)]
```

**sorted() 也能直接排字符串**（按字符的 Unicode 码点）：

```python
sorted("dcba")        # ['a', 'b', 'c', 'd']
```

## 复杂度

TimSort 最坏 O(n log n)，空间 O(n)（`sorted()` 要开新列表）。而且它是**自适应**的——输入已经接近有序时会退化成 O(n)，这就是为什么"几乎有序的大列表"排序特别快。
