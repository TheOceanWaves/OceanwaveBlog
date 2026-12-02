---
title: "什么时候用 {}、[]、()？三种括号各自的角色"
published: 2026-12-02T14:56:45
description: "d[sorted_s] = [] 是下标赋值不是调用，list(x) 是调用而 list[x] 是类型参数 —— 把 ()、[]、{} 三种括号在造对象、取成员、当容器三个位置上的角色一次讲清。"
image: ''
tags: ["括号记号", "下标", "列表", "字典", "元组", "集合"]
category: "基础语法"
module: "python"
chapter: "02"
chapterTitle: "基础语法"
section: "2.5"
sectionTitle: "括号记号与下标访问"
draft: false
lang: ''
---

## 题目

刷 [49. 字母异位词分组](../lc-01-49-group-anagrams/) 时，两行代码里的括号看着几乎一样，含义却完全不同：

```python
d[sorted_s] = []                    # ① 下标赋值
return list(d.values())             # ② 调用 list()
```

如果写成这样：

```python
d(sorted_s) = []                    # ③ 报错
return list[d.values()]             # ④ 也不对
```

这两处的括号到底差在哪？以及更一般的问题——**什么时候该用 `{}`、什么时候该用 `[]`、什么时候该用 `()`？**

本文的结论都是在本机 Python 3.11.15 实跑核对的，报错文案与运行结果可以直接对照。

---

## 一、`d[sorted_s] = []` 不是 `d(sorted_s) = []`

### 报错原文

```python
d(sorted_s) = []
```

```text
SyntaxError: cannot assign to function call here. Maybe you meant '==' instead of '='?
```

（错误位置：第 1 行第 1 列。）

注意这是**语法错误**，代码根本不会被执行——不是运行到那一行才报错。

如果单独把 `d(sorted_s)` 拿出来用（不给它赋值），则是运行期错误：

```python
d(sorted_s)
```

```text
TypeError: 'dict' object is not callable
```

### 差别在哪：括号的位置决定角色

| 写法 | 括号被解析成 | 含义 |
|---|---|---|
| `d[sorted_s]` | **下标** | 取出 `d` 里键为 `sorted_s` 的那个槽位 |
| `d(sorted_s)` | **调用** | 把 `d` 当函数调用，参数是 `sorted_s` |

`d` 是一个 dict 实例，本来就不可调用，所以 `d(...)` 必然报 `'dict' object is not callable`。

而 `d[sorted_s] = []` 的意思是「**把 `d` 里键为 `sorted_s` 的那个位置，内容换成一个新建的空列表**」——`d` 在这里是容器，不是函数。

### 赋值左边到底能放什么

实测哪些能当赋值目标：

| 写法 | 语法检查 |
|---|---|
| `d[sorted_s] = []` | ✅ 通过 |
| `d.x = []` | ✅ 通过 |
| `d[sorted_s][0] = 1` | ✅ 通过 |
| `(d[sorted_s]) = []` | ✅ 通过（套括号也认） |
| `d(sorted_s) = []` | ❌ `SyntaxError: cannot assign to function call` |

**规则：赋值左值只能是「名字 / 属性 / 下标」三者之一**（可以再套一层括号）。

理由很直白——赋值要回答「往哪儿写」。`d[sorted_s]` 指向一个**确定的位置**；而 `d(sorted_s)` 算出来的是一个**临时结果**，没有固定位置可写。

### 同一对 `[]`，右边和左边是两种角色

```python
x = d[sorted_s]       # 出现在右边 = 读：取出槽位里的值
d[sorted_s] = []      # 出现在左边 = 写：把槽位设成新值
```

这两行合起来就是「**读出 → 判断 → 写回**」的标准模式，在 49 题里用来建桶：

```python
if sorted_s not in d:      # 读（成员判定）
    d[sorted_s] = []       # 写（新建一个桶）
d[sorted_s].append(s)      # 再读（拿到桶），原地追加
```

---

## 二、`list(d.values())` 不是 `list[d.values()]`

### 两者的实测结果

```python
d = {"aet": ["eat"], "ant": ["tan"]}

d.values()               # dict_values 对象
list(d.values())         # 真正的 list：[['eat'], ['tan']]
list[d.values()]         # list[dict_values([['eat'], ['tan']])]
```

```text
type(list(d.values()))          -> <class 'list'>
type(list[d.values()])          -> <class 'types.GenericAlias'>
isinstance(list[d.values()], list) -> False
list[d.values()]()              -> TypeError: 'types.GenericAlias' object is not callable
```

也就是说 `list[d.values()]` 得到的**是一个类型别名对象，不是列表**。把它 `return` 出去，力扣判题会直接判错。

### `list(...)` 是调用，`list[...]` 是类型参数

| 写法 | 括号角色 | 结果 |
|---|---|---|
| `list(x)` | **调用** `list` 这个类型造实例 | 真正的列表 |
| `list[int]` | **泛型下标**（PEP 585，Python 3.9+） | 类型别名 `list[int]` |
| `list[int]()` | 想调用类型别名 | `TypeError` |
| `dict[str, int]` | 泛型下标 | 类型别名 |

**一句话：类型名后面的 `()` 是造对象，类型名后面的 `[]` 是声明「装什么」。** `list[int]` 是给 IDE 和 mypy 看的类型说明，运行时只是一个标记对象，本身不能调用。

类型注解这块的完整说明见 [-> 是什么意思？Python 函数返回类型注解详解](../py-06-6-3-return-type-annotation/)。

### 为什么必须先 `list()`

因为 `d.values()` 返回的**不是列表，而是一个视图对象（view）**：

```python
d.values()[0]
```

```text
TypeError: 'dict_values' object is not subscriptable
```

视图只提供迭代和集合运算（「哪些键在、哪些键不在」这类集合关系），**没有「第几个元素」**。所以想按位置取、想交给只认序列的下游代码，都得先 `list()` 转成真正的序列。

---

## 三、什么时候用 `{}`、`[]`、`()`

心智模型：**括号在三个位置上各有分工 —— 造对象、取成员、当容器。**

### 角色一：造对象（字面量）

| 符号 | 造出什么 | 例子 |
|---|---|---|
| `()` | 元组 tuple | `(1, 2)`、`()` |
| `[]` | 列表 list | `[1, 2]`、`[]` |
| `{}` | 字典 dict **或** 集合 set | `{"a": 1}`、`{1, 2}` |

两个必须记住的坑：

```python
type({})      # dict  ← 空 {} 是字典，不是集合
type(set())   # set   ← 空集合要 set()
type((1))     # int   ← (1) 不是元组！
type((1,))    # tuple ← 逗号才是元组的标志
```

### 角色二：推导式——同一种括号，看有没有 `:` 和 `for`

| 写法 | 结果类型 |
|---|---|
| `[x for x in y]` | list |
| `{x for x in y}` | **set** |
| `{k: v for k, v in y}` | **dict** |
| `(x for x in y)` | generator（惰性，不占内存） |

**`{}` 里出现了 `:` 就是字典，没有就是集合**——这是唯一需要记的判断规则。推导式和循环的展开关系见 [for 循环、enumerate 与 range 的组合用法](../py-03-3-2-for-enumerate-range/)。

### 角色三：取成员

| 符号 | 用于 | 例子 |
|---|---|---|
| `[]` | 下标 / 切片 | `a[0]`、`a[1:3]`、`d["k"]` |
| `.` | 属性 | `obj.attr` |
| `()` | 调用 | `f(x)`、`d.values()` |

字典**没有** `.attr` 这种取法，要用 `d["k"]`；而 `d(k)` 是调用——`d` 不可调用就报 `'dict' object is not callable`。

### 角色四：当容器存东西

| 容器 | 可哈希（能当 dict 的键） |
|---|---|
| 列表 `[]` | ❌ `TypeError: unhashable type: 'list'` |
| 元组 `()` | ✅ |
| 字典 `{}` | ❌ |
| 集合 `{1, 2}` | ✅ |

这正是 49 题里签名必须写成 `''.join(sorted(s))` 的原因：`sorted(s)` 返回的是 **list**，list 不可哈希，当不了字典的键；必须 join 成 **str**（可哈希）。换成 `tuple(sorted(s))` 同样合法。

字典底层的哈希机制见 [什么是哈希表？](../py-05-5-3-hash-table/)。

---

## 四、三个容易「静默出错」的坑

### 1. `get` 的默认值不会被存回去

```python
d = {}
d.get("aet", []).append("eat")
d                      # {}  —— 什么都没进去，而且不报错
```

`dict.get(key, default)` 只在键不存在时**临时返回** `default`，**不会把它写进字典**。那个空列表建好、塞了字符串、然后被丢掉——整个过程没有任何异常。

### 2. `setdefault` 会存

```python
d = {}
d.setdefault("aet", []).append("eat")
d                      # {'aet': ['eat']}
```

`setdefault(key, default)` 的语义是「键存在就返回已有的值，**键不存在就插入 default 并返回它**」。所以在「按键分组」这类场景里，要用 `setdefault`，不能用 `get`。

对照着看更清楚：

```python
d = {}
d.setdefault("k", []).append(1)     # {'k': [1]}   ← 存回去了
d.get("k", []).append(2)             # {'k': [1]}   ← 什么都没发生
```

### 3. 读一个不存在的键会抛异常

```python
d = {"k": [1]}
d["nope"]
```

```text
KeyError: 'nope'
```

所以标准的三行模式是「先用 `in` 判断，再取」：

```python
if sorted_s not in d:
    d[sorted_s] = []
```

`append` 等 list 方法见 [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/)。

---

## 五、速查口诀

```
名字(...)      → 调用
名字[...]      → 取下标（类型名后面则是类型参数，如 list[int]）
名字.属性      → 取属性
{ ... }        → 有 ':' 是 dict，没 ':' 是 set
( ... )        → 里面是「一个表达式」就是括号，是「几个值逗号分隔」才是元组
赋值左边       → 只能放 名字 / 属性 / 下标
```

---

## 相关知识点

- [49. 字母异位词分组](../lc-01-49-group-anagrams/) —— 本文两个例子的出处：`d[sorted_s] = []` 与 `list(d.values())`
- [什么是哈希表？](../py-05-5-3-hash-table/) —— dict 底层机制、键为什么必须可哈希、`in` 为什么是 O(1)
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— 列表方法与原地修改的语义
- [-> 是什么意思？Python 函数返回类型注解详解](../py-06-6-3-return-type-annotation/) —— `List[int]` 这类泛型下标到底做了什么
- [for 循环、enumerate 与 range 的组合用法](../py-03-3-2-for-enumerate-range/) —— 推导式与循环的展开

## 参考

本文所有运行结果与报错文案均来自本机 Python 3.11.15 实测。
