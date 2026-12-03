---
title: "append 是什么，还有哪些同类型方法"
published: 2026-12-01T15:58:23
description: "append 是列表的末尾添加方法，配套还有 insert/extend/remove/pop 等一整组修改类方法，且它们一律返回 None。"
image: ''
tags: ["append", "列表", "list"]
category: "数据结构"
chapter: "05"
chapterTitle: "数据结构"
section: "5.1"
sectionTitle: "列表 list"
draft: false
lang: ''
---

`append` 是**列表的"末尾添加"方法**：

```python
squares = []
squares.append(0)        # 加一个元素 0
squares.append(1)        # 再加一个 1
print(squares)           # [0, 1]
print(squares.append(9)) # None ← 注意，append 不返回任何东西
```

签名是 `list.append(x)`：**在列表末尾追加恰好一个元素**，无论这个元素是什么类型（数字、字符串、另一个列表都行），也**原地修改**列表、不返回新列表。

## 最容易搞混的一对：append vs extend

```python
a = [1, 2]
a.append([3, 4])   # [1, 2, [3, 4]]   ← 追加的是"那个列表本身"这一个元素
a.extend([3, 4])   # [1, 2, 3, 4]     ← 把里面的元素一个个摊开加进来
```

规则：**`append` 加一个元素，`extend` 加一堆元素。** 字符串同理：

```python
s = "ab"
s += "cd"          # "abcd"    （等价于 extend）
```

## 列表的修改类方法全表

### ① 添加

| 方法 | 作用 | 返回 |
|---|---|---|
| `append(x)` | 末尾加**一个**元素 | None |
| `insert(i, x)` | 在下标 `i` 之前插入一个元素 | None |
| `extend(可迭代对象)` | 末尾把对方元素**全部摊开**加进来 | None |

### ② 删除

| 方法 | 作用 | 注意 |
|---|---|---|
| `remove(x)` | 按**值**删第一个匹配的 | 找不到会抛 `ValueError` |
| `pop(i=-1)` | 按**下标**删并**返回**该元素 | 默认删最后一个；越界抛 `IndexError` |
| `clear()` | 清空整个列表 | None |

`remove` 和 `pop` 的区别是常考点：一个按值删（不知道位置），一个按下标删（能拿到被删的东西）。

```python
nums = [1, 2, 3, 2]
nums.remove(2)      # [1, 3, 2]   删了第一个 2
x = nums.pop()      # x = 2      弹出最后一个并拿到它
```

### ③ 查询

| 方法 | 作用 |
|---|---|
| `index(x)` | 返回第一个 `x` 的下标，找不到抛 `ValueError` |
| `count(x)` | 返回 `x` 出现的次数 |

### ④ 排序与反转

| 方法 | 作用 | 返回 |
|---|---|---|
| `sort(key=None, reverse=False)` | **原地**排序 | None |
| `reverse()` | **原地**反转 | None |
| `copy()` | 浅拷贝一份新列表 | 新列表 |

## 一个必须记住的规律

**凡是"修改"列表的方法，全部返回 `None`。** `append`、`insert`、`extend`、`remove`、`pop`、`clear`、`sort`、`reverse` 无一例外。

所以这两行天差地别：

```python
squares = squares.append(9)     # ❌ squares 变成 None
```

而 `sorted()`、`.copy()` 返回新列表——"改原对象"和"产新对象"是两种不同的风格：

```python
a = [3, 1, 2]
b = a.sort()          # b 是 None，a 已经被改成 [1, 2, 3]
c = sorted(a)         # c 是新列表，a 不变
```

`sort()` 和 `sorted()` 的完整对照——改谁、返回什么、谁能用、额外开多少内存、传参会不会改到调用方——见 [sorted(nums) 与 nums.sort() 的区别](../py-04-4-3-sorted-vs-sort/)。

这份清单里的 `pop` 还能当栈用：`append` 进、`pop` 出，就得到一个后进先出的栈，[42. 接雨水](../lc-02-42-trapping-rain-water/) 的单调栈解法正是这么写的。

## 其他类型里"类似"的方法

不同数据结构有各自的"添加"方式，别混用：

| 类型 | 加东西的方法 | 说明 |
|---|---|---|
| `list` | `append` / `extend` / `insert` | 有顺序，能插中间 |
| `set` | `add(x)` | **无序、不能重复**，没有 insert/append |
| `dict` | `d[key] = value` | 没有 append，直接赋值键 |
| `str` | `s += "x"` 或 `"".join(...)` | 字符串不可变，"追加"是造新的 |
| `collections.deque` | `append` / `appendleft` / `popleft` | 双端队列，队列/栈场景比 list 高效 |

```python
s = {1, 2}
s.add(3)            # {1, 2, 3}
s.append(3)         # ❌ AttributeError: 'set' object has no attribute 'append'
```

## 怎么自己查

Python 自带"说明书"，不用背：

```python
dir(list)              # 列出 list 所有方法名
help(list.append)      # 看某个方法的详细文档和签名
```

`dir()` 和 `help()` 是 Python 新手最该早点用起来的两个函数——内置函数的说明全在里面，比搜索引擎准。

---

## 相关知识点

- [前缀与后缀分解：这一族数组辅助写法有哪些坑](../py-05-5-1-prefix-suffix-decomposition/) —— 同小节：用列表建辅助数组（前后缀最大值、前缀和、差分数组）时的种子、方向、边界与初值
- [42. 接雨水](../lc-02-42-trapping-rain-water/) —— 本篇提到的「`append` / `pop` 当栈用」的出处
- [列表推导式：怎么用一行替代循环加 append](../py-05-5-5-list-comprehension/) —— 把「循环 + `append`」写成一行

## 参考

本文所有运行结果与报错文案均来自本机 Python 3.11.15 实测。
