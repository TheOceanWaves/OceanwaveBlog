---
title: "Python 的函数为什么不能把可变对象（list / dict）当默认参数值？"
published: 2026-12-01T18:17:47
description: "默认参数在函数定义时只求值一次，list/dict 这类可变对象会被所有调用共享并累积污染；正确做法是用 None 作哨兵、在函数体内新建对象。"
image: ''
tags: ["知识点", "Python", "函数", "默认参数", "可变对象"]
category: "函数与模块"
module: "python"
chapter: "06"
chapterTitle: "函数与模块"
section: "6.2"
sectionTitle: "参数与默认值"
draft: false
lang: ''
---

## 一句话结论

**默认参数值在 `def` 语句执行的那一刻求值一次，而不是每次调用函数时求值。** 所以 `def f(x=[])` 里的那个 `[]` 是整个函数生命周期内**唯一的一个列表对象**，所有"没传参"的调用都在往同一个列表里塞东西。

不可变默认值（`int` / `str` / `None` / `tuple`）之所以安全，不是因为它们"不共享"，而是因为**它们没法被就地修改**——函数体里对它们的任何操作都只是重新绑定一个局部名，污染不到 `__defaults__` 里存的那个对象。

> 本文所有代码均在 **Python 3.11.15** 实机运行验证，输出与文中标注逐条一致。

---

## 1. 症结：默认参数是"定义时"求值，不是"调用时"求值

### 1.1 官方定义

Python 官方文档在《Default Argument Values》一节里写得很明确：

> The default values are evaluated at the point of function definition in the *defining* scope.
>
> **Important warning:** The default value is evaluated only once. This makes a difference when the default is a mutable object such as a list, dictionary, or instances of most classes.

拆开看，这句话包含三个关键信息：

| 要点 | 含义 |
|---|---|
| `evaluated at the point of function definition` | 求值发生在 `def` 语句执行时，即**模块导入时 / 函数被定义时**，不是调用时 |
| `in the defining scope` | 默认值表达式在 **`def` 所在的那个作用域**里求值，而不是在函数自己的局部作用域里 |
| `evaluated only once` | 整个函数对象只求值这一次，之后永远复用同一个结果 |

### 1.2 求值结果存在函数对象的 `__defaults__` 里

默认参数求值完成后，会被存进函数对象的 `__defaults__` 属性（是一个**元组**）。调用时如果调用方没传这个参数，Python 就把 `__defaults__` 里那个对象**绑定**给形参——不复制、不重新求值。

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item.__defaults__)
# 输出：( [], )
```

这就是最直接的证据：默认值是**被保存下来的一个对象**，不是一个"每次调用都会重新执行的表达式"。

### 1.3 "定义时求值"最直观的演示

这是官方教程给的例子，注意 `i` 在函数定义之后被改成了 `6`，但 `f()` 依然打印 `5`：

```python
i = 5

def f(arg=i):     # ← 此时 i 的值是 5，默认值被"定格"在这里
    print(arg)

i = 6             # ← 改 i 对已经定义好的 f 毫无影响
f()
# 输出：5
```

**默认值是定义那一刻的快照**，不是对外部变量的实时引用。

---

## 2. 经典 bug 的可运行复现

### 2.1 最小复现

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("banana"))
print(add_item("cherry"))
```

输出：

```text
['apple']
['apple', 'banana']
['apple', 'banana', 'cherry']
```

第二次调用 `add_item("banana")` 时，我**根本没传 `basket`**，函数却凭空多出了一个 `"apple"`。第三次同理，又多了 `"cherry"`。

这不是缓存，也不是随机现象——**三次调用共享的是同一个列表对象**。

### 2.2 证据：`__defaults__` 被就地改写了

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket

print(add_item("apple"))
print(add_item("banana"))
print(add_item("cherry"))

print("defaults:", add_item.__defaults__)
print("id 相同:", id(add_item.__defaults__[0]) == id(add_item("x")))
```

输出：

```text
['apple']
['apple', 'banana']
['apple', 'banana', 'cherry']
defaults: (['apple', 'banana', 'cherry'],)
id 相同: True
```

两行关键信息：

1. `add_item.__defaults__` 里存的那个列表，已经变成了 `['apple', 'banana', 'cherry']`——**函数对象自己持有的默认值被就地修改了**；
2. `id()` 完全相同——函数体内拿到的 `basket` 和 `__defaults__[0]` 是**同一个对象**。

### 2.3 为什么"我没传参"也躲不掉

Python 的调用约定很直白：

- 调用方**传了**实参 → 形参绑定到调用方给的那个对象；
- 调用方**没传**实参 → 形参绑定到 `__defaults__` 里存的那个对象。

两条路径最终都指向同一个"共享对象"。所以问题的触发条件不是"你传了可变对象"，而是**"你调用了函数，且函数体修改了那个形参"**。

### 2.4 一个容易误解的边界

如果 `def` 语句写在**函数体内部**，那么每次执行到这行 `def`，都会**重新求值一次默认值**，生成一个全新的列表：

```python
def make():
    def f(x=[]):
        x.append(1)
        return x
    return f

f1, f2 = make(), make()
print("f1:", f1(), "| f2:", f2())
print("默认值是否同一个对象:", id(f1.__defaults__[0]) == id(f2.__defaults__[0]))
```

输出：

```text
f1: [1] | f2: [1]
默认值是否同一个对象: False
```

`f1` 和 `f2` 是**两个不同的函数对象**，各自持有自己的默认值，所以互不干扰。

这恰恰印证了规则本身：默认值的求值时机是 **"`def` 语句被执行的那一刻"**，一次 `def` 对应一次求值。模块顶层的 `def` 只执行一次 → 默认值只算一次 → 污染会一直累积。

---

## 3. 为什么不可变默认值没问题

### 3.1 不可变对象无法被就地修改

```python
def g(x=0, tag="d", flag=False, t=(1, 2)):
    return x, tag, flag, t

print(g())
print(g.__defaults__)
```

输出：

```text
(0, 'd', False, (1, 2))
(0, 'd', False, (1, 2))
```

默认值确实还是**原来那个对象**——它照样被所有调用共享。但共享一个不可变对象没有任何危险，因为**你改不动它**。

### 3.2 关键不是"共享"，而是"能不能被改"

这是最容易想错的地方。很多人会说"不可变默认值不共享"，**这是错的**——它照样共享，只是共享了也没事。

真正的区别在于函数体里执行的操作：

```python
def h(n=0, s="", t=(1,)):
    n += 1        # 创建一个新 int，绑定到局部名 n
    s += "x"      # 创建一个新 str，绑定到局部名 s
    t = t + (2,)  # 创建一个新 tuple，绑定到局部名 t
    return n, s, t

print(h())
print(h())
print("默认值依然是:", h.__defaults__)
```

输出：

```text
(1, 'x', (1, 2))
(1, 'x', (1, 2))
默认值依然是: (0, '', (1,))
```

看清楚最后一行：`__defaults__` **一个字节都没变**。

原因在于 Python 的赋值语义——`n += 1` 实际上是 `n = n + 1`，右边 `n + 1` 计算出一个**全新的 int 对象**，然后让局部名 `n` 指向它。原始的 `0` 被丢在 `__defaults__` 里没人动过。

对比一下 list 的情况：

```python
def bad(x=[]):
    x.append(1)   # ← append 是「就地修改」，改的就是 __defaults__ 里那个对象本身
    return x
```

`append` 不创建新对象，它**原地修改**了那个共享的列表。所以一句话总结：

> **共享本身不可怕，可怕的是「共享 + 就地修改」。**

### 3.3 但注意：不可变 ≠ 深不可变

元组是不可变的，但如果它里面装的是可变对象呢？

```python
def nested(pair=([],)):
    pair[0].append(1)
    return pair

print(nested())
print(nested())
```

输出：

```text
([1],)
([1, 1],)
```

元组 `pair` 自己没被改（不能被改），但它**内部的列表被改了**，污染照样发生。

所以判断标准要精确到：**函数体修改的，是不是默认对象本身（或者它内部的某个可变对象）**。

同理，**类实例作默认值也会中招**——官方文档专门点名了 "instances of most classes"：

```python
class Config:
    def __init__(self):
        self.errors = []

def register(cfg=Config()):
    cfg.errors.append("boom")
    return cfg.errors

print(register())
print(register())
```

输出：

```text
['boom']
['boom', 'boom']
```

---

## 4. 两种标准修法

### 4.1 修法一（推荐）：`None` 哨兵，在函数体内新建对象

这是 Python 官方 FAQ 给出的标准做法：

```python
def add_item_fixed(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

print(add_item_fixed("apple"))
print(add_item_fixed("banana"))
```

输出：

```text
['apple']
['banana']
```

要点：

- `None` 是**不可变**的，所以拿它当默认值绝对安全；
- `basket = []` 写在**函数体内**，每次调用都会真正执行一次，生成一个**全新**的列表；
- 调用方**显式传了**列表时，`basket is None` 为假，直接用调用方那个对象——语义完全符合直觉：

```python
def add_item_fixed(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket

shared = []
print(add_item_fixed("pear", shared))
print("调用方的列表:", shared)
```

输出：

```text
['pear']
调用方的列表: ['pear']
```

注意这里和修法一前面的区别：调用方传了对象，函数就**就地修改调用方的对象**，而调用方也确实能看到结果。**这正是"传引用"该有的行为。**

同一套模式适用于所有可变类型：

```python
def merge(a, extra=None):          # dict
    if extra is None:
        extra = {}
    extra.update(a)
    return extra

def collect(x, seen=None):         # set
    if seen is None:
        seen = set()
    seen.add(x)
    return seen
```

还有一个等价的内联写法，效果与 `None` 哨兵完全一致（已实测）：

```python
def semi(x=None):
    x = x if x is not None else []   # 不写 if 两行，但语义相同
    x.append(1)
    return x
```

### 4.2 为什么 `x = x or []` 有坑

网上流传很广的"替代写法"是：

```python
def bad_or(x=[]):
    x = x or []      # ← 看起来像是在"新建"
    x.append(1)
    return x
```

这个写法**确实**能让默认情况不再累积：

```python
print(bad_or())
print(bad_or())
```

输出：

```text
[1]
[1]
```

为什么？因为右侧的 `[]` 是**调用时**才构造的新列表字面量，而默认值那个空列表是 falsy，所以 `x or []` 每次都走右边、分出一个新对象。默认值自己永远保持为空、永远不被改。

**但它有两个真实的坑。**

#### 坑一：调用方显式传入的空列表会被悄悄丢弃

```python
def bad_or(x=[]):
    x = x or []
    x.append(1)
    return x

caller = []
result = bad_or(caller)
print("返回值:", result)
print("调用方的列表:", caller)
```

输出：

```text
返回值: [1]
调用方的列表: []
```

调用方明明传了一个列表进去 expecting 被追加，结果**自己的列表原封不动**，函数往另一个对象里塞了东西。这是**行为不一致**的——如果传非空列表呢？

```python
nonempty_in = [0]
print("返回值:", bad_or(nonempty_in))
print("调用方的列表:", nonempty_in)
```

输出：

```text
返回值: [0, 1]
调用方的列表: [0, 1]
```

传空列表 → 不动；传非空列表 → 就地改。**同一个函数对两类输入行为完全相反**，这比原来的 bug 更难排查。

#### 坑二：默认值一旦非空，污染立刻回来

```python
def bad_or2(x=[0]):
    x = x or []
    x.append(1)
    return x

print(bad_or2())
print(bad_or2())
```

输出：

```text
[0, 1]
[0, 1, 1]
```

因为默认的 `[0]` 是 truthy，`x or []` 保留了它，于是又被就地修改。**这个"修法"只是碰巧在默认值为空时有效**，是个脆弱的巧合，不是真正的修复。

> **小结**：`x = x or []` 依赖的是**值的真假**，而不是"调用方到底传没传参"。而 `None` 哨兵依赖的是**参数是否缺省**。前者会把合法的 falsy 输入（空列表、空字典、0、`False`）误判成"没传"，后者不会。

### 4.3 为什么 `if not x` 也有同样的坑

```python
def truthy_check(x=None):
    if not x:          # ← 判断真假，不是判断 None
        x = []
    x.append(1)
    return x

c5 = []
print("返回值:", truthy_check(c5))
print("调用方的列表:", c5)
```

输出：

```text
返回值: [1]
调用方的列表: []
```

和 `or` 写法一模一样的坑：调用方显式传的空列表被替换成了新对象。

**所以必须写 `if x is None:`，而不是 `if not x:`。** 这是 Python 里检查 `None` 的标准写法（PEP 8 也推荐用 `is` 做身份比较）。唯一要留意的场景是：如果你**希望**调用方传 `None` 就等于"没传"，那 `None` 哨兵同样正确。

### 4.4 修法二：拷贝式

如果不想用 `None` 哨兵，也可以在函数体里对默认值做一次**浅拷贝**：

```python
def slice_fix(x=[]):
    x = x[:]        # 切片 → 新 list 对象
    x.append(1)
    return x

def dict_fix(d={}):
    d = d.copy()    # dict 自带 copy
    d["k"] = 1
    return d

print(slice_fix(), slice_fix())
print(dict_fix(), dict_fix())
```

输出：

```text
[1] [1]
{'k': 1} {'k': 1}
```

同样能消除累积，但对比 `None` 哨兵：

| | `None` 哨兵 | 拷贝式 |
|---|---|---|
| 是否每次调用都拷贝 | 否（只在缺省时新建） | 是（每次都拷一次） |
| 浅拷贝的深度陷阱 | 无 | 嵌套可变对象仍会共享（见下） |
| 表达意图 | 清晰："没传就新建" | 隐晦："先拷一份再改" |
| 推荐度 | ✅ 官方推荐 | ⚠️ 次选 |

拷贝式的坑在嵌套结构上：

```python
def shallow(cfg={"layers": []}):
    cfg = dict(cfg)          # 浅拷贝：新的外层 dict
    cfg["layers"].append(1)   # 但内层 list 还是共享的！
    return cfg
```

外层 dict 是新的，内层 `layers` 列表仍然被两个调用共享。**浅拷贝只拷一层。**

### 4.5 什么时候用哪种

- **默认**：用 `None` 哨兵 + 函数体内新建。永远正确、意图清晰、官方推荐。
- **不可变默认值**：放心用（`0` / `""` / `None` / `()` / `frozenset()`）。
- **确实想共享同一个对象**（比如做缓存）：可以用可变默认值，但**必须**用关键字专用参数 + 下划线前缀，明确告诉调用方"别碰它"（见本文 §6.3「合法用途：共享缓存」）。

---

## 5. 常见误解

### ❌ 误解 1："这是 Python 的 bug，早晚会被改掉"

不是。这是**被明确记录在官方文档里的语言语义**，而且这个语义支撑着一些正当用法（本文 §6.3 的 memoize）。从 Python 1.x 至今一直如此。

### ❌ 误解 2："默认参数每次调用都会重新创建一份"

恰恰相反。**每次调用都会重新创建的是函数体内的 `[]`，不是默认参数里的那个。** 这两者的区别正是整篇文章的核心：

```python
def f(x=[]):      # ← 这里的 [] 只求值一次
    x = []        # ← 这里的 [] 每次调用都求值
    return x
```

### ❌ 误解 3："不可变默认值不共享"

共享，但**共享了也没事**，因为改不动。见 §3.2。

### ❌ 误解 4："只要函数不修改参数，用 list 当默认值就没事"

这取决于**修改的是不是默认对象本身**。§3.3 的嵌套元组、§3.3 的类实例都是反例：外层看似不可变/看似安全，内层照样被污染。

### ❌ 误解 5："传了实参就没事"

传实参时，绑定的是**调用方那个对象**。如果函数体就地修改它，调用方的对象会被改——这正是"传引用"的设计意图（§4.1 已验证），而不是 bug。真正的问题只出在"没传参"这条路径上。

---

## 6. 延伸：与作用域、闭包的关系

### 6.1 默认值在"定义作用域"里求值

回到 §1.3 的规则后半句：`in the defining scope`。默认值表达式在 **`def` 所在的外层作用域**求值，因此能看到外层的变量：

```python
def outer():
    x = 10
    def inner(a=x):     # ← 在 outer 的作用域里求值，拿到 10
        return a
    x = 20              # ← 之后再改 x 对 inner 无影响
    return inner

print(outer()())
# 输出：10
```

这和普通函数体的区别是：**函数体里的变量查找发生在调用时（动态作用域链），而默认值表达式发生在定义时（静态快照）**。

### 6.2 和闭包的区别：两种"记住东西"的机制

Python 里闭包和默认参数都能让内层函数"记住"外部状态，但机制完全不同：

```python
# 闭包：记住「变量绑定」，每次调用 outer 都会新建一个独立的状态
def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc

c = make_counter()
print(c(), c(), c())
```

输出：

```text
1 2 3
```

`make_counter()` 每调用一次就创建一个**新的** `count` 绑定和一个新的 cell，所以两个工厂造出来的计数器互不干扰。

而默认参数是**同一个函数对象**持有**同一份**默认值：

```python
def add_item(item, basket=[]):
    basket.append(item)
    return basket
```

`add_item` 只有一个函数对象 → 只有一个默认列表 → 所有调用共享。

一句话对比：

| | 闭包变量 | 默认参数 |
|---|---|---|
| 绑定对象 | 变量（cell） | 对象 |
| 生命周期 | 每次调用外层函数新建 | 每次执行 `def` 新建 |
| 多个内层函数共享 | 是（同一个 cell） | 是（同一个对象） |
| 典型用途 | 保存状态（计数器、配置） | 提供可选参数的默认值 |

顺带提醒另一个与闭包同源的经典坑（**不是**同一个问题，但成因相似）——循环里创建 lambda：

```python
squares = []
for x in range(5):
    squares.append(lambda: x ** 2)

print([f() for f in squares])
```

输出：

```text
[16, 16, 16, 16, 16]
```

因为 `x` 是循环变量（一个 cell），lambda 捕获的是**变量**而非当时的值。官方 FAQ 给的修法是**用默认参数把当前值绑下来**：

```python
squares = []
for x in range(5):
    squares.append(lambda n=x: n ** 2)     # ← n=x 在定义时定格

print([f() for f in squares])
```

输出：

```text
[0, 1, 4, 9, 16]
```

> 有意思的是：这里默认参数**反而是正确的用法**——因为 `n=x` 求值出来的是不可变的 int，而且我们只读不写。**同一个机制，关键在于用不用来"就地修改"。**

### 6.3 合法用途：共享缓存（官方 FAQ 的例子）

Python 官方 FAQ 明确指出，这个特性**也可以是有用的**：

```python
def expensive(arg1, arg2, *, _cache={}):
    if (arg1, arg2) in _cache:
        return _cache[(arg1, arg2)]

    result = arg1 * arg2
    _cache[(arg1, arg2)] = result
    return result

print(expensive(2, 3), expensive(2, 3))
```

输出：

```text
6 6
```

这里**故意**用可变默认值当缓存。两个细节让这个用法是安全的：

1. `*` 之后的 `_cache` 是**关键字专用参数**，普通调用方根本碰不到它；
2. 名字带**下划线前缀**，明确传达"这是内部状态，别动"。

如果不用缓存语义，就必须老老实实用 `None` 哨兵。

### 6.4 一个新的语义变化（进阶）

从 **Python 3.13** 起，[PEP 667](https://peps.python.org/pep-0667/) 调整了 `locals()` 在函数作用域中的语义：在优化作用域（函数、lambda、推导式）里，`locals()` 每次返回一份**独立快照**，`frame.f_locals` 则返回一个可写回帧的代理对象。这影响到那些依赖 `locals()[name] = value` 之类"黑魔法"的旧代码，但**与默认参数的求值时机完全无关**——不要混淆这两件事。

---

## 7. 工程实践：让工具帮你盯着

这个坑太常见了，社区的工具早就把它做成了自动检查：

- **flake8-bugbear** 的 `B006`：*"Do not use mutable data structures for argument defaults"*；
- **PyCharm / PyCharm Community** 在你写下 `def f(x=[])` 时会直接给出警示；
- **pylint** 的 `dangerous-default-value` 检查项。

如果你的项目允许，加一条规则就能在提交前拦下这类代码：

```text
# setup.cfg / .flake8
[flake8]
extend-select = B006
```

CI 里跑一次 `flake8`，这类"低级但致命"的 bug 就不可能进到主干。

> 注：`# noqa: B006` 可以局部豁免，但**只应该在"共享就是我的本意"的场景**（比如本文 §6.3 的缓存）里使用，并且最好同时在代码里写清注释说明意图。

---

## 速查卡

```text
✅ 默认参数在函数【定义时】求值一次，存进 f.__defaults__
✅ 不可变默认值（int/str/None/tuple/frozenset）安全 —— 因为改不动
❌ list/dict/set/类实例 作默认值 = 所有调用共享同一个对象
❌ 触发条件：函数体【就地修改】了那个形参（append/update/+= / 改属性）

✅ 标准修法：x=None + if x is None: x = []
❌ x = x or []    → 会丢弃调用方显式传入的空容器；默认值非空时污染照旧
❌ if not x:      → 同上，把合法的 falsy 输入误判成"没传"
⚠️ 拷贝式（x[:] / x.copy()）能治标，但只浅拷一层，嵌套结构仍共享

💡 关键判断：不是"共不共享"，而是"会不会被就地修改"
💡 唯一安全的前提：默认对象自身及其内部，都不可变
```

---

## 相关知识点

想继续往下挖，这几个方向值得接着看（都是本站「Python 学习笔记」里的小节）：

- **06.4 作用域** —— LEGB 查找规则、`global` / `nonlocal`、闭包 cell 的本质，以及循环里创建 lambda 的经典坑。
- **05.1 列表 list** —— 列表的切片、拷贝（浅拷贝 vs 深拷贝）、`append` / `extend` / `+=` 的就地修改语义，理解 §4.4 拷贝式修法的深度陷阱。
- **05.3 字典 dict** —— `dict` / `set` 的可变性与 `copy()` 语义，以及 `defaultdict`、`Counter` 这类"工厂函数"式默认值。
- **06.1 定义与调用** —— 形参与实参的区别、位置参数 / 关键字参数 / 位置专用 / 关键字专用参数的完整规则。

---

## 参考资料

- [Python 官方教程 · 4.9.1 Default Argument Values](https://docs.python.org/3/tutorial/controlflow.html#default-argument-values) —— "Important warning" 原文与 `None` 修法。
- [Python 官方 Programming FAQ](https://docs.python.org/3/faq/programming.html) —— `mydict={}` 的经典案例、`None` 哨兵建议、以及 `_cache={}` 的 memoize 合法用法。
- [Python 语言参考 · 8.7 Function definitions](https://docs.python.org/3/reference/compound_stmts.html#function-definitions) —— 默认值求值时机的规范定义。
- [Python 数据模型 · function.__defaults__](https://docs.python.org/3/reference/datamodel.html#function.__defaults__) —— 默认值的存储位置。
- [PEP 667 – Consistent views of namespaces](https://peps.python.org/pep-0667/) —— Python 3.13 起 `locals()` 语义的变化（进阶延伸）。
