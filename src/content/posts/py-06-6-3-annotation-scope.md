---
title: "为什么参数和返回值要标类型，局部变量却不用"
published: 2026-12-01T19:51:32
description: "参数和返回值是函数的对外契约，类型只能从签名获得；局部变量是内部实现，类型可以由赋值推断。"
image: ''
tags: ["类型注解", "typing", "List", "mypy", "局部变量"]
category: "函数与模块"
module: "python"
chapter: "06"
chapterTitle: "函数与模块"
section: "6.3"
sectionTitle: "返回值与多返回值"
draft: false
lang: ''
---

## 一句话答案

类型注解标注的是**函数的对外契约**，而不是「一切变量」。

- `nums: List[int]`、`target: int` 是**参数注解**：`nums` 是调用方传进来的，函数体里没有赋值语句，类型检查器无法从代码推断出来，所以只能由签名声明。更关键的是，**参数注解是整个函数体的类型来源**——`nums` 不标，它就退化成 `Any`，`x`、`nums[j]` 全跟着变成 `Any`，这行比较什么也检查不出来。
- `-> List[int]` 是**返回值注解**：它对应的是函数名 `twoSum` 的产出类型，而不是 `twoSum` 这个名字需要标类型。
- `i`、`j`、`x` 是**局部变量**：它们的类型可以从赋值语句推导出来，再写一遍就是冗余。

一句话概括：**能从代码里推出来的就别写，代码里推不出来的必须写。**

---

## 一、先分清三个位置：参数、返回值、局部变量

这段代码来自力扣 1. 两数之和：

```python
from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        for i, x in enumerate(nums):  # x=nums[i]
            for j in range(i + 1, len(nums)):  # 枚举 i 右边的 j
                if x + nums[j] == target:  # 满足要求
                    return [i, j]  # 返回两个数的下标
        # 这里无需 return，因为题目保证有解
```

签名这一行里其实有**三种不同的东西**：

```python
def twoSum(self, nums: List[int], target: int) -> List[int]:
#   ^^^^^^^     ^^^^  ^^^^^^^^^^   ^^^^^^^^^^^  ^^^^^^^^^^^^
#   函数名      self   参数注解      参数注解        返回值注解
```

- `twoSum` 是**函数名**。它本身不是一个变量，不需要「定义类型」。你说它「需要定义类型」，准确讲是指它**返回的东西**有类型，也就是 `-> List[int]` 这个返回值注解。
- `nums: List[int]` 和 `target: int` 是**参数注解**。
- `i`、`j`、`x` 在函数体内部，是**局部变量**，一个注解都没有。

参数注解和返回值注解写在签名上，描述的是「这个函数怎么被调用、调用完会得到什么」；局部变量写在函数体里，属于**内部实现细节**，外面的人看不到、也不需要关心。

---

## 二、参数和返回值必须标，因为它们的类型没有别的来源

### 2.1 参数的类型，函数体里推不出来

这是最根本的原因。考虑 `nums` 这个名字：

```python
def twoSum(self, nums: List[int], target: int) -> List[int]:
    for i, x in enumerate(nums):
```

`nums` 是**调用方传进来的**。函数体里从头到尾没有出现过 `nums = ...` 这样的赋值语句，所以任何静态检查器都无从知道它的类型。

反过来看 `i`：

```python
for i, x in enumerate(nums):
```

`i` 是循环变量，类型直接由 `enumerate` 的返回类型决定。而 `enumerate` 的元素类型来自它的参数 `nums`——**`nums` 的类型又来自签名上的注解**。推导链的起点就在签名上。

所以链条是这样的：

```
nums: List[int]  ←── 唯一来源：签名上的注解
      │
      ▼
enumerate(nums) → 元素类型 int
      │
      ▼
i: int,  x: int
      │
      ▼
nums[j] → int
```

起点是注解，中间全是推导。**起点不能省**。

### 2.2 漏掉参数注解的代价：整个函数失去类型检查能力

看这个「漏标注」的对照版本：

```python
from typing import List

class Solution:
    def twoSum(self, nums, target: int) -> List[int]:  # nums 没有注解
        for i, x in enumerate(nums):
            for j in range(i + 1, len(nums)):
                if x + nums[j] == target:
                    return [i, j]
        return []
```

这个版本**在运行时完全正常**（本机 Python 3.11 实跑）：

```
漏注解版本仍能跑: [0, 1]
其 __annotations__ = {'target': <class 'int'>, 'return': typing.List[int]}
```

但站在类型检查器的视角，它已经坏掉了：

- `nums` 没有注解，也就没有任何地方声明它的类型，于是它被当作 `Any`（mypy）或 `Unknown`（pyright）。
- `enumerate(nums)` 的元素类型随之退化为 `Any`，所以 `x` 是 `Any`。
- `nums[j]` 同样是 `Any`。
- 于是 `x + nums[j] == target` 这行**什么也检查不出来**——因为参与运算的两边都是「什么类型都可能是」的类型。哪怕你把 `nums` 换成一个装字符串的列表，`x + nums[j]` 该报错也不会报错。
- `return [i, j]` 会被推成 `list[Any]`，与声明的 `List[int]` 对不上，注解和实际产出脱节。

mypy 官方文档把这条规则写得很直白：**只要表达式中有一个参与者的类型是 `Any`，它就不会报错**。原文的示例是 `def foo(a) -> str: return '(' + a.split() + ')'`，文档明确写着 "No error!"，并解释原因——"if the type of `a` is unknown, then the type of `a.split()` is also unknown, so it is inferred as having type `Any`, and it is no error to add a string to an `Any`"。

mypy 还专门有一条错误码叫 `[annotation-unchecked]`，用于提醒你这件事：当函数里有注解但**缺少返回类型注解**时，mypy 会提示 "By default, the bodies of untyped functions are not checked, consider using `--check-untyped-defs`"。这条提示本身就是「注解决定了检查范围」的证据。

### 2.3 返回值注解的三个作用

`-> List[int]` 干三件事：

1. **告诉调用方能拿到什么**。别人写 `idx, val = sol.twoSum(...)` 时，`val` 的类型就是 `int`。
2. **让检查器核对函数体**。`return [i, j]` 推成 `list[int]`，和 `List[int]` 一致，通过。
3. **在实现里发现不一致**。如果函数体某条路径返回了 `None`（下面会讲这个坑），检查器会指出来。

注意第 2 条和第 3 条：返回注解既是**承诺**，也是**被检查的对象**。

---

## 三、局部变量不标，因为类型可以推断出来

静态检查器（mypy / pyright）都会做**局部类型推断**：从赋值语句推导出变量的类型，并沿控制流收窄（narrowing）。

回到那段代码，逐个看这三个变量是怎么被推出来的：

| 变量 | 出现在哪 | 推导依据 | 推断结果 |
|---|---|---|---|
| `i` | `for i, x in enumerate(nums)` | `enumerate` 的第一个产出是下标，恒为 `int` | `int` |
| `x` | `for i, x in enumerate(nums)` | `enumerate` 的第二个产出是元素，类型 = `nums` 的元素类型 = `int` | `int` |
| `j` | `for j in range(i + 1, len(nums))` | `range(...)` 产出 `int` | `int` |

本机运行时验证（Python 3.11.15 实跑）：

```
  i = 0 <class 'int'> | x = 2 <class 'int'>
    j = 1 <class 'int'> | len(nums) = 4 <class 'int'>
```

注意 `x` 的类型是**通过 `nums` 的注解一路推下来的**。如果 `nums` 的注解没了，`x` 也就没了——这正好印证了 2.2 节。

再看 `i + 1` 和 `len(nums)`：前者是 `int + int = int`，后者 `len` 永远返回 `int`。这些都不需要额外声明。

**再写一遍就是冗余。** mypy 的官方文档明确把注解定位成「覆盖推断结果」的手段，而不是「必须重复一遍已知信息」：

```python
x: int | str = 1
```

这里的注解起作用，是因为它**放宽**了 `x` 的类型（否则推断出来只是 `int`）。而给 `i`、`j`、`x` 再标一遍 `int`，不会提供任何新信息。

这条惯例的来源要说清楚：**PEP 484 规定的只是函数签名的注解写法**，它并没有要求给局部变量加注解；到了局部变量这一层，通行做法就是不标（mypy 官方文档与 Google Python 风格指南都是如此）。函数签名是公开接口，函数体是内部实现。

---

## 四、注解在运行时到底存了什么

这一节要区分清楚两件事：**运行时行为**和**静态检查器行为**。下面所有输出都是本机 Python 3.11.15 实跑结果。

### 4.1 注解被存进 `__annotations__` 字典

```python
from typing import List
import typing, inspect

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        for i, x in enumerate(nums):
            for j in range(i + 1, len(nums)):
                if x + nums[j] == target:
                    return [i, j]

print(Solution.twoSum.__annotations__)
print(typing.get_type_hints(Solution.twoSum))
print(inspect.signature(Solution.twoSum))
```

实跑输出：

```
{'nums': typing.List[int], 'target': <class 'int'>, 'return': typing.List[int]}
{'nums': typing.List[int], 'target': <class 'int'>, 'return': typing.List[int]}
(self, nums: List[int], target: int) -> List[int]
```

三个要点：

- 字典的键是**参数名**，外加一个特殊键 `'return'` 存返回值类型。所以你看到 `'return'` 和 `'nums'` 并列，不是笔误。
- `'return'` 这个键名是 Python 规定好的，不能改。
- `__annotations__` 里存的是**对象本身**（`typing.List[int]` 这个泛型别名），不是字符串。

### 4.2 `typing.get_type_hints()` 能取出并解析

`get_type_hints()` 是官方推荐的读取接口。它的价值在于**能处理字符串形式的注解**（前向引用），而且会自动求值。

配合 `from __future__ import annotations` 时差别更明显——那时注解被存成字符串：

```python
from __future__ import annotations
from typing import List

class S:
    def f(self, nums: List[int], target: int) -> List[int]:
        return [0, 1]

print(S.f.__annotations__)
print(typing.get_type_hints(S.f))
```

实跑输出：

```
{'nums': 'List[int]', 'target': 'int', 'return': 'List[int]'}
{'nums': typing.List[int], 'target': <class 'int'>, 'return': typing.List[int]}
```

### 4.3 `List[int]` 不是一个真正的类

这是个常见误解。`List[int]` 是个「泛型别名」对象，不是类：

```python
from typing import List
import typing

print(type(list[int]), type(List[int]))
print(typing.get_origin(list[int]), typing.get_origin(List[int]))
print(list[int] == List[int])
```

实跑输出：

```
<class 'types.GenericAlias'> <class 'typing._GenericAlias'>
<class 'list'> <class 'list'>
False
```

所以：

```python
from typing import List
try:
    isinstance([], List[int])
except TypeError as e:
    print('TypeError:', e)
```

实跑输出：

```
TypeError: Subscripted generics cannot be used with class and instance checks
```

而 `isinstance([], list)` 是 `True`——**要判断运行时类型，用 `list`，不要用 `List[int]`**。

顺带一个反直觉的点：`list[int] == List[int]` 居然是 `False`。两者 `get_origin` 都是 `list`，在类型检查器眼里完全等价，但在运行时是两个不同实现的对象。**别用 `==` 比较两种写法是否等价。**

### 4.4 传错类型不会在运行时报错

注解不参与运行时检查，这是 Python 官方文档写在最前面的：

> Note: The Python runtime does not enforce function and variable type annotations. They can be used by third party tools such as type checkers, IDEs, linters, etc.

实测一下，把 `target` 传成字符串：

```python
s = Solution()
print(repr(s.twoSum([2, 7, 11, 15], '9')))      # target 是 str，注解声明的是 int
print(s.twoSum(['a', 'b'], 'ab'))                # nums 是 list[str]，注解声明的是 List[int]
```

实跑输出：

```
None
[0, 1]
```

第二行尤其能说明问题：`nums` 明明声明是 `List[int]`，我却传了字符串列表，而 `'a' + 'b' == 'ab'` 恰好成立，函数照常返回 `[0, 1]`。**注解不会拦你，只有检查器会。**

关于注解为什么不影响运行时、Python 内部怎么存储它们，可以看 [《-> 是什么意思？Python 函数返回类型注解详解》](../py-06-6-3-return-type-annotation/)，那一篇专门拆解 `->` 的语法结构和三种注解形态，这里不重复。

---

## 五、什么时候局部变量确实需要标注

有三种真实场景，标注不是冗余而是**必需**。

### 5.1 空容器：元素类型无从判断

```python
def build() -> None:
    result = []        # mypy: error: Need type annotation for "result"
    result.append(1)
```

`[]` 这个字面量没告诉检查器里面该装什么。mypy 会报 `var-annotated` 错误码：

> Need type annotation for "result" (hint: "result: list[<type>] = ...")

解决方法是显式标注：

```python
def build() -> None:
    result: list[int] = []
    result.append(1)
```

mypy 官方文档提到一个例外：如果紧接着在**同一作用域**里做了 `append`，mypy 有时能顺着推断出来。但这只是缓解，不是保证——**显式标注始终是稳妥做法**。

pyright 的视角略有不同：它把 `[]` 推成 `list[Unknown]`，本身不报错，但在 strict 模式下会触发 `reportUnknownVariableType` 诊断，文案是 `Type of "result" is partially unknown`（在 standard 模式下该规则默认是 `"none"`，不报）。

### 5.2 先赋 `None`、后面再赋别的类型

```python
def parse(flag: bool) -> int | None:
    value = None      # 先占位
    if flag:
        value = 5
    return value
```

`value` 第一次赋值是 `None`，如果按「首次赋值定义类型」的规则推，它就只能是 `None`，后面赋 `5` 就冲突了。

显式标注成联合类型即可：

```python
def parse(flag: bool) -> int | None:
    value: int | None = None
    if flag:
        value = 5
    return value
```

mypy 的官方文档把这种情况归到 `var-annotated` 错误码下，原文说："This typically happens when you initialize a variable with an empty collection or `None`."

注意联合类型的写法：`int | None` 是 Python 3.10+ 的语法；更早的版本用 `Optional[int]`。

### 5.3 类属性：要在类体或 `__init__` 里声明类型

类属性比局部变量多一层考虑：它会出现在类的**公共接口**上，别人会访问 `obj.count`。

```python
class Counter:
    def __init__(self) -> None:
        self.count: int = 0

    def bump(self) -> None:
        self.count += 1
```

pyright 的文档区分了三种属性：纯类变量（用 `ClassVar[int]` 标注）、普通类变量（在类体里声明 `x: int`）、纯实例变量（在 `__init__` 里用 `self.x: int` 声明）。上面这个 `self.count: int = 0` 就是「纯实例变量」的写法——它不能通过 `Counter.count` 访问。

对于初值就是空容器或 `None` 的属性，标注更是必需：

```python
class Bundle:
    def __init__(self) -> None:
        self.items: list[str] = []   # 不标注则 mypy 报 var-annotated
```

实测运行时行为（Python 3.11.15）：

```
  类属性 d.count = 5
  Demo.__annotations__ = {}
```

注意 `Demo.__annotations__` 是空的——因为 `self.count: int = 0` 写在 `__init__` **方法体内**，属于函数作用域的局部注解，运行时既不求值也不保存。而写在**类体**里的属性标注才会进 `__annotations__`：

```python
y: list[int] = []          # 模块级
print(__annotations__)      # {'y': list[int]}
```

---

## 六、易错点

### 6.1 注解不改变运行时行为

一句话带过：注解是给检查器和 IDE 看的，Python 解释器不执行它。细节（`__annotations__` 存储、字符串注解、`from __future__ import annotations`）见 [《-> 是什么意思？Python 函数返回类型注解详解》](../py-06-6-3-return-type-annotation/)。

### 6.2 `-> List[int]` 与「这里无需 return」的矛盾

这是那段代码里一个**真实存在的不一致**，值得点出来。

代码写的是：

```python
        # 这里无需 return，因为题目保证有解
```

但函数体确实存在一条「正常走完、不 return」的路径——**无解的时候**。Python 此时隐式返回 `None`：

```python
print(repr(s.twoSum([2, 7, 11, 15], 100)))   # 无解
```

实跑输出：

```
None
```

可是签名声明的是 `-> List[int]`，`None` 不是 `List[int]`。**注解和实现对不上。**

- **在 mypy 里**：这条会报 `return` 错误码，原文是 "Missing return statement"——"If a function has a non-None return type, mypy expects that the function always explicitly returns a value (or raises an exception). The function should not fall off the end of the function, since this is often a bug." 这个错误码是**默认开启**的，不需要 `--strict`。
- **在 pyright 里**：会报 `reportReturnType` 诊断（basic 模式下默认即为 `"error"`），文案是 `Function with declared return type "List[int]" must return value on all code paths`。

题目保证有解，所以这段代码能通过力扣。但**力扣的判题保证 ≠ 类型正确**。要消掉这个矛盾，两种写法都行：

```python
# 写法一：兜底返回（保持 List[int] 契约）
def twoSum(self, nums: List[int], target: int) -> List[int]:
    for i, x in enumerate(nums):
        for j in range(i + 1, len(nums)):
            if x + nums[j] == target:
                return [i, j]
    return []          # 无解时返回空列表
```

```python
# 写法二：如实声明可能没有结果
def twoSum(self, nums: List[int], target: int) -> List[int] | None:
    ...
    return None
```

这道题本身的算法拆解和「为什么可以只枚举 `j > i`」在 [力扣 1. 两数之和](../lc-01-1-two-sum/) 那一篇里，这里不重复。

### 6.3 `List` vs `list`：老写法已被弃用

```python
from typing import List   # Python 3.9 之前的写法
```

PEP 585 之后，标准库自带的容器类本身就支持 `[]` 下标了，**直接写 `list[int]` 就行**：

```python
def twoSum(self, nums: list[int], target: int) -> list[int]:
```

Python 3.11 的官方文档在「Deprecated aliases」一节写得很清楚：

> The redundant types are deprecated as of Python 3.9. However, while the aliases may be removed at some point, removal of these aliases is not currently planned. As such, no deprecation warnings are currently issued by the interpreter for these aliases.

也就是说：**`typing.List` 在文档层面已标记为 deprecated，但解释器目前不会发 `DeprecationWarning`**，所以你的老代码不会突然报警告。官方文档同时写明「目前并未计划移除这些别名」，所以它们会一直可用，且解释器不会为它们发弃用警告。

实测确认本机 3.11.15 重新导入 `typing` 时**没有任何警告**（`warnings.catch_warnings` 捕获结果为空列表）。

pyright 也有对应开关：`deprecateTypingAliases`，默认 `"false"`，可以手动打开来标记这些老写法。

**结论**：新代码一律写 `list[int]`；`typing.List` 属于历史写法，不必恐慌，但也不该再新增。

另外 `List` 的文档还建议：给参数标注时优先用抽象类型（如 `Sequence[int]`、`Iterable[int]`）而不是具体类型，这样调用方传元组、列表等都能接受。

```python
from typing import Sequence

def total(values: Sequence[int]) -> int:
    return sum(values)

print(total([1, 2, 3]))   # 6
print(total((1, 2, 3)))   # 6
```

`Sequence` 的原始类型是 `collections.abc.Sequence`（`typing.get_origin(Sequence[int])` 就是它），它描述的是「按顺序、能取下标、但不保证能改」的序列。运行时它照样什么都收——**宽的是检查器那一侧**。

前提是这个函数**只读不改**：一旦你打算在函数里 `values.append(...)`，就必须写 `List[int]`，因为 `Sequence` 保证不了可修改。三种写法的完整选型见同小节《[-> 是什么意思？Python 函数返回类型注解详解](../py-06-6-3-return-type-annotation/)》里的「三种写法怎么选」。

### 6.4 标了注解不等于类型安全

注解是**给人看的承诺**，不是运行时护栏。三个常见误解：

1. **注解写错，运行时照样出错。** 写成 `nums: list[int]` 但实际传字符串列表，解释器不会拦你——4.4 节实测过，`['a', 'b']` 照样跑出 `[0, 1]`。
2. **注解只覆盖你写了的部分。** `def f(a, b: int)` 里 `a` 依然是 `Any`，检查器对涉及 `a` 的运算全部放行。
3. **检查器也不是运行时护栏。** mypy/pyright 报的错要等你去跑检查才知道；即使报了错，Python 解释器照常执行。

所以正确的期待是：**类型注解 + 静态检查 = 把一大类错误提前到写代码的时候发现**，而不是「从此不会有类型错误」。

---

## 七、什么该标、什么不必标

| 位置 | 要不要标 | 原因 |
|---|---|---|
| 函数参数 | **必须标** | 类型没有别的来源；参数注解是整个函数体的类型来源 |
| 函数返回值 | **必须标** | 是对外契约，也是检查器核对函数体的依据 |
| 函数体里的普通局部变量 | **不必标** | 类型可由赋值语句推断，写了是冗余 |
| 循环变量（`i`、`j`） | **不必标** | 由 `enumerate` / `range` 的返回类型决定 |
| 空容器（`result = []`） | **要标** | 元素类型无从推断，检查器会报 `var-annotated` |
| 先 `None` 后赋值的变量 | **要标** | 首次赋值是 `None`，不标会与后续赋值冲突 |
| 类属性 | **要标** | 属于类的公共接口；初值为空容器或 `None` 时更是必需 |
| `self` / `cls` | **不必标** | 类型由所在类决定，检查器会自动推断 |
| `self` 机制本身 | 见 | 签名里 `self` 的作用见 [self 在方法里的作用](../py-07-7-1-self-in-method/) |

---

## 小结

回到最初的问题：

- **`nums`、`target` 要标**，因为它们是**调用方传进来的**，函数体里没有赋值语句，类型检查器推不出来；而且 `nums` 的注解是 `x`、`nums[j]` 这些局部变量类型的**推导起点**。
- **`twoSum` 要标**，准确说是它的**返回值**要标——`-> List[int]` 描述的是这个函数对外承诺产出什么，同时也是检查器核对函数体的依据。
- **`i`、`j`、`x` 不用标**，因为它们的类型**能从赋值语句推出来**：`nums: List[int]` → `enumerate` 产出 `int` → `i`、`x` 是 `int`；`range(...)` → `j` 是 `int`。

判断标准就一句：**能从代码里推出来的就别写，代码里推不出来的必须写。**
