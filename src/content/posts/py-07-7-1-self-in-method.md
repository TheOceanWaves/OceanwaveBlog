---
title: "类方法里的 self 是什么？"
published: 2026-12-01T17:47:54
description: "self 从哪来、为什么第一个参数是它、调用时为什么不用传，以及力扣为什么必须写 class Solution。"
image: ''
tags: ["self", "类", "方法", "绑定"]
category: "面向对象"
module: "python"
chapter: "07"
chapterTitle: "面向对象"
section: "7.1"
sectionTitle: "类与对象"
draft: false
lang: ''
---

## 一句话答案

`self` 就是**当前这个对象自己**。它是「实例方法」的第一个参数，由 Python 在调用时自动传入，作用是让方法能访问「这个对象自己的属性和别的方法」。

```python
class Solution:
    def twoSum(self, nums, target):
        ...
```

调用 `sol.twoSum(nums, target)` 时，Python 实际执行的是：

```python
Solution.twoSum(sol, nums, target)
#                ↑ 这个 sol 就是 self
```

## self 从哪来：函数与实例的绑定

Python 里，「对象.方法(...)」这个写法会被翻译成「方法(对象, ...)」：

```python
sol = Solution()
sol.twoSum(nums, target)
# 等价于
Solution.twoSum(sol, nums, target)
```

实例方法**本质上就是个普通函数**，只不过它被塞进了类的 `__dict__`，通过实例访问时，Python 会自动把实例作为第一个实参传进去。

用普通函数验证一遍：

```python
def add(a, b):
    return a + b

class Calc:
    def add(self, a, b):
        return a + b

c = Calc()
c.add(1, 2)            # 3

Calc.add(c, 1, 2)      # 3  ← 手动把 self 传进去，效果相同
Calc.add(1, 2)         # TypeError: add() missing 1 required positional argument: 'b'
```

最后一行说明：**`self` 不是 Python 帮你省略的，它是一个实实在在的参数位**，只是通过实例调用时被自动填上了。

## 为什么要写 self：访问自己的属性

`self` 存在的意义是让方法能拿到「这一个对象」的数据：

```python
class Dog:
    def __init__(self, name):
        self.name = name        # 把参数存到实例属性上

    def bark(self):
        print(f"{self.name} 在叫")   # 通过 self 读回自己的属性

d = Dog("旺财")
d.bark()      # 旺财 在叫
```

- `self.name = name` —— 左边 `self.name` 是「给这个对象设置一个属性」，右边 `name` 是 `__init__` 收到的参数。**左右同名但含义完全不同**，这是初学最容易卡住的地方。
- `self.name` —— 读这个对象的属性。

如果去掉 `self`，方法就不知道自己该操作哪个对象，多个实例会互相覆盖。

## 名字必须叫 self 吗

**不是**。`self` 只是**约定俗成的名字**，换成别的也能跑：

```python
class Solution:
    def twoSum(this, nums, target):    # 能跑，但千万别这么写
        ...
```

但整个 Python 社区（PEP 8、几乎所有库、几乎所有教程）都用 `self`，理由是**一致性**：读别人的代码时，看到 `self` 立刻知道「这是当前对象」，不用去函数签名里确认第一个参数叫什么。IDE 和文档工具也默认按 `self` 处理。

## 常见误解

**误解 1：self 是关键字**
不是。`self` 只是普通参数名，你可以 `import self`（虽然没人这么干）。

**误解 2：self 指向父类 / 类本身**
不。`self` 指向**实例**。类本身要用 `cls`（配合 `@classmethod`）。

```python
class Solution:
    def __init__(self, nums):
        self.nums = nums          # 实例属性

    @classmethod
    def make(cls):                 # cls 指向类本身
        return cls()              # 所以这里能 cls()
```

**误解 3：调用时要把 self 传进去**
不用。写成 `sol.twoSum(a, b)` 即可；写成 `Solution.twoSum(sol, a, b)` 也对，但一般不这么写。

## 力扣为什么要求写 class Solution

因为**判题框架的接口约定**。力扣拿到你的代码后会：

1. `obj = Solution()` —— 实例化
2. `ans = obj.twoSum(nums, target)` —— 调用
3. 把 `ans` 和标准答案比对

所以这三件事必须成立：

| 要求 | 写错的后果 |
|---|---|
| 类名叫 `Solution` | 框架 `Solution()` 抛 `NameError` |
| 方法名叫 `twoSum` | 框架 `obj.twoSum(...)` 抛 `AttributeError` |
| 方法挂在实例上（不是 `@staticmethod`） | 框架调用方式对不上 |

**不是所有题目都要求类**。力扣官方现在多数题目的模板就是 `class Solution:`，有些老题目（如 `1. 两数之和` 的部分历史版本）也接受顶层函数：

```python
class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        ...
```

写类更保险，因为**所有题目通用**；写顶层函数只在部分题目可行。

顺带一提：现在很多力扣题目也接受**函数式**写法（把类名写成 `Solution` 但方法用 `@staticmethod`），但这不是通用约定，遇到判题报错时优先按模板来。

## 什么时候不需要 self

| 写法 | 要不要 self | 例子 |
|---|---|---|
| 实例方法 | 要 | `def twoSum(self, ...)` |
| 静态方法 `@staticmethod` | 不要 | 纯工具函数，不依赖对象状态 |
| 类方法 `@classmethod` | 不要，用 `cls` | 工厂方法、跨继承体系的构造 |

```python
class Solution:
    @staticmethod
    def helper(a, b):       # 没有 self
        return a + b

    @classmethod
    def create(cls):        # 没有 self，用 cls
        return cls()
```

## 相关知识点

- [`->` 返回类型注解详解](../py-06-6-3-return-type-annotation/) —— 同一个签名里的另一半
- [1. 两数之和](../lc-01-1-two-sum/) —— `self` 在真实判题代码里的位置
