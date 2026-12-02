---
title: "set() 是什么？集合的去重、运算与那些容易踩的坑"
published: 2026-12-02T16:18:24
description: "set 按值去重、成员唯一，是 dict 的「只有键」形态。讲清去重规则、可哈希要求、集合运算、增删方法、顺序不保证的原因，以及它和 list 判定的性能差距。"
image: ''
tags: ["set", "集合", "去重", "哈希表", "推导式"]
category: "数据结构"
module: "python"
chapter: "05"
chapterTitle: "数据结构"
section: "5.4"
sectionTitle: "集合 set"
draft: false
lang: ''
---

`set`（集合）是 Python 的四种内置容器之一，特点是：**成员唯一、按值去重、查找极快、但没有顺序保证**。

一句话概括它是什么：

> **`set` 就是 `dict` 的「只有键」形态。**

哈希表底层的机制（为什么查键是均摊 O(1)、键为什么必须可哈希、开放寻址怎么工作）见 [什么是哈希表？](../py-05-5-3-hash-table/)。本文只讲 `set` 自己。

## 一、去重：按**值**去重，不是按对象身份

这是 `set` 最基本也最容易误解的性质。

```python
>>> nums = [1, 1, 2, 3, 3, 3, 4]
>>> set(nums)
{1, 2, 3, 4}
>>> len(nums), len(set(nums))
(7, 4)
```

7 个元素变 4 个——因为只有 4 个**不同的值**。

### 「按值」意味着什么

判断两个元素是不是同一个，看的是 `==` 和哈希值，不是 `is`（对象身份）：

```python
>>> a = "abc"
>>> b = "".join(["a", "b", "c"])
>>> a is b        # False —— 两个不同的对象
>>> a == b        # True  —— 值相同
>>> set([a, b])   # {'abc'} —— 合并成一个
```

字符串驻留（interning）让 `"abc"` 字面量常常是同一个对象，但**不能依赖这一点**。`set` 的去重永远按值走。

### 等值但类型不同，也会合并

```python
>>> set([1, 1.0, True])
{1}
```

因为 `1 == 1.0 == True`，三者的哈希值也相同。这是 Python 的一致性设计：哈希容器里，「相等」意味着「同一个成员」。

### 反过来，不哈希的放不进去

```python
>>> set([[1, 2]])
TypeError: unhashable type: 'list'
>>> set([{1: 2}])
TypeError: unhashable type: 'dict'
```

`set` 内部用哈希表，所以它的元素**必须可哈希**。可哈希的类型：`int`、`float`、`str`、`bytes`、`tuple`（元素也要可哈希）、`frozenset`。

不可哈希的：`list`、`dict`、`set` 本身。

想把这些塞进 `set`，得先转成可哈希的形式：

```python
>>> set([tuple([1, 2])])
{(1, 2)}
>>> set([frozenset([1, 2])])
{frozenset({1, 2})}
```

## 二、遍历 `set` 时每个元素恰好出现一次

这是**集合的定义性质**，不是 `for` 的特殊行为。`set` 里不存在重复成员，所以遍历时每个值天然只出现一次：

```python
>>> nums = [1, 1, 2, 3, 3, 3, 4]
>>> cnt = {}
>>> for x in set(nums):
...     cnt[x] = cnt.get(x, 0) + 1
>>> cnt
{1: 1, 2: 1, 3: 1, 4: 1}      # 每个都是 1
```

对比遍历原 list：

```python
>>> cnt2 = {}
>>> for x in nums:
...     cnt2[x] = cnt2.get(x, 0) + 1
>>> cnt2
{1: 2, 2: 1, 3: 3, 4: 1}      # 1 出现 2 次，3 出现 3 次
```

所以 `for x in set(nums)` 遍历的是**去重后的不同值**，`for x in nums` 遍历的是**原始元素**。代码里写哪个，就走哪一套。

这个性质在算法里非常有用。站内 [128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) 就是靠它：外层遍历 `set` 保证每条连续链的**起点只被处理一次**，内层 `while` 就不会把整条链重复重跑。

## 三、集合运算

`set` 支持四个运算符，每个都有方法形式和「就地修改」版本。

设 `A = {1, 2, 3}`、`B = {2, 3, 4}`：

| 运算 | 运算符 | 方法 | 结果 | 含义 |
|---|---|---|---|---|
| 并集 | `A \| B` | `A.union(B)` | `{1, 2, 3, 4}` | 两边合起来 |
| 交集 | `A & B` | `A.intersection(B)` | `{2, 3}` | 两边都有 |
| 差集 | `A - B` | `A.difference(B)` | `{1}` | 只在 A 里 |
| 对称差 | `A ^ B` | `A.symmetric_difference(B)` | `{1, 4}` | 只在一边（不在另一边） |

比较运算：

```python
>>> A = {1, 2, 3}
>>> A <= {1, 2, 3, 4}     # True  —— 子集
>>> A >= {1, 2}          # True  —— 超集
>>> A.isdisjoint({7, 8})  # True  —— 完全不相交
```

### 就地版本会**返回 None**

这是最容易踩的坑之一：

```python
>>> C = {1, 2, 3}
>>> C.update({4})
>>> C
{1, 2, 3, 4}
```

看起来对。但如果这样写：

```python
>>> D = {1, 2, 3}
>>> D = D.intersection_update({2, 3, 4})
>>> D
None          # ❌ 把集合覆盖成了 None
```

因为 `intersection_update` 是**原地修改**并返回 `None`，不是返回新集合。要拿到结果，用 `D.intersection({2, 3, 4})`（返回新集合），或者别写 `D = `。

四个就地版本实测（都返回 `None`，都正确修改了原集合）：

```text
C.update({4})                    -> None   C = {1, 2, 3, 4}
D.intersection_update({2,3,4})    -> None   D = {2, 3}
E.difference_update({2})         -> None   E = {1, 3}
F.symmetric_difference_update({3,4}) -> None  F = {1, 2, 4}
```

**判断有没有变、变了没有**：直接用 `in` 更快也更清楚，不必绕集合运算。

## 四、增删方法

| 方法 | 作用 | 元素不存在时 |
|---|---|---|
| `add(x)` | 加入一个元素 | 什么都不做（**幂等**） |
| `update(可迭代对象)` | 把对方的元素**全部摊开**加进来 | — |
| `discard(x)` | 按值删一个 | **静默忽略**，不报错 |
| `remove(x)` | 按值删一个 | 抛 `KeyError` |
| `pop()` | 弹出**任意一个**元素并返回它 | 空集合抛 `KeyError` |
| `clear()` | 清空 | — |

### `add` 是幂等的

```python
>>> s = {1, 2, 3}
>>> s.add(4)
>>> s
{1, 2, 3, 4}
>>> s.add(4)      # 再加一次
>>> s
{1, 2, 3, 4}    # 没有任何变化
```

这正是 `set` 成员唯一的直接体现——「加一个已经在里面的东西」等于什么都没做。

### `discard` 与 `remove` 的区别

```python
>>> s = {1, 2, 3}
>>> s.discard(99)
>>> s
{1, 2, 3}          # 不报错
```

```python
>>> s = {1, 2, 3}
>>> s.remove(99)
KeyError: 99       # 报错
```

选哪个：知道元素一定存在、想让「不存在」立刻暴露成 bug，用 `remove`；只是「尽力删掉」，用 `discard`。

### `pop()` 弹的是**任意一个**

```python
>>> s = {1, 2, 3}
>>> s.pop()
1
>>> s
{2, 3}
```

**它弹出的不一定是最后加入的那个**——因为 `set` 没有顺序保证（见下一节）。想按顺序弹，得先 `sorted` 成 list。

### 增删改类方法一律返回 `None`

和 list 的 `append` / `remove` / `pop` 是同一个约定（`pop` 是例外，它返回被删的元素）。所以：

```python
>>> s = {1, 2, 3}
>>> s = s.add(4)
>>> s
None      # ❌ 集合被覆盖成 None
```

`add`、`update`、`discard`、`remove`、`clear` 都要**原地改、不赋值**。

## 五、顺序：**不保证**插入顺序

```python
>>> list(set([5, 1, 9, 3]))
[1, 3, 5, 9]
>>> list(set(['pear', 'apple', 'fig']))
['fig', 'pear', 'apple']
```

对比 `dict` 的插入序保证：

```python
>>> list(dict.fromkeys([5, 1, 9, 3]))
[5, 1, 9, 3]      # dict 保序
```

### 顺序由**哈希值**决定，与插入顺序无关

这一点比「不保证插入顺序」更精确。同样三个字符串，换个插入顺序，`set` 的迭代结果完全一样：

```python
>>> list(set(['b', 'a', 'c']))
['c', 'a', 'b']
```

把插入顺序换成 `['c', 'b', 'a']`，迭代结果仍然是 `['c', 'a', 'b']`——**因为成员在哈希表里的位置由 `hash(值)` 决定，而不是它们被放进来的先后**。

用一批字符串做 200 次随机打乱插入，产出的迭代序列**只有 1 种**。

但要注意：这个「稳定」是**进程内**的。Python 默认开启字符串哈希随机化（`PYTHONHASHSEED` 未固定时每次启动都换一个种子），所以**跨进程可能不同**——本机两次运行 `list(set(['b','a','c']))` 分别得到 `['c','a','b']` 和 `['b','a','c']`。

结论不变：**不要依赖 `set` 的迭代顺序**，包括不要依赖它「恰好是升序」。

### 别被 `set(range(10))` 骗了

```python
>>> list(set(range(10)))
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]     # 看起来是升序！
```

这是**巧合**：小整数的 `hash(i) == i`，加上哈希表按下标寻址，布局恰好接近升序。换成字符串就露馅了：

```python
>>> list(set(['pear', 'apple', 'fig']))
['fig', 'pear', 'apple']    # 和插入顺序 ['pear','apple','fig'] 完全不同
```

**结论：`set` 的迭代顺序由哈希表布局决定，不可依赖。** 需要有序结果时：

```python
>>> sorted({3, 1, 2})
[1, 2, 3]              # sorted 返回 list
```

注意 `sorted()` 返回的是 **list** 不是 set。

### 这对算法意味着什么

起点判定这类**局部判断**与遍历顺序无关，所以顺序乱序完全无害。但「取第一个满足条件的元素」这类需求，在 `set` 上是不可靠的——必须先 `sorted` 或转成 list。

## 六、`set` 与 `dict` 的关系

`set` 内部就是一张哈希表，只是只存键不存值。所以：

```python
>>> set.__mro__
(<class 'set'>, <class 'object'>)
>>> dict.__mro__
(<class 'dict'>, <class 'object'>)
```

**`set` 和 `dict` 不是父子类**，但结构完全对应：

| | `set` | `dict` |
|---|---|---|
| 存什么 | 只有键 | 键 + 值 |
| 键唯一 | 是 | 是 |
| 加一个元素 | `add(x)` | `d[k] = v`（会**覆盖**） |
| 删一个 | `remove(x)` | `del d[k]` |
| 成员判定 | `x in s` | `k in d` |
| 有 `keys/values/items` | **没有** | 有 |
| 有 `get` | **没有** | 有 |

几个「没有」要特别注意：

```python
>>> hasattr(set, 'keys')
False
>>> hasattr(set, 'values')
False
>>> hasattr(set, 'items')
False
>>> hasattr(set, 'get')
False
>>> hasattr(set, 'add')
True
>>> hasattr(set, 'append')
False
```

**`set` 没有 `append`**——因为集合的元素无序、无位置，谈不上「末尾追加」。它有的是 `add`。这个对比很能说明问题：list 是**有序序列**（有序 + 可重复），set 是**无序集合**（无序 + 唯一）。

### 反向转换：`dict` → `set`

因为 `set` 就是「只有键的 dict」，所以从 dict 造 set 非常直接：

```python
>>> d = {'a': 1, 'b': 2}
>>> set(d)              # 直接 set(dict) 取的是键
{'a', 'b'}
>>> set(d.keys())       # {'a', 'b'}
>>> set(d.values())     # {1, 2}
>>> set(d.items())      # {('a', 1), ('b', 2)}  <- items 是元组，元组可哈希
```

`set(d.items())` 得到的是**元组集合**，不是「去掉值的键集合」——要键集合用 `set(d)` 或 `set(d.keys())`。

顺带：`d.keys()` 返回的是 `dict_keys` 视图对象（不是 list），但它和 set 支持集合运算：

```python
>>> d.keys() == {'a', 'b'}
True
```

`dict_keys` 的更多用法见 [什么是哈希表？](../py-05-5-3-hash-table/)。

顺带：`set` 支持 `in`、`len`、迭代，但**不支持下标和切片**：

```python
>>> s = {1, 2, 3}
>>> s[0]
TypeError: 'set' object is not subscriptable
>>> s[0:2]
TypeError: 'set' object is not subscriptable
```

## 七、性能：为什么 `set` 值得单独建一个类型

### 成员判定的差距

`x in list` 是线性扫描 O(n)，`x in set` 是哈希查找平均 O(1)：

| n | list 判定 | set 判定 | 倍数 |
|---|---|---|---|
| 2000 | 12.83 µs | 0.080 µs | 160× |
| 4000 | 26.03 µs | 0.097 µs | 268× |
| 8000 | 49.45 µs | 0.096 µs | **515×** |

注意 `set` 那一列几乎是**恒定的**——这正是哈希表的特征：数据量涨 4 倍，判定耗时不变。

### 求交集的差距更大

| n | `s1 & s2` | list 遍历筛选 | 倍数 |
|---|---|---|---|
| 2000 | 0.033 ms | 16.363 ms | 489× |
| 8000 | 0.134 ms | 421.980 ms | **3159×** |

`&` 是 C 层实现，直接在两个哈希表上走；而 list 版本是 `[x for x in l1 if x in l2]`，每个元素都要线性扫一遍 `l2`，是 O(n²)。

**这就是「把 list 转成 set」的通用套路**：任何「查存在性」密集的循环，先建一个 set 兜着。

## 八、集合推导式

`set` 支持推导式，写法和 list 推导式几乎一样，只是外层用 `{}`：

```python
>>> {x * x for x in range(6)}
{0, 1, 4, 9, 16, 25}
>>> {x % 3 for x in range(10)}
{0, 1, 2}
>>> {x for x in range(10) if x % 2 == 0}
{0, 2, 4, 6, 8}
```

**注意和 dict 推导式的区别**——看 `:` 在不在：

```python
{x * x for x in range(6)}       # set
{k: v for k, v in items}        # dict（有冒号和值）
```

推导式的完整用法见 [列表推导式](../py-05-5-5-list-comprehension/)。

## 九、`frozenset`：不可变版本

`frozenset` 是 `set` 的不可变对应物：

```python
>>> fs = frozenset([1, 2, 3])
>>> fs.add(4)
AttributeError: 'frozenset' object has no attribute 'add'
```

它有两个独特用途：

**一、可以作为 `dict` 的键**（`set` 不行，因为 `set` 不可哈希）：

```python
>>> {frozenset([1, 2, 3]): "value"}
{frozenset({1, 2, 3}): 'value'}
```

**二、可以作为 `set` 的元素**（`set` 自己不行）：

```python
>>> set([frozenset([1, 2])])
{frozenset({1, 2})}
```

注意 `frozenset` **不是** `set` 的子类：

```python
>>> issubclass(frozenset, set)
False
```

它是独立的类型，两者的集合运算也能混用，返回类型取决于**左边**那个：

```python
>>> {1, 2} & frozenset([2, 3])
{2}                        # 左是 set，返回 set
>>> frozenset([1, 2]) & {2, 3}
frozenset({2})             # 左是 frozenset，返回 frozenset
```

## 十、`set` 与 `Counter`：去重 vs 计数

`set` 是**有损**的——去重之后就拿不到出现次数了：

```python
>>> nums = [1, 1, 1, 2]
>>> set(nums)
{1, 2}              # 已经不知道 1 出现了 3 次
```

需要计数请用 `collections.Counter`：

```python
>>> from collections import Counter
>>> Counter(nums)
Counter({1: 3, 2: 1})
```

两者都是 `dict` 的近亲，用法却不同：

```python
>>> Counter([1, 1, 2])
Counter({1: 2, 2: 1})     # dict 子类，值是计数
>>> set([1, 1, 2])
{1, 2}                   # 只有成员
```

因为 `Counter` 是 `dict` 的子类，它可以直接和普通 dict 比较：

```python
>>> Counter([1, 1, 2]) == {1: 2, 2: 1}
True
```

但 `set` 和 `dict` 永远不相等，即使内容看着像：

```python
>>> set([1, 2]) == {1: 2}      # False —— 键值对和单个键不是一回事
False
```

顺带一个容易混的点（详见 [defaultdict() 是什么？collections 里的默认字典](../py-09-9-4-defaultdict/)）：

```python
>>> Counter()['x']
0
>>> len(Counter())       # 0 —— 不建键
```

```python
>>> d = defaultdict(int)
>>> d['x']
0
>>> len(d)               # 1 —— 建键了
```

`Counter` 访问不存在的键**不建键**，`defaultdict(int)` 会建。

## 十一、易错点清单

### 1. `set` 没有 `append`，只有 `add`

```python
s = {1, 2}
s.append(3)    # ❌ AttributeError
s.add(3)       # ✅
```

### 2. `set` 不支持下标和切片

`s[0]`、`s[0:2]` 都是 `TypeError: 'set' object is not subscriptable`。

### 3. 就地方法不能写成 `s = s.xxx(...)`

`update` / `intersection_update` / `difference_update` / `symmetric_difference_update` / `add` / `remove` / `discard` / `clear` 全都返回 `None`，赋回去就把集合弄没了。

### 4. 遍历 `set` 的顺序不是插入顺序

需要有序就 `sorted(s)`，拿到的是 list。

### 5. `set([1,2]) == [1,2]` 是 `False`

集合和列表永远不相等，即使内容一样：

```python
>>> set([1, 2]) == {1, 2}
True
>>> set([1, 2]) == [1, 2]
False
```

### 6. 空集合的判断

```python
>>> bool(set())
False
```

用 `if not s:` 判断空集，**不要**写 `if s == None:`——`set` 和 `None` 比较永远是 `False`，判断永远不成立。

### 7. 去重后想变回 list

```python
>>> list({1, 2, 3})
[1, 2, 3]
```

`list(set(...))` 是去重转 list 的标准写法，但**顺序不保证**；需要有序就 `sorted(set(...))`。

### 8. 元素必须可哈希

`list`、`dict`、`set` 不能放进 `set` 里，得先转 `tuple` 或 `frozenset`。

## 十二、什么时候该用 `set`

| 需求 | 用什么 |
|---|---|
| 需要重复、需要顺序、要按下标访问 | `list` |
| 需要「键 → 值」的映射 | `dict` |
| **只要「有没有」，且元素会重复** | **`set`** |
| 需要知道每个元素出现几次 | `Counter` |
| 需要「键 → 默认值」的映射 | `defaultdict` |

一句话：**「这个值存在吗？」——用 `set`；「这个值出现过几次？」——用 `Counter`。**

这个区分在刷题时尤其重要。站内 [128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) 用 `set` 是因为题目问「哪些数存在」；如果题目改成问「每个数出现了几次」，就该换 `Counter`。

## 相关知识点

- [什么是哈希表？](../py-05-5-3-hash-table/) —— `set` 底层的哈希机制：为什么查成员是均摊 O(1)，键为什么必须可哈希
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— `list` 的方法全表；对照着看 `set` 有 `add` 没有 `append` 的原因
- [列表推导式](../py-05-5-5-list-comprehension/) —— 推导式的三种形态：list / dict / set
- [defaultdict() 是什么？collections 里的默认字典](../py-09-9-4-defaultdict/) —— `collections` 家族：`Counter` 与 `defaultdict` 的建键行为差别
- [128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) —— `set` 在算法里的典型用法：成员唯一性如何换来摊还 O(n)
- [三种括号各自的角色](../py-02-2-5-bracket-roles/) —— `{}` 在 dict、set、集合推导式三种场景下的含义

## 参考

- 本文所有运行时结果均来自本机 Python 3.11.15 实测（含逐条方法返回值核对、判定与交集计时、错误类型确认）
