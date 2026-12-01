---
title: "-> 是什么意思？Python 函数返回类型注解详解"
published: 2026-12-01T17:47:53
description: "从 def 签名到 -> 返回值注解，看懂 List[int] 这类标注到底做了什么、为什么运行时不报错、以及什么时候该用。"
image: ''
tags: ["类型注解", "返回值", "typing", "List"]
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

`->` 是**返回类型注解**（return type annotation），写在函数参数列表的右括号后面，声明「这个函数会返回什么类型的值」。

```python
def add(a: int, b: int) -> int:
    return a + b
```

读作：「`add` 接收两个 `int`，返回一个 `int`」。

**它不改变函数的任何运行时行为**——Python 不检查、不拦截、不报错。它是一份写给人和工具看的「契约说明书」。

## 把 def 签名彻底拆开

```python
def twoSum(self, nums: List[int], target: int) -> List[int]:
```

| 片段 | 名称 | 作用 |
|---|---|---|
| `def` | 定义关键字 | 声明「下面要定义一个函数」 |
| `twoSum` | 函数名 | 调用时用它 |
| `self` | 参数 | 实例自身，方法里由 Python 自动传入（详见 [类方法里的 self 是什么？](../py-07-7-1-self-in-method/)） |
| `nums: List[int]` | 参数 + 参数类型注解 | 声明 `nums` 应该是「整数列表」 |
| `target: int` | 参数 + 参数类型注解 | 声明 `target` 应该是整数 |
| `-> List[int]` | **返回值类型注解** | 声明返回值是「整数列表」 |

注意 `:` 和 `->` 的分工：

- `:` 在**参数**后面，标的是「这个参数是什么类型」
- `->` 在**整个参数列表**后面，标的是「**返回值**是什么类型」

```text
def twoSum( self , nums : List[int] , target : int ) -> List[int] :
              │          │                     │              │
              │          └ 参数注解             │              └ 返回值注解
              └ 参数（无注解）
```

## `List[int]` 是什么

`List` 不是 Python 内置的名字，它是 `typing` 模块提供的「泛型别名」，表示「里面装 int 的列表」。

```python
from typing import List

def twoSum(self, nums: List[int], target: int) -> List[int]:
```

`List[int]` 可以拆成两部分：

- `List` —— 「列表」这个容器类型
- `[int]` —— 「容器的元素类型是 int」

类似的还有 `Dict[str, int]`（键是字符串、值是整数的字典）、`Tuple[int, str]`、`Set[float]` 等，都来自 `typing`。

再把整个参数标注 `nums: List[int]` 拆开，就是三段：

| 片段 | 身份 | 说明 |
|---|---|---|
| `nums` | 参数名 | 调用方传进来的那个值，运行时就是个普通对象 |
| `:` | 分隔符 | Python 规定「参数名 + 冒号 + 类型」就是参数注解 |
| `List[int]` | 类型表达式 | 泛型别名，可以任意复杂（`Dict[str, list[int]]` 也合法） |

整串读作：**「`nums` 是一个装 int 的列表」**。

注意它**没有定义** `nums`，只是**声明**它——真正的赋值还是靠函数调用时传进来的那个值，注解不创建变量、不做转换、也不检查（见下文「关键：注解不影响运行」）。

### 三种写法怎么选

同一件事常见三种标注，选哪个取决于「你想表达多精确的约束」：

```python
from typing import List, Sequence

def a(nums: List[int]) -> None: ...      # 精确：就是列表
def b(nums: list[int]) -> None: ...      # 同上，3.9+ 内置写法，不用 import
def c(nums: Sequence[int]) -> None: ...  # 更宽：列表、元组等只读序列都能接受
```

- `List[int]` 与 `list[int]` 在类型检查器眼里**完全等价**（`typing.get_origin` 两者都是 `list`），只是后者要 3.9+ 且不用 import；运行时它们是两个不同对象（`list[int] == List[int]` 是 `False`）。
- `Sequence[int]` 是**更抽象**的写法：`collections.abc.Sequence` 描述的是「按顺序、能取下标、但不保证能改」的序列。运行时它照样什么都收，宽的是**检查器**那一侧。

什么时候该用 `Sequence[int]`？当参数**只被读取、不被修改**时，用抽象类型比用具体类型好——调用方传元组、列表、各种自定义序列都能接受，函数却不需要承诺「我会原地改它」：

```python
from typing import Sequence

def total(values: Sequence[int]) -> int:
    return sum(values)

total([1, 2, 3])   # 6
total((1, 2, 3))   # 6
```

反过来，如果你打算在函数里 `values.append(...)` 或 `values[0] = ...`，那就必须写 `List[int]`，因为 `Sequence` 保证不了可修改。

**为什么力扣的题目里到处是 `List[int]` 而不是 `list[int]`？**
因为 `list[int]` 这种写法要 **Python 3.9+** 才支持，而力扣要兼容更早的版本（3.8），所以统一用 `typing.List`。两种写法在 3.9+ 完全等价：

```python
from typing import List   # 3.8 起可用
def f(x: List[int]) -> List[int]: ...

def f(x: list[int]) -> list[int]: ...   # 3.9+ 才可用，不用 import
```

## 关键：注解不影响运行

这是最容易误解的一点。下面这段代码**能正常跑通**，Python 一点意见都没有：

```python
from typing import List

def twoSum(self, nums: List[int], target: int) -> List[int]:
    return "我根本不是列表"

result = Solution().twoSum([1, 2], 3)
print(result)      # 我根本不是列表
```

传错类型同样不报错：

```python
Solution().twoSum("这不是列表", "这也不是整数")   # 照样调用成功
```

因为类型注解在**函数定义时**只是被存进了 `__annotations__` 这个字典里：

```python
print(Solution.twoSum.__annotations__)
# {'nums': typing.List[int], 'target': <class 'int'>, 'return': typing.List[int]}
```

它就是一份「贴”在函数上的说明文字。真正会检查类型的，是 mypy、pyright 这类**静态类型检查器**：

```bash
$ mypy solution.py
error: Argument 1 to "twoSum" has incompatible type "str"; expected "List[int]"
```

这类工具在不运行代码的前提下，靠注解推断类型错误，交给 CI 去卡。

## 那写它到底有什么用

**1. IDE 智能补全**

```python
from typing import List

def make_tags(names: List[str]) -> List[str]:
    return [f"#{n}" for n in names]

tags = make_tags(["a", "b"])
tags.append(123)    # IDE 在这里画红线：Argument 1 to "append" has incompatible type "int"
```

没有注解时，IDE 只能按类型推断猜 `names` 是什么；有了 `List[str]`，它知道 `names` 是字符串列表，于是能提示你 `append` 只接受字符串。

**2. 提前发现错误（配合 CI）**

项目里跑一次 `mypy .`，所有类型不匹配的地方一次性暴露，不用等线上炸。

**3. 当文档用**

`def twoSum(self, nums: List[int], target: int) -> List[int]:` 一眼就知道输入输出契约，比在 docstring 里用自然语言描述「参数是一个整数列表，返回一个整数列表」更紧凑也更可被工具读取。

## 三种注解的完整形态

```python
from typing import List, Optional

# 1. 参数注解
def f(a: int, b: str = "hi") -> None: ...

# 2. 返回值注解
def f() -> List[int]: ...

# 3. 变量注解（Python 3.6+）
count: int = 0
names: List[str] = []
```

`-> None` 表示「这个函数不返回有意义的结果」，它内部只做副作用（比如写文件、打印）。`None` 也是 Python 里 `return` 不带值的默认结果。

## 几个实用约定

- **默认不加注解**：脚本、小工具、一次性代码，加注解是负担。公开 API、库代码、团队协作代码、给人看的示例代码，加注解收益最大。
- **可空要标出来**：`Optional[str]` 等价于 `str | None`（3.10+），表示「可能是字符串，也可能是 None」。
- **返回多种类型**：`-> int | str` 或 `-> Union[int, str]`。
- **参数是容器**：优先写抽象类型（`Sequence[int]`、`Iterable[int]`）而不是具体类型（`List[int]`），这样调用方传元组、列表都能接受；确实要在函数里修改内容时才用 `List[int]`。另外 `List[int]` 而不是 `list[int]` 是为了兼容 3.8 老版本。

## 和力扣的关系

力扣的模板强制你写 `class Solution` 和固定的方法签名，注解是它模板的一部分。但**你完全可以不写注解**：

```python
class Solution:
    def twoSum(self, nums, target):
        ...
```

力扣的判题不检查注解，Python 也不检查。模板里写 `List[int]` 主要是为了**给学习者一个规范示例**——真实项目里函数签名长这样，是因为团队约定和工具链需要，不是因为「不写就报错」。

## 相关知识点

- [类方法里的 self 是什么？](../py-07-7-1-self-in-method/) —— 签名里 `self` 这一段的机制
- [1. 两数之和](../lc-01-1-two-sum/) —— 真实使用 `-> List[int]` 的场景
