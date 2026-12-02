---
title: "sorted(nums) 与 nums.sort() 的区别"
published: 2026-12-02T21:14:23
description: "sorted() 返回新列表、原列表不动；nums.sort() 原地排序、返回 None。改谁、返回什么、谁能用、额外开多少内存、传参会不会改到调用方，五个维度一次讲清。"
image: ''
tags: ["sorted", "sort", "原地", "列表", "内存"]
category: "常用内置函数与字符串"
module: "python"
chapter: "04"
chapterTitle: "常用内置函数与字符串"
section: "4.3"
sectionTitle: "排序 sorted 与 key"
draft: false
lang: ''
---

每次写排序代码都要先停一下想：`sorted(nums)` 和 `nums.sort()` 到底该用哪个？

最常见的误解是「`nums.sort()` 是把 `nums` 排序后作为新 `nums`」——听起来像是「排完另存一份」。**不是的**：`nums.sort()` 改的就是 `nums` 自己，而且**返回 `None`**。

```python
nums = [3, 1, 2]

a = sorted(nums)      # a = [1, 2, 3]，nums 仍然是 [3, 1, 2]
b = nums.sort()       # b = None，nums 已经被改成 [1, 2, 3]
```

一句话记住：

- `sorted(nums)` 返回**一个新列表**，原列表原样不动；
- `nums.sort()` 把**原列表就地排好**，返回 `None`。

## 五个维度对照

| | `sorted(iterable)` | `list.sort()` |
|---|---|---|
| 改谁 | 不改原对象，返回**新**列表 | **原地**改这个列表自己 |
| 返回值 | 排好的列表 | `None` |
| 能吃谁 | 任何可迭代对象 | 只有 `list` |
| 额外内存 | 多开一个 n 元素的新列表 | 不留新列表 |
| `key` / `reverse` | 都支持 | 都支持 |

两者的参数签名几乎一样，`key` 和 `reverse` 都是**只能用关键字传参**的：

```text
list.sort 签名: (self, /, *, key=None, reverse=False)
sorted 签名: (iterable, /, *, key=None, reverse=False)
```

所以想直接传 `abs` 必须写成 `key=abs`，写成 `sort(abs)` 会报 `TypeError: sort() takes no positional arguments`。`key` 和 `reverse` 的详细用法（以及稳定排序、`reverse=True` 也保持稳定这些细节）见 [介绍这段代码以及 sorted() 函数](../py-04-4-3-sorted-key-lambda/)。

## 坑一：`b = nums.sort()` 会把变量变成 `None`

```python
nums = [3, 1, 2]
nums = nums.sort()
print(nums)      # None
```

实测输出：

```text
nums.sort() 返回值 = None | 类型: NoneType
排序后原列表 = [1, 2, 3]
a = a.sort() 之后 a = None
```

这是「凡是修改列表的方法都返回 `None`」这条规律的一个实例——`append`、`insert`、`extend`、`remove`、`pop`、`clear`、`sort`、`reverse` 无一例外，见 [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/)。

## 坑二：原地修改会改到函数调用方的列表

```python
def f_inplace(x):
    x.sort()
    return x


def f_new(x):
    return sorted(x)


d1 = [3, 1, 2]
d2 = [3, 1, 2]
f_inplace(d1)
f_new(d2)
print(d1, d2)
```

实测输出：

```text
f_inplace 后外部 d1 = [1, 2, 3] | f_new 后外部 d2 = [3, 1, 2]
```

`f_inplace` 把调用方的 `d1` 也改了——传进函数的是**同一个列表对象**，不是拷贝。`f_new` 用 `sorted()` 产出新列表，调用方的 `d2` 毫发无损。

所以写工具函数、被别人调用的库函数时，想「不动入参」就该用 `sorted()`。这条坑比上一条隐蔽得多，因为它**不报错**：`f_inplace` 照常返回排好的列表，只是顺手把别人的数据也改了。

## 坑三：只有 `list` 有 `.sort()`

实测各类型的表现：

```text
  list 有 .sort():  True | .sort() -> 排序成功 | sorted() -> [1, 3]
 tuple 有 .sort(): False | .sort() -> AttributeError: 'tuple' object has no attribute 'sort' | sorted() -> [1, 3]
   set 有 .sort(): False | .sort() -> AttributeError: 'set' object has no attribute 'sort' | sorted() -> [1, 3]
  dict 有 .sort(): False | .sort() -> AttributeError: 'dict' object has no attribute 'sort' | sorted() -> ['a', 'b']
   str 有 .sort(): False | .sort() -> AttributeError: 'str' object has no attribute 'sort' | sorted() -> ['a', 'b', 'c']
```

`tuple`、`str` 不可变，本来就不该有原地修改；`set` 的遍历顺序由哈希值决定（不是插入顺序），`dict` 在 Python 3.7+ 虽然保留键的插入顺序，但那是「键的顺序」而不是一个可排序的序列——它们要排序只能走 `sorted()`。

`set` 和 `dict` 用 `sorted()` 时排的是**键**：

```text
sorted(d) = ['a', 'b', 'c']
d 本身的键顺序 = ['b', 'a', 'c']
```

要按值排，得用 `sorted(d.items(), key=lambda kv: kv[1])`。

## 内存：为什么算法题里偏爱 `nums.sort()`

`list.sort()` 不留新列表，`sorted()` 要多开一个 n 元素的新列表。用 `tracemalloc` 量 `n = 200000` 的随机列表：

```text
sorted(base)      结束   1562.5 KB | 峰值   2343.7 KB
work.sort()       结束      0.0 KB | 峰值    781.2 KB
```

一个列表的指针空间是 `200000 × 8 = 1562.5 KB`。于是：

- `sorted()` 的峰值 = 1562.5（新列表）+ 781.2（TimSort 归并用的临时缓冲）= **2343.7 KB**，排完新列表还活着；
- `list.sort()` 的峰值 = **781.2 KB**，就是那份归并临时缓冲（正好 n/2 个指针），排完立刻释放。

这就是「原地排序」说法的出处。严格讲 TimSort 的临时空间是 O(n) 而不是 O(1)，但常数只有一半，而且**不会多留一个和原列表一样大的新列表**。

（测这个要用**随机顺序**的数据：逆序输入会被 TimSort 直接识别成一个降序 run、内部就地翻转，连归并都不触发，临时缓冲分配量是 0，量不出差别。）

## 选哪个：三句话判据

- **原列表还要用**——比如还要按另一套规则再排一次，或者别处也引用着它——用 `sorted()`；
- **原列表确定不要了，只想省一次拷贝**——用 `.sort()`；
- **排序后要按下标访问同一批数据**（算法题里的常态）——必须保证**整个程序都在用同一个已排序的列表**。写 `nums = sorted(nums)` 或 `nums.sort()` 都对，但绝不能写 `sorted(nums)` 却不接返回值、后面还继续用原来的 `nums`——那样拿到的还是没排过的数据。

最后一条是 [15. 三数之和](../lc-02-15-three-sum/) 典型错误的来源：那题排序后要靠 `nums[i+1]`、`nums[-1]`、`nums[j]` 这些下标做夹逼和剪枝，只要有一处还在用未排序的原列表，结果就会**静默地算错而不报错**。

## 相关知识点

- [介绍这段代码以及 sorted() 函数](../py-04-4-3-sorted-key-lambda/) —— 同属 4.3 小节：`key` / `reverse` 的用法、稳定排序、`operator` 模块
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— 列表的修改类方法全表，以及「它们一律返回 `None`」这条规律
- [15. 三数之和](../lc-02-15-three-sum/) —— 算法题里「排序后按下标访问」的真实用例

## 参考

- 本文所有运行时结果均来自本机 Python 3.11.15 实测（含返回值类型、传参副作用、各类型可用性对照、tracemalloc 内存峰值）
