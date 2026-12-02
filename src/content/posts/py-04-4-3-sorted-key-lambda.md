---
title: "介绍这段代码以及 sorted() 函数"
published: 2026-12-01T15:58:22
description: "sorted() 的 key 与 reverse 参数、稳定排序的含义，以及它和 list.sort() 的关键区别：改谁、返回什么、谁能用、额外开多少内存、传参会不会改到调用方。"
image: ''
tags: ["sorted", "sort", "排序", "key", "lambda", "原地"]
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

## sorted() vs list.sort()：到底改的是谁

这是最容易踩的坑。一句话记住：

- `sorted(nums)` 返回**一个新列表**，原列表原样不动；
- `nums.sort()` 把**原列表就地排好**，返回 `None`。

```python
nums = [3, 1, 2]

a = sorted(nums)      # a = [1, 2, 3]，nums 仍然是 [3, 1, 2]
b = nums.sort()       # b = None，nums 已经被改成 [1, 2, 3]
```

### 五个维度对照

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

所以想直接传 `abs` 必须写成 `key=abs`，写成 `sort(abs)` 会报 `TypeError: sort() takes no positional arguments`。

### 坑一：`b = nums.sort()` 会把变量变成 `None`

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

### 坑二：原地修改会改到函数调用方的列表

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

所以写工具函数、被别人调用的库函数时，想「不动入参」就该用 `sorted()`。

### 坑三：只有 `list` 有 `.sort()`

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

### 内存：为什么算法题里偏爱 `nums.sort()`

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

### 选哪个：三句话判据

- **原列表还要用**——比如还要按另一套规则再排一次，或者别处也引用着它——用 `sorted()`；
- **原列表确定不要了，只想省一次拷贝**——用 `.sort()`；
- **排序后要按下标访问同一批数据**（算法题里的常态）——必须保证**整个程序都在用同一个已排序的列表**。写 `nums = sorted(nums)` 或 `nums.sort()` 都对，但绝不能写 `sorted(nums)` 却不接返回值、后面还继续用原来的 `nums`——那样拿到的还是没排过的数据。

最后这条是 [15. 三数之和](../lc-02-15-three-sum/) 典型错误的来源：那题排序后要靠 `nums[i+1]`、`nums[-1]`、`nums[j]` 这些下标做夹逼和剪枝，只要有一处还在用未排序的原列表，结果就会**静默地算错而不报错**。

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
