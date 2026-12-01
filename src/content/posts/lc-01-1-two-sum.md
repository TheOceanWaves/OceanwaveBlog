---
title: "1. 两数之和"
published: 2026-12-01T17:47:51
description: "把 def 签名逐段拆开讲，再看双层循环怎么枚举所有下标对，以及哈希表为什么能把它从 O(n²) 压到 O(n)。"
image: ''
tags: ["哈希表", "数组", "双指针"]
category: "哈希"
module: "leetcode"
chapter: "01"
chapterTitle: "哈希"
section: "1"
sectionTitle: "1. 两数之和"
draft: false
lang: ''
---

## 题目

给定一个整数数组 `nums` 和一个整数 `target`，找出数组中和为 `target` 的**两个**整数，返回它们的下标。

- 每种输入只会对应一个答案
- 同一个元素不能重复使用
- 返回顺序任意

```text
输入：nums = [2, 7, 11, 15], target = 9
输出：[0, 1]        # 因为 nums[0] + nums[1] == 2 + 7 == 9
```

## 这段代码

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

## 逐行拆解

### `class Solution:` —— 为什么必须写成类

力扣的判题框架会做三件事：实例化这个类 → 调用 `obj.twoSum(nums, target)` → 把返回值和标准答案比对。

所以 `class Solution` 不是风格偏好，而是**接口约定**：方法名必须叫 `twoSum`，必须挂在实例上，参数顺序必须是 `(nums, target)`。名字写错或写成顶层函数，判题会直接找不到方法。

### `def twoSum(self, nums: List[int], target: int) -> List[int]:`

这一行可以拆成四段：

```text
def  twoSum  ( self ,  nums : List[int] ,  target : int )  ->  List[int] :
│     │        │       │            │              │            │          │
│     │        │       │            │              │            │          └ 返回值类型注解
│     │        │       │            │              │            └ 返回值类型注解
│     │        │       │            │              └ 参数 target，类型是 int
│     │        │       │            └ 参数 nums，类型是 List[int]
│     │        │       └ 实例自身，调用时不用传
│     │        └ 方法名
│     └ 定义一个函数
└ 定义一个函数
```

- `def` —— 定义函数的关键字
- `twoSum` —— 方法名，判题按这个名字调用
- `self` —— 实例自身，调用时由 Python 自动传入，所以调用侧写 `sol.twoSum(nums, target)` 只有两个实参
- `nums: List[int]`、`target: int` —— **参数类型注解**
- `-> List[int]` —— **返回值类型注解**，表示这个方法返回「整型列表」，而不是元组、不是 None

注解部分（`: List[int]` 和 `-> List[int]`）**在运行时完全不做检查**，它只服务于 IDE 补全和 mypy / pyright 这类静态类型检查器。详见 [Python 条目：-> 是什么意思？Python 函数返回类型注解详解](../py-06-6-3-return-type-annotation/)，`self` 的机制见 [Python 条目：类方法里的 self 是什么？](../py-07-7-1-self-in-method/)。

### `for i, x in enumerate(nums)` —— 外层循环：固定左端点

`enumerate` 在遍历时同时给出**下标和值**：

```python
for i, x in enumerate(nums):
    # i 是下标，x 是值
    # nums = [2, 7, 11, 15] 时依次是 (0, 2)、(1, 7)、(2, 11)、(3, 15)
```

拆成等价写法就是：

```python
for i in range(len(nums)):
    x = nums[i]
```

`enumerate` 的用法细节见 [Python 条目：for 循环、enumerate 与 range 的组合用法](../py-03-3-2-for-enumerate-range/)。

### `for j in range(i + 1, len(nums))` —— 内层循环：只扫右半边

`range(i + 1, len(nums))` 产生 `i+1, i+2, ..., len(nums)-1` 这一串整数。**起点是 `i + 1` 而不是 `0`**，这一步是整段代码的关键设计：

1. **避免自己和自己配对**。若 `j` 可以等于 `i`，当 `2 * nums[i] == target`（例如 `nums = [3, 3], target = 6`）就会错误地返回 `[0, 0]`，而题目要求两个不同元素。
2. **避免重复枚举**。`j > i` 意味着每一对下标 `(i, j)` 只会被访问一次：`(0, 1)` 在 `i=0` 时处理，`(1, 0)` 永远不会出现。
3. **提前剪枝**。内层循环平均只跑 `n/2` 次，总量从 `n²` 降到 `n(n-1)/2`。

注意 `range` 的三个参数是 `[起点, 终点)`，**终点取不到**。所以 `range(i + 1, len(nums))` 恰好覆盖 `i` 右边的所有下标，不会越界。

### `if x + nums[j] == target: return [i, j]`

`x` 固定后，只要 `target - x` 在右边出现过，就找到答案了。`return` 立刻结束整个方法——不只是跳出内层循环，而是直接返回方法，后面的代码一行都不会执行。

### 「这里无需 return」

Python 的函数**没有返回值时默认返回 `None`**，不像 C / Java 那样编译报错。所以「漏写 return」在 Python 里是合法的，语法层面不会提示你。

但这段代码不写 `return` 是**有前提的**：题目承诺「每种输入只会对应一个答案」，且保证有解。所以循环**必然**会在某一次 `if` 成立时 return，函数体不会「走完」到注释那一行。

如果题目改成「不存在解时返回 `[]`」，就必须补上：

```python
        return []   # 兜底：没有找到任何一对
```

### `return [i, j]` —— 返回列表而不是元组

题目要的是「下标数组」，力扣的判题对 `[0, 1]` 和 `(0, 1)` 是分别处理的，所以要按题目要求返回**列表**。题目说「返回顺序任意」，所以返回 `[i, j]`（小下标在前）完全合法。

## 算法思路

一句话：**枚举所有「左端点 i + 右端点 j 且 j > i」的下标对，检查两数之和是否等于 target。**

写成步骤：

1. 外层循环依次固定左端点 `i`，同时用 `x = nums[i]` 把它锁住
2. 内层循环从 `i + 1` 开始向右扫，把所有可能的右端点 `j` 试一遍
3. 一旦 `x + nums[j] == target`，立刻返回 `[i, j]`

思路内核是「**换问题**」：直接问「哪两个数加起来是 target」不好枚举，改成问「固定 `nums[i]`，右边有没有 `target - nums[i]`」就好枚举了。

## 复杂度

| | 暴力解法（本段代码） | 哈希表解法 |
|---|---|---|
| 时间 | `O(n²)` | `O(n)` |
| 空间 | `O(1)` | `O(n)` |
| 思路 | 枚举所有下标对 | 边遍历边查表 |

`n = 10⁵` 时暴力解要跑约 50 亿次加法，Python 里会明显超时——这是本题只给「数组长度不超过 10⁴」时暴力能过的原因。

## 更优解：哈希表，一次遍历

核心转化：**固定 `nums[i]`，我们要找的是 `target - nums[i]` 有没有出现过。**

用字典把「值 → 已出现过的下标」记下来，遍历到 `i` 时先查 `target - nums[i]`，查到了就说明之前有个元素正好配对成功。

```python
from typing import List

class Solution:
    def twoSum(self, nums: List[int], target: int) -> List[int]:
        seen = {}                     # 值 -> 下标
        for i, x in enumerate(nums):
            need = target - x         # 我需要配的那个值
            if need in seen:          # 之前出现过 need
                return [seen[need], i]
            seen[x] = i               # 记下 x，供后面的元素来找
        return []
```

哈希表查询平均 `O(1)`，整个循环 `O(n)`。`seen` 最多存 `n` 个元素，空间 `O(n)`。

**「先查后存」是关键**：如果先 `seen[x] = i` 再查，当 `target = 2 * x` 时会把自己配成一对，返回 `[i, i]`，违反「同一个元素不能重复使用」。先查后存保证了配对的另一个元素一定来自**之前**的下标。

## 相关知识点

- [`->` 返回类型注解详解](../py-06-6-3-return-type-annotation/) —— `-> List[int]` 到底做了什么
- [类方法里的 `self` 是什么？](../py-07-7-1-self-in-method/) —— `self` 从哪来、为什么不用传
- [for 循环、enumerate 与 range 的组合用法](../py-03-3-2-for-enumerate-range/) —— 双层循环枚举下标对的写法
