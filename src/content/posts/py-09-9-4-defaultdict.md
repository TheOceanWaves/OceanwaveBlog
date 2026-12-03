---
title: "defaultdict() 是什么？collections 里的默认字典"
published: 2026-12-02T15:28:14
description: "collections.defaultdict 是 dict 的子类，访问不存在的键时自动用「默认工厂」造一个值存进去 —— 分组、计数、建图的标准写法，以及误访问静默建键、共享可变对象、lambda 工厂不可 pickle 这三个坑。"
image: ''
tags: ["collections", "defaultdict", "字典", "哈希表"]
category: "常用标准库"
module: "python"
chapter: "09"
chapterTitle: "常用标准库"
section: "9.4"
sectionTitle: "collections 与 itertools"
draft: false
lang: ''
---

## 题目

刷 [49. 字母异位词分组](../lc-01-49-group-anagrams/) 时，分组那一步我写的是手写三行：

```python
d = {}
for s in strs:
    sorted_s = ''.join(sorted(s))
    if sorted_s not in d:      # 首次遇到这个签名
        d[sorted_s] = []       # 建一个桶
    d[sorted_s].append(s)      # 扔进去
```

但很多题解里，这三行被压缩成了一行：

```python
from collections import defaultdict

d = defaultdict(list)
for s in strs:
    d[''.join(sorted(s))].append(s)
```

`defaultdict` 是什么？它凭什么能把「判断 + 建桶」这两步省掉？什么时候该用它、什么时候**不该**用？

本文所有运行结果与报错文案均来自本机 Python 3.11.15 实测。

---

## 一、一句话定义

**`collections.defaultdict` 是 `dict` 的子类，唯一区别是：访问一个不存在的键时，它会自动调用「默认工厂」造一个值、把这个值存进字典并返回；而普通 `dict` 在同样的情况下抛 `KeyError`。**

它不是新类型，是**给 dict 补上的一块缺失行为**。

---

## 二、三个组成部分

```python
from collections import defaultdict

d = defaultdict(list)
```

| 部分 | 是什么 | 说明 |
|---|---|---|
| `collections` | 标准库模块名 | `defaultdict` 住在里面，**必须 import** 才能用 |
| `defaultdict` | 类 | 构造时传入「默认工厂」 |
| `default_factory` | 属性 | 存着那个工厂，`d.default_factory` 随时能查 |

「默认工厂」是一个**零参数可调用对象**——调用它就能造出一个「空的值」。常见选择：

```python
defaultdict(list)    # 造一个空列表 []
defaultdict(set)     # 造一个空集合 set()
defaultdict(int)     # 造一个整数 0
defaultdict(str)     # 造一个空字符串 ""
defaultdict(float)   # 造一个浮点数 0.0
defaultdict(dict)    # 造一个空字典 {}
```

---

## 三、它首先是一个 dict

```python
d = defaultdict(list)

type(d)                 # <class 'collections.defaultdict'>
isinstance(d, dict)     # True
defaultdict.__mro__      # (defaultdict, dict, object)
issubclass(defaultdict, dict)   # True
```

所以 `dict` 的所有能力它都有：`items()`、`keys()`、`values()`、`get()`、`pop()`、`in`、删除、遍历……它只是**多了一项「键不存在时怎么办」的策略**。

字典底层的哈希机制见 [什么是哈希表？](../py-05-5-3-hash-table/)。

---

## 四、基本用法与五种默认工厂

```python
from collections import defaultdict

d = defaultdict(list)
d["a"].append(1)
d["a"].append(2)
d["b"].append(3)
# d == {'a': [1, 2], 'b': [3]}
```

注意 `d["a"]` 这一步：**读** `d["a"]` 时发现键不存在 → 自动造一个空列表塞进去 → 把这个列表返回给你 → 紧接着的 `.append(1)` 就落在它身上。

不同工厂对应不同场景：

```python
defaultdict(list)   # 分组：d[k].append(v)
defaultdict(set)    # 去重集合：d[k].add(v)
defaultdict(int)    # 计数：d[k] += 1
defaultdict(str)    # 拼接：d[k] += s
defaultdict(float)  # 求和：d[k] += 1.5
defaultdict(dict)   # 嵌套字典：d[k][j] = v
```

实测：

```text
defaultdict(list)   -> {'a': [1, 2], 'b': [3]}
defaultdict(int)    -> {'k': 2}
defaultdict(set)    -> {'s': {1}}
defaultdict(str)    -> {'s': 'ab'}
defaultdict(float)  -> {'f': 1.5}
```

---

## 五、底层机制：`__missing__` 钩子

「键不存在时怎么办」这件事，Python 是通过一个叫 `__missing__` 的钩子交给子类的：

```python
hasattr(dict, '__missing__')        # False  ← 基类根本没这个属性
hasattr(defaultdict, '__missing__')  # True   ← defaultdict 定义了它
```

流程是这样的：

1. `d[key]` 找不到键；
2. Python 在**实例的类型**上找 `__missing__`；
3. 找到 → 调用它，把它的返回值交给表达式；
4. 没找到 → 抛 `KeyError`。

普通 `dict` 里第 2 步找不到钩子，所以直接 `KeyError: 'x'`。`defaultdict` 覆写了这个钩子，做的事情是：

```
调用 default_factory()  →  得到一个「空的值」  →  把它存进字典  →  返回它
```

自己写一个也能看到同样的机制：

```python
class MyDict(dict):
    def __missing__(self, key):
        return "自定义兜底"

MyDict()["x"]     # 自定义兜底
{}["x"]           # KeyError: 'x'
```

**顺带一个结论**：`defaultdict(None)` 等于退化成普通 dict——没有工厂就没有兜底值。

```python
defaultdict(None)["nope"]     # KeyError: 'nope'
```

---

## 六、和手写写法的逐一对照

以最常见的「按键分组」为例：

```python
# 手写三行
d = {}
for k, v in items:
    if k not in d:
        d[k] = []
    d[k].append(v)

# defaultdict 一行
d = defaultdict(list)
for k, v in items:
    d[k].append(v)
```

实测两者结果完全相同：

```text
手写三行    = {'a': [1, 3], 'b': [2]}
defaultdict = {'a': [1, 3], 'b': [2]}
结果相同    = True
```

那 `setdefault` 行不行？**行，但它更浪费**：

```python
d.setdefault(k, []).append(v)
```

`setdefault(k, default)` 的语义是「键存在就返回已有的值，键不存在就插入 default 并返回它」——功能上等价。但它**每次调用都会先把 `default` 造出来**，哪怕键早就存在。用一个带计数的工厂实测：

```text
defaultdict：默认工厂被调用次数 = 1
setdefault（键已存在时仍会造默认对象）：调用次数 = 2
```

`defaultdict` 只在**真的缺键**时才调用工厂。

### 而 `get` 是不行的

```python
d = {}
d.get("k", []).append(1)
d                      # {}  —— 什么都没存进去，而且不报错
```

`dict.get(key, default)` 只在键不存在时**临时返回** `default`，**不会把它写回字典**。那个空列表建好、塞了元素、然后被丢掉——全程没有任何异常，最难查的那种 bug。

**结论：分组场景要么手写三行，要么用 `defaultdict`；不要用 `get`。**

`get` / `setdefault` / `[]` 三种取值的语义差别，见 [什么时候用 {}、[]、()？三种括号各自的角色](../py-02-2-5-bracket-roles/)。

---

## 七、三个必须知道的坑

### 坑一：误访问会**静默建键**

```python
d = defaultdict(list)

"k" in d      # False，且 len(d) 仍是 0
d.get("k")    # None，且 len(d) 仍是 0
d["k"]        # []，此时 len(d) 变成 1
```

只有**下标读取** `d[key]` 会触发建键；`get()` 和 `in` 都只查询不修改。

这个坑的实际后果是：写 `if d[k] == []:` 想去「看看这个键在不在」，却不小心把键建了出来。于是

- `len(d)` 统计出的「有多少个不同的键」偏大；
- 遍历 `d.items()` 时会多出本不该有的空桶；
- `list(d.values())` 里会混进空列表。

**只查询不修改的场景，用 `d.get(k)` 或 `k in d`。**

### 坑二：工厂返回**同一个对象**时数据会串

`defaultdict(list)` 是安全的——每次缺失都 `list()` 一个**新**列表：

```python
d = defaultdict(list)
d["x"].append(1)
d["y"].append(2)
d["x"] is d["y"]      # False，各自独立
```

但如果工厂返回的是**同一个**共享对象，所有键就串在一起了：

```python
shared = []
d = defaultdict(lambda: shared)
d["x"].append(1)
d["y"].append(2)
# d == {'x': [1, 2], 'y': [1, 2]}   ← 两个键指向同一个列表
```

这跟 [Python 的函数为什么不能把可变对象（list / dict）当默认参数值？](../py-06-6-2-mutable-default-argument/) 是同一类错误的两个变种。

### 坑三：`lambda` 工厂**不能 pickle**

```python
pickle.dumps(defaultdict(list))         # OK
pickle.dumps(defaultdict(lambda: []))   # PicklingError: Can't pickle <function <lambda> ...>
```

`default_factory` 要能被序列化。`list`、`int`、`str` 这些内置类型没问题，**lambda 不行**（函数对象没法 pickle）。

好消息是内置工厂的往返是完好的：

```text
pickle 往返后 = {'a': [1]} | default_factory 保留 = <class 'list'>
```

`copy.deepcopy` 也能保留工厂。

**所以能用 `list` 就别写 `lambda: []`。**

---

## 八、什么时候该用、什么时候不该用

### 该用

| 场景 | 写法 |
|---|---|
| 按键分组 | `defaultdict(list)` |
| 统计次数 | `defaultdict(int)` |
| 按键去重集合 | `defaultdict(set)` |
| 建邻接表（图的常见写法） | `defaultdict(list)` |

### 不该用

**1. 键不存在本身是异常情况时。**

比如从外部数据读一个 `user_id`，读不到应该立刻报错。`defaultdict` 会默默给你造一个空值，把脏数据吞掉：

```python
# 不该这样：拼错的 id 悄悄变成一个空列表
users = defaultdict(list)
users[record["id"]].append(record)

# 该这样：让 KeyError 冒出来
users = {}
users[record["id"]].append(record)     # 拼错就 KeyError
```

**2. 需要区分「值为 0」和「键不存在」时。**

`defaultdict(int)` 造出来的是 `0`，和「这个键真的存在、值就是 0」混在一起分不清。要区分就别用 defaultdict。

**3. 需要控制内存时。**

误访问会不断建出空键，数据量大时内存悄悄涨。

---

## 九、和 `Counter` 的区别（容易踩）

`collections.Counter` 看起来像 `defaultdict(int)`，但它们**不是一回事**：

```text
Counter.__mro__                = (Counter, dict, object)
isinstance(Counter(), defaultdict) = False
```

关键差别在**要不要建键**：

```python
c = Counter()
c["x"]        # 0，之后 len(c) 仍是 0   ← 不建键
d = defaultdict(int)
d["x"]        # 0，之后 len(d) 变成 1   ← 建键
```

`Counter` 是**只读友好**的：随便查一个不存在的键不会污染字典。而 `defaultdict(int)` 查一次就多一个键。

计数场景想避免污染，用 `Counter`；想顺便知道「出现过哪些键」，用 `defaultdict(int)`。

---

## 十、`collections` 里的其它常用工具

| 工具 | 用途 | 实测要点 |
|---|---|---|
| `defaultdict` | 带默认工厂的字典 | 本文主题 |
| `Counter` | 元素计数 | `Counter("aab")` → `{'a': 2, 'b': 1}`；不建键 |
| `deque` | 双端队列 | `append` / `popleft` 都是 `O(1)`；**不是** list 的子类 |
| `namedtuple` | 带字段名的元组 | `namedtuple("P", "x y")(1, 2)` → `P(x=1, y=2)` |
| `OrderedDict` | 保序字典 | Python 3.7+ 的普通 dict 已经保序，它现在基本冗余 |

`deque` 和 `namedtuple` 在刷题里出现频率很高，值得各自单独记一条。

---

## 十一、回到 49 题

现在可以把三种写法摆在一起看：

```python
# 手写：显式判断 + 建桶 + 写入
d = {}
for s in strs:
    sorted_s = ''.join(sorted(s))
    if sorted_s not in d:
        d[sorted_s] = []
    d[sorted_s].append(s)

# setdefault：等价，但每次都造一个默认列表
d = {}
for s in strs:
    d.setdefault(''.join(sorted(s)), []).append(s)

# defaultdict：只在真缺键时才造
d = defaultdict(list)
for s in strs:
    d[''.join(sorted(s))].append(s)
```

三种写法产出的字典完全一样。`defaultdict` 赢在**把「键不存在」这件事交给字典自己处理**，代码里不再出现任何 `if`。

---

## 相关知识点

- [49. 字母异位词分组](../lc-01-49-group-anagrams/) —— 本篇代码例子的出处：那三行手写建桶可以压缩成一行
- [什么是哈希表？](../py-05-5-3-hash-table/) —— dict 底层机制、键为什么必须可哈希、`in` 为什么是 O(1)
- [什么时候用 {}、[]、()？三种括号各自的角色](../py-02-2-5-bracket-roles/) —— `get` / `setdefault` / 下标读取三种取值的语义差别
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— `append` 等 list 方法
- [前缀与后缀分解：这一族数组辅助写法有哪些坑](../py-05-5-1-prefix-suffix-decomposition/) —— `itertools` 的另一半工具 `accumulate`：`accumulate(a, max)` 一行就是前缀最大值
- [Python 的函数为什么不能把可变对象（list / dict）当默认参数值？](../py-06-6-2-mutable-default-argument/) —— 与「工厂返回同一个共享对象」是同一类错误

## 参考

本文所有运行结果与报错文案均来自本机 Python 3.11.15 实测。
