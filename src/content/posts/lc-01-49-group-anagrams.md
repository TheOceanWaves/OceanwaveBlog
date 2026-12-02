---
title: "49. 字母异位词分组"
published: 2026-12-02T13:52:16
description: "给每个字符串算一个「规范签名」，再按签名分桶进哈希表：互为异位词的串签名必然相同，于是分组从两两比较变成了一次哈希查找。"
image: ''
tags: ["哈希表", "字符串", "排序", "defaultdict"]
category: "哈希"
module: "leetcode"
chapter: "01"
chapterTitle: "哈希"
section: "49"
sectionTitle: "49. 字母异位词分组"
draft: false
lang: ''
---

## 题目

给定一个字符串数组 `strs`，把其中的**字母异位词**（anagram）组合在一起。可以按任意顺序返回结果列表。

- 字母异位词：由相同字母（含重复次数）以不同顺序重排得到的字符串
- 约束：`1 <= strs.length <= 10^4`，`0 <= strs[i].length <= 100`，`strs[i]` 只含小写字母

```text
输入：strs = ["eat", "tea", "tan", "ate", "nat", "bat"]
官方输出：[["bat"],["nat","tan"],["ate","eat","tea"]]
说明：eat / tea / ate 互为异位词；tan / nat 互为异位词；bat 自己一组
```

本章的上一题 [1. 两数之和](../lc-01-1-two-sum/) 是「哈希表查存在性」，这一题是「哈希表做分桶」——同一个数据结构，两种用法。本文题解思路参考灵茶山艾府的[《哈希表分组简洁写法（Python）》](https://leetcode.cn/problems/group-anagrams/solutions/2718519/ha-xi-biao-fen-zu-jian-ji-xie-fa-pythonj-1ukv/)。

## 一、先看朴素思路：两两比较

最直接的想法：任意取两个字符串，判断它们是不是异位词；是就归到同一组。

判断「两个串是否互为异位词」有两种方式：

- 把两边排序后比较，代价 `O(k log k)`；
- 用 26 个字母的计数逐个比较，代价 `O(k)`。

但分组本身要遍历所有字符串对，一共 `C(n, 2)` 次比较，每次比较至少 `O(k)`，于是总代价是 **`O(n²·k)`**。

代入题目约束：`n = 10^4`、`k = 100`，字符串对数 `C(10^4, 2) ≈ 5×10^7`，每对至少 `O(k) = 100` 次字符操作——量级在 **50 亿次字符操作**上下，远超时限。

朴素思路真正的浪费不在「比较一次很贵」，而在于——**它做了大量重复的比较**。同一个字符串被拿去和所有其他串比了一遍，和其中 10 个串同组的比较结果被重复算了 10 次。

那么问题就变成：

> 能不能**不比较**就知道两个字符串属于同一组？

如果能给每个字符串贴上一个「标签」，并且保证**同一组的标签必然相同、不同组的标签必然不同**，那分组就退化成「按标签归堆」，每对串一次都不用比了。

这个标签就是**规范签名（canonical signature）**。

## 二、核心性质：互为异位词 ⟺ 排序后完全相同

**定理**：字符串 `s` 与 `t` 互为异位词，当且仅当 `sorted(s) == sorted(t)`。

这是一个**充要条件**，两个方向都要成立：

**（⇒ 必要性）** 若 `s` 与 `t` 互为异位词，说明它们每种字母出现的**次数完全相同**。排序是一个确定性的重排过程：把相同的字符集合按固定顺序排出来，次数相同就意味着排序结果的每个位置上字符都相同，所以 `sorted(s) == sorted(t)`。

**（⇐ 充分性）** 若 `sorted(s) == sorted(t)`，说明排序后逐位置字符相同，那么两串中每种字母的个数必然一致。字母种类与个数都一致、只是摆放顺序不同，那它们就是异位词。

> 关键在于「排序后的字符串」精确编码了「每种字母的计数」这个多重集信息——两个多重集相等，当且仅当它们唯一的规范排序形式相等。

于是：

```text
同组 ⟺ 签名相同 ⟺ 排序后一样
```

这就给了我们那个「标签」。

本机用 2 万组随机字符串对验证过这个等价关系，没有出现反例。

## 三、签名为什么必须 `join` 成字符串

`sorted('eat')` 的结果是 `['a', 'e', 't']`——一个 **list**。而 **list 不可哈希，不能当 dict 的键**：

```python
>>> {[1, 2]: 'x'}
TypeError: unhashable type: 'list'
```

而 `str` 可哈希、且不可变，正好适合当键。所以必须把字符列表拼回字符串：

```python
sorted_s = ''.join(sorted(s))   # 'eat' -> 'aet'
```

`join` 的作用就是「用空串当分隔符，把字符列表拼成一个新的字符串」。这一行同时做了两件事：**算出签名**（排序）+ **把签名变成可哈希的类型**（join）。

（另一个等价选择是 `tuple(sorted(s))`——tuple 是可哈希的，效果一样。）

## 四、为什么用哈希表：分组 = 按 key 分桶

分组这件事，本质就是「**key 相同的元素塞进同一个桶**」。而字典天生就是这个结构：

```text
键（key）  →  值（value）
'aet'      →  ['eat', 'tea', 'ate']
'ant'      →  ['tan', 'nat']
'abt'      →  ['bat']
```

键是签名，值是一个装着该组所有字符串的 **list**。

把它和同章的上一题放一起对比，能看清「一对一」和「一对多」的区别：

| | [1. 两数之和](../lc-01-1-two-sum/) | 49. 字母异位词分组 |
|---|---|---|
| 键（key） | 数值 `need = target - x` | 字符串签名 `''.join(sorted(s))` |
| 值（value） | 一个下标 `int` | 一组字符串 `list` |
| 映射关系 | **一对一**：一个值只对应一个下标 | **一对多**：一个签名对应多个串 |
| 写入方式 | `seen[x] = i`（**覆盖**） | `d[k].append(s)`（**追加**） |

上一题里我们不需要「桶」——因为每个数值最多只会有一个搭档，存进去覆盖就行。这题天然需要「桶」：同一个签名下面要累积好几个字符串，所以值必须是 list，写入方式也必须是 `append` 而不是赋值。

字典底层的哈希机制（为什么查键是均摊 `O(1)`、键为什么必须可哈希）见 [什么是哈希表？](../py-05-5-3-hash-table/)。

## 五、写法一逐行拆解：手写 `dict`

```python
from typing import List

class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        d = {}  # 用 defaultdict 的写法见【Python3 写法二】
        for s in strs:
            sorted_s = ''.join(sorted(s))  # 把 s 排序，作为 dict 的 key
            if sorted_s not in d:  # 首次遇到 sorted_s
                d[sorted_s] = []  # 创建列表
            d[sorted_s].append(s)  # 排序后相同的字符串，保存到同一组中
        return list(d.values())  # 哈希表的所有 value 就是分组结果
```

### `d = {}` —— 建一张空表

`{}` 是**字典字面量**，造一个空 dict。这里的每个键将是一个签名，每个值是一个列表。

### `for s in strs:` —— 逐个字符串处理

顺序遍历输入数组。这个遍历顺序会决定最终输出的顺序（后面细说）。

### `sorted_s = ''.join(sorted(s))` —— 算签名

`sorted(s)` 把字符按 Unicode 码位升序排成列表，`''.join(...)` 再拼成字符串。

例：`sorted('tan')` → `['a', 'n', 't']` → `'ant'`。

`sorted` 的 `key` 参数用法见 [介绍这段代码以及 sorted() 函数](../py-04-4-3-sorted-key-lambda/)——本题不需要 `key`，默认按字符本身排序即可。

### `if sorted_s not in d:` / `d[sorted_s] = []` —— 首次遇到时建桶

这两行合起来表达的是「**这个签名第一次出现，所以给它开一个新的桶**」。

这里有个必须说清的点：**`d[sorted_s] = []` 是赋值，不是 `setdefault`**。

如果这个签名已经在字典里了，直接执行 `d[sorted_s] = []` 会把**旧桶整个替换掉**——之前累积进去的字符串就全丢了：

```python
d = {'aet': ['eat', 'tea']}
d['aet'] = []
# d == {'aet': []}   之前存的 'eat'、'tea' 没了
```

正因为前面有 `if sorted_s not in d:` 把守，这行**只在「首次遇到」时执行**，桶一定是新建的，不会覆盖已有内容。

顺带一提，`setdefault` 是这个语义的一行版：

```python
d.setdefault(sorted_s, []).append(s)
```

`setdefault(k, default)` 的行为是：键存在就返回已有的值（什么都不做），键不存在就插入 `default` 并返回它——正好就是「没有就建桶、有就沿用」。实测它与写法一的结果完全一致。不过它要先算一遍 `default`（这里是 `[]`）再传进去，属于可以忽略的小开销。

### `d[sorted_s].append(s)` —— 把自己塞进桶里

`d[sorted_s]` 取出签名对应的那个 list（此刻一定存在——要么刚建的，要么之前就在），`append(s)` 把当前字符串追加到末尾。

`append` 是 list 的原地追加方法，详见 [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/)。

因为是 `append` 而不是赋值，所以同一个桶里能累积多个字符串——这就是「一对多」的落地方式。

### `return list(d.values())` —— 把桶收起来交出去

`d.values()` 返回的是字典所有值的**视图对象**（`dict_values`），它是一个动态视图而非真正的 list，也不满足 `List[List[str]]` 的类型要求。所以外面套一层 `list(...)`，把视图转成真正的列表。

注意这是**浅拷贝**：新列表里的元素仍然是原来那些 list 对象。所以拿到结果后如果去改里面的分组，会同时改到字典里的内容——不过本题返回后就没人再动它了，不影响。

### 走一遍例子

输入 `strs = ["eat", "tea", "tan", "ate", "nat", "bat"]`：

| 轮次 | `s` | 签名 | 这一轮结束后的 `d` |
|---|---|---|---|
| 1 | `'eat'` | `'aet'` | `{'aet': ['eat']}` |
| 2 | `'tea'` | `'aet'` | `{'aet': ['eat', 'tea']}` |
| 3 | `'tan'` | `'ant'` | `{'aet': ['eat','tea'], 'ant': ['tan']}` |
| 4 | `'ate'` | `'aet'` | `{'aet': ['eat','tea','ate'], 'ant': ['tan']}` |
| 5 | `'nat'` | `'ant'` | `{'aet': [...], 'ant': ['tan','nat']}` |
| 6 | `'bat'` | `'abt'` | `{'aet': [...], 'ant': [...], 'abt': ['bat']}` |

可以看到每一步都是：**算签名 → 找到/新建对应的桶 → 把当前串追加进去**。三件事，缺一不可。

最终 `list(d.values())` = `[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`，和官方示例的 `[["bat"],["nat","tan"],["ate","eat","tea"]]` **分组完全相同，只是顺序不同**——原因见「边界与易错点」第 5 条。

## 六、写法二逐行拆解：`defaultdict`

```python
from typing import List
from collections import defaultdict

class Solution:
    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        d = defaultdict(list)  # 如果 key 不在字典中，defaultdict 会自动创建一个空列表作为 value
        for s in strs:
            sorted_s = ''.join(sorted(s))  # 把 s 排序，作为 defaultdict 的 key
            d[sorted_s].append(s)  # 排序后相同的字符串，保存到同一组中
        return list(d.values())  # 哈希表的所有 value 就是分组结果
```

### `d = defaultdict(list)` —— 提前声明「缺失时用 list 补」

`defaultdict` 是 `dict` 的子类，它的参数 `list` 叫 **default_factory**（默认工厂）：**当访问一个不存在的键时，自动调用 `list()` 造一个空列表，把它塞进字典，然后把这份空列表返回给你。**

于是「桶」不用程序员操心了——字典知道自己的桶该长什么样。

### `d[sorted_s].append(s)` —— 一行顶三行

这一行把写法一里的三行合并了：

```text
if sorted_s not in d:      ┐
    d[sorted_s] = []       ├─→  d[sorted_s].append(s)
d[sorted_s].append(s)      ┘
```

因为 `d[sorted_s]` 在键不存在时会**自动建好空列表并返回它**，所以后面的 `.append(s)` 永远作用在一个存在的 list 上，不会抛 `KeyError`。

### `return list(d.values())` —— 同上

`defaultdict` 的 `values()` 行为和 `dict` 一致，也是视图，同样要套 `list()`。

## 七、`defaultdict` 的机制细节

### 它靠的是 `__missing__` 钩子

`defaultdict` 的「自动建键」不是重写了 `__getitem__`，而是走了一条更底层的路：

1. `dict.__getitem__(key)` 找不到键时，会去调用 `self.__missing__(key)`；
2. 普通 `dict` 的 `__missing__` 直接抛 `KeyError`；
3. `defaultdict` 覆盖了 `__missing__`：调用 `default_factory()`（这里是 `list()`）拿到默认值，**把它插入字典**，再返回它。

所以「自动建键」这件事是由 `defaultdict` 挂在 CPython 字典底层那个 `__missing__` 钩子上的。

### 哪些操作会建键、哪些不会（实测）

```python
from collections import defaultdict

d = defaultdict(list)

d.get('x')    # None   —— len(d) 仍然是 0，没有建键
'x' in d      # False  —— len(d) 仍然是 0，没有建键
d['x']        # []     —— len(d) 变成 1，d 变成 {'x': []}
```

只有**下标读取** `d[key]` 会触发 `__missing__`；`get()` 和 `in` 都只查询、不修改。

### `d['k'] += 1` 是怎么跑通的

```python
d = defaultdict(int)
d['k'] += 1
d['k'] += 1
# d == {'k': 2}
```

`d['k'] += 1` 在语法上等价于 `d['k'] = d['k'] + 1`：第一次读 `d['k']` 时键不存在 → 自动建键、值为 `0` → 加一得 1 → 写回；第二次读到 1 → 加一得 2 → 写回。最终 `{'k': 2}`。

这也是 `defaultdict(int)` 做计数统计的标准写法。

### 每个缺失键拿到的是**独立的**空列表

```python
d = defaultdict(list)
d.default_factory      # <class 'list'>
a = d['x']
b = d['y']
a is b                 # False —— 两个不同的 list 对象
```

这一点很关键：如果所有缺失键共享**同一个**列表对象，那么往 `a` 里追加会污染 `b`，分组结果就全乱了。`defaultdict` 每次调用 `default_factory()` 都新建一个对象，所以没有这个问题。

### 特有的坑：误访问会静默建键

```python
d = defaultdict(list)
len(d)                 # 0
if d['missing'] == []:  # 只想「读一下」，结果把 'missing' 建了出来
    pass
len(d)                 # 1  —— 多了一个空桶
```

`defaultdict` 的「读到不存在的键就补一个默认值」是**无条件**的：即使你只是想看看这个键在不在，写成 `d[k]` 也会把键建出来、往字典里塞一个空列表。

后果是：遍历 `d.items()` 时会多出本不该有的空桶；用 `len(d)` 统计「有多少个不同的签名」也会偏大；后面 `list(d.values())` 里会混进空列表。

普通 `dict` 没有这个问题——访问不存在的键直接抛 `KeyError`，逼你明确处理「不存在」的情况。

**规避办法**：只查询不修改的场景，用 `d.get(k)` 或 `k in d`；或者干脆用普通 dict + 显式判断。

## 八、两种写法的关系

把两个版本并排放：

| | 写法一（手写 dict） | 写法二（defaultdict） |
|---|---|---|
| 建桶由谁负责 | **程序员显式判断**（`if not in` + 赋值） | **defaultdict 自动完成** |
| 核心那行 | `if ... not in d: d[...] = []` 再 `d[...].append(s)` | `d[...].append(s)` |
| 算法思路 | 算签名 → 按签名分桶 | 完全相同 |
| 时间 / 空间复杂度 | 完全相同 | 完全相同 |
| 输出结果 | 完全相同 | 完全相同 |

**唯一的区别就是「谁来创建那个空列表」**：写法一由程序员写三行代码显式创建，写法二交给 `defaultdict` 自动做。

本机 Python 3.11 实跑（输入 `["eat", "tea", "tan", "ate", "nat", "bat"]`）：

```text
写法一输出 = [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
写法二输出 = [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
两种写法结果 == 比较为 True
```

选哪个？

- **学习/面试场景**：写法一更直白，把「建桶」这件事显式摊开，讲思路时不容易含糊；
- **日常写码**：写法二更简洁，少一次显式分支。

至于「写法二是不是更快」——**差异很小，别高估它**。写法一每轮循环做 3 次字典操作（`not in` 查一次、赋值一次、下标读取一次），写法二只做 1 次（下标读取一次）。但 Python 会缓存字符串的哈希值，`sorted_s` 在同一轮循环里始终是同一个对象，重复哈希几乎免费。所以实测两者的差距只有百分之几：

```text
n=10000 k=10，各跑 20 轮：写法一 0.074s | 写法二 0.072s（1.04x）
n=10000 k=50，各跑 20 轮：写法一 0.522s | 写法二 0.504s（1.04x）
n=50000 k=20，各跑 20 轮：写法一 0.818s | 写法二 0.807s（1.01x）
```

结论：写法二赢在**代码更短**，不是赢在速度。

## 九、完整可运行示例

```python
from typing import List
from collections import defaultdict


class Solution:
    """写法一：手写 dict"""

    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        d = {}
        for s in strs:
            sorted_s = ''.join(sorted(s))
            if sorted_s not in d:
                d[sorted_s] = []
            d[sorted_s].append(s)
        return list(d.values())


class Solution2:
    """写法二：defaultdict"""

    def groupAnagrams(self, strs: List[str]) -> List[List[str]]:
        d = defaultdict(list)
        for s in strs:
            sorted_s = ''.join(sorted(s))
            d[sorted_s].append(s)
        return list(d.values())


if __name__ == "__main__":
    strs = ["eat", "tea", "tan", "ate", "nat", "bat"]

    a = Solution().groupAnagrams(strs)
    b = Solution2().groupAnagrams(strs)

    print(a)
    print(b)
    print(a == b)
```

运行输出：

```text
[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
True
```

## 十、边界与易错点

### 1. 签名必须可哈希

```python
>>> {[1, 2]: 'x'}
TypeError: unhashable type: 'list'
```

这就是为什么必须是 `''.join(sorted(s))` 而不是 `sorted(s)`。dict 的键只能是可哈希对象（`str`、`int`、`tuple` 等），`list` 不行。

### 2. 大小写敏感

```python
sorted('Ab')   # ['A', 'b']
sorted('aB')   # ['B', 'a']
```

所以 `["Ab", "aB"]` 会被分成**两组**（签名分别是 `'Ab'` 和 `'Ba'`）。

本题约束里 `strs[i]` 只含小写字母，所以不影响。但如果题目允许大小写混排，就得先统一大小写，比如 `''.join(sorted(s.lower()))`——**签名函数改了，算法骨架不变**，这正是「按签名分桶」这条套路的价值。

### 3. 空串

```python
sorted('')      # []
''.join([])     # ''
```

空串的签名是 `''`（空字符串）。两个空串会归到同一组。实测输入 `["", "a", ""]` 的结果是：

```text
[['', ''], ['a']]
```

注意 `''` 也是合法且可哈希的键，不会有任何问题。官方示例 2 的输入是 `[""]`，输出 `[[""]]`，与此一致。

### 4. 长度不同的一定不是异位词

`["ab", "abc"]` 分成两组——签名分别是 `'ab'` 和 `'abc'`，自然不同。签名把「字符种类 + 出现次数 + 总长度」全编码进去了，不需要额外判断长度。

### 5. 输出顺序：组内和组间各有规则

- **组内顺序** = 元素在输入列表里出现的先后顺序。因为是 `append`，桶内保持插入序。
- **组间顺序** = 各签名**首次出现**的先后顺序。Python 3.7 起，语言层面保证 `dict` 保持插入顺序。

题目允许任意顺序返回，所以这不影响判题。但**你算出来的顺序和官方示例的输出顺序不一定一致**——官方示例给的是 `[["bat"],["nat","tan"],["ate","eat","tea"]]`，而本文代码算出来是 `[['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]`：**分组完全相同，但组的排列顺序和组内元素的排列顺序都不同**。这不是错，别以为自己写错了。

### 6. 别拿原字符串当 key

```python
d = {}
for s in strs:
    d[s] = []      # ❌ 每个串都自成一组，等于没分组
    d[s].append(s)
```

用原字符串做键，键永远唯一，每个桶里只有一个元素——直接退化成「有多少个串就返回多少个组」。签名的作用就是**把同组的串压成同一个键**。

### 7. 常见写法变体

把签名换掉，算法骨架完全不变：

```python
d = defaultdict(list)
for s in strs:
    d[tuple(sorted(s))].append(s)   # 用 tuple 当键，效果一样
```

## 十一、复杂度

设 `n` = 字符串个数，`k` = 单个字符串的最大长度。

| 环节 | 单次代价 | 次数 |
|---|---|---|
| `sorted(s)` 排序 | `O(k log k)` | n |
| `''.join(...)` 拼字符串 | `O(k)` | n |
| 字符串求哈希（Python 侧首次缓存后复用） | `O(k)` | n |
| 查表 `in` / `[]` / `append` | 均摊 `O(1)` | n |

- **时间复杂度：`O(n · k log k)`**（排序是主导项）
- **空间复杂度：`O(n · k)`**

空间这一项拆开看：所有签名（键）的总长度不超过 `n · k`，各桶 list 里的元素引用共 `O(n)`。另外 `strs` 本身是输入，不计入额外空间。

顺带一句：`dict` 的键是**字符串**，Python 会缓存字符串对象的哈希值，所以同一个签名对象的重复哈希只在第一次付 `O(k)`，之后都走缓存。即便不算这个优化，也不影响上面的量级。注意缓存是**按对象**而非按值的——`''.join(sorted("tea"))` 和 `''.join(sorted("eat"))` 是两个不同的字符串对象（值相等但 `is` 为 `False`），各自缓存各自的哈希。

## 十二、进阶：计数签名一定更快吗

理论上可以把签名换成「26 个字母的出现次数元组」：

```python
def count_sig(s):
    cnt = [0] * 26
    for ch in s:
        cnt[ord(ch) - ord('a')] += 1
    return tuple(cnt)
```

每个串的签名代价降到 `O(k)`（排序是 `O(k log k)`），总时间看起来是 `O(n · k)`，**渐近复杂度更优**。

但实测（本机 Python 3.11，3 万个长度 12 的随机小写字符串，各跑 3 轮取代表值）：

```text
排序签名：0.067 s
计数签名：0.137 s
两者结果一致
```

**计数签名反而慢了一倍。**

原因可以从实现方式推断（这是对代码结构的分析，不是本机 profile 的结论）：`sorted()` 和 `str.join()` 都在 C 层完成循环；而计数签名要在 Python 层写一个逐字符的循环累加计数、构造长度 26 的列表、再转成 tuple 并对 tuple 求哈希——每一步都有解释器层的开销，而小规模下解释器开销远大于 C 层实现的开销。

结论，也是这一节真正想说的：

> **复杂度更优 ≠ 实际更快。** 渐进复杂度描述的是「数据量变大时的增长趋势」，不是「一次具体运行的绝对耗时」。常数因子、底层实现、输入规模都会左右实际表现。

所以这题就**用排序签名**：代码更短、结果完全一致、实测更快。只有当字符串极长、且必须严格线性时，才值得考虑计数签名，而且改了之后要重新实测。

## 十三、通用套路：算签名 → 按签名分桶

回头看整道题，其实只有一句骨架：

```text
给每个元素算一个「规范签名」，签名相同的归为一组。
```

「分组」类问题的绝大多数变体都长这个样子，真正需要换的只是**签名函数**：

| 题目 | 签名函数 |
|---|---|
| 49. 字母异位词分组 | `''.join(sorted(s))` |
| 同上，但大小写不敏感 | `''.join(sorted(s.lower()))` |
| 按出现次数分组 | 计数元组 |
| 分组「结构相同」的对象 | 排序后的键值对元组 |
| 438. 找到字符串中所有字母异位词 | 目标串的 26 位计数当基准签名，滑窗计数与它比对 |

判断一个签名函数够不够用，只需要问一句：**两个元素属于同一组 ⟺ 它们的签名相同？** 等价类一旦被正确刻画出来，剩下的就只是往字典里塞。

另外补一句：本题在力扣官方标签里还挂着「**并查集**」，那是另一条路——把每个字符串看成一个节点，异位关系看成一条边，用并查集合并同组的节点。它当然也能做，但实现比「算签名 + 分桶」繁琐得多，而且排序签名这条路更直接，**这题的标准解法就是哈希表**。

## 相关知识点

- [1. 两数之和](../lc-01-1-two-sum/) —— 同章上一题：哈希表的「一对一」用法，与这里的「一对多」分桶对照
- [128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) —— 同章第三题：哈希集合做存在性判定，只从每条链的起点出发，判定次数恰好 2n；也讲清了为什么必须 `set(nums)` 而不是直接用 list
- [什么时候用 {}、[]、()？三种括号各自的角色](../py-02-2-5-bracket-roles/) —— 本篇 `d[sorted_s] = []` 与 `list(d.values())` 两处括号的含义
- [defaultdict() 是什么？collections 里的默认字典](../py-09-9-4-defaultdict/) —— 写法二的 `defaultdict(list)` 到底做了什么，以及它和手写三行、setdefault 的差别
- [什么是哈希表？](../py-05-5-3-hash-table/) —— `dict` 底层机制、键为什么必须可哈希、`in` 为什么是 O(1)
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— `append` 等 list 方法，以及 list 与 dict 的结构差异
- [介绍这段代码以及 sorted() 函数](../py-04-4-3-sorted-key-lambda/) —— `sorted()` 的用法与 `key` 参数

## 参考

- 力扣题目：[49. 字母异位词分组](https://leetcode.cn/problems/group-anagrams/)
- 题解思路参考：[灵茶山艾府 · 哈希表分组简洁写法（Python）](https://leetcode.cn/problems/group-anagrams/solutions/2718519/ha-xi-biao-fen-zu-jian-ji-xie-fa-pythonj-1ukv/)
- 本文所有运行结果均来自本机 Python 3.11.15 实测
