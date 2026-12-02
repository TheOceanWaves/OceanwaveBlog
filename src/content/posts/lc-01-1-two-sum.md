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
        # seen：一张速查表。键 = 已经扫过的「值」，值 = 该值的「下标」
        # 例：nums=[2,7,11,15] 走到 i=1 时，seen 应该长成 {2: 0}
        seen = {}

        for i, x in enumerate(nums):   # i = 当前下标，x = 当前值 nums[i]
            need = target - x           # 反推搭档：能和我凑成 target 的那个值
            if need in seen:            # 只问键：need 这个值之前出现过吗？
                return [seen[need], i]   # 出现过：取回它当时的下标，配上我的下标 i
            seen[x] = i                 # 没出现：把「值 x → 下标 i」记进表，供后面的元素来找

        return []                      # 兜底：题目保证有解，正常走不到这里
```

哈希表查询平均 `O(1)`，整个循环 `O(n)`。`seen` 最多存 `n` 个元素，空间 `O(n)`。

下面把这段代码里的四行逐个拆开。

### `seen = {}` —— 一张「值 → 下标」的速查表

`{}` 是**空字典的字面量**，直接得到一个 `dict` 对象（`type(seen)` 就是 `<class 'dict'>`），不是列表也不是集合。空的意思是「目前还没有任何记录」。

（`{}` 和 `[]` 到底怎么分工、`seen[need]` 为什么不能写成 `seen{need}`，见后面「为什么是 `seen[need]` 而不是 `seen{need}`」一节。）

这里定下一个关键约定：**键 = 值，值 = 下标**。方向不能反。

因为我们的问题永远是「某个值之前在哪出现过」，所以必须能**拿值当查询入口**。如果反过来存成「下标 → 值」，每次想找搭档就只能从头遍历，又退回 O(n²)。

`{}` 也可以写成 `dict()`，效果一样；前者是字面量，更短也更常见。

想写得更严谨一点，可以把类型也标上：

```python
from typing import Dict

seen: Dict[int, int] = {}   # 键是 int（数组里的值），值也是 int（下标）
```

（Python 3.9+ 也可以直接写 `dict[int, int]`。）

裸写 `seen = {}` 的话，mypy 无法从空字典推断出键和值的类型，会报 `var-annotated`（Need type annotation）。这纯粹是给静态检查器看的，运行时没有任何影响。

### `need = target - x` —— 固定自己，反推搭档

`x` 是当前元素。题目要两个数相加等于 `target`，所以能和我配成对的搭档**只有一个可能值**：`target - x`。

这一步是整个解法的支点：它把「哪两个数加起来是 target」（难枚举）换成「某个特定的值在不在表里」（一次哈希查询就能回答）。

`need` 可能是负数，也可能压根不在 `nums` 里，这些都不用管——下一步的 `in` 会替你判断。

### `if need in seen:` —— 一句「你见过它吗」

`in` 作用在字典上时做的是**键的成员判定**：只问「键 `need` 在不在这张表里」，不关心它对应的下标是几。

因为 `dict` 底层是哈希表，这个查询平均 `O(1)`——不用从头扫一遍。机制见 [Python 条目：什么是哈希表？](../py-05-5-3-hash-table/)。

**这里为什么用 `in`，而不是直接 `if seen[need]:`？** 两个原因，本机 Python 3.11 都实测过：

1. 键不存在时 `seen[need]` 直接抛异常——`seen = {2: 0}`，`seen[999]` 会抛 `KeyError: 999`。
2. 就算键存在，写 `if seen[need]:` 也可能是错的：下标 **0 是假值**。`seen[2] = 0` 时 `bool(seen[2])` 是 `False`，`if seen[need]:` 会误判成「没找到」，把正确答案漏掉。实测误用真值判断时 `twoSum([2, 7, 11, 15], 9)` 直接返回 `[]`。

先 `in` 再取值，两步都安全。（想用 `.get()` 也行，但必须写成 `if seen.get(need) is not None:`，不能写 `if seen.get(need):`——同样的假值坑。）

### `return [seen[need], i]` —— 取回搭档的下标，配上我的

`seen[need]` 取出「`need` 这个值**当时**所在的下标」，也就是搭档的下标；`i` 是当前下标。

于是两件事自动成立：

- **顺序天然升序**。`seen` 里只存着之前遍历过的下标，所以 `seen[need] < i`，返回的 `[seen[need], i]` 一定是小下标在前。
- **两个下标必不相同**。一个来自之前、一个是当前，正好满足「同一个元素不能重复使用」。

返回列表而不是元组，因为力扣要的是下标数组（理由同前面 `return [i, j]` 那节）。

### `seen[x] = i` —— 把我自己记进速查表

键写 `x`（值），值写 `i`（下标）。作用是：**后面再遇到任何元素，只要它需要的搭档恰好是 `x`，就能立刻从表里捞出我的下标。**

有一个细节：**重复的值会覆盖旧下标**。实测：

```python
seen = {}
for i, x in enumerate([5, 5, 5]):
    seen[x] = i
# seen == {5: 2}  —— 存的是最后一次出现的下标
```

本题不受影响（题目保证答案唯一），但「dict 的键唯一、重复赋值覆盖」这个规则要知道。

最后，这行必须放在查询**之后**，理由见下一节。

### 为什么是 `seen[need]` 而不是 `seen{need}`

因为 `seen{need}` **在 Python 里根本不是合法语法**。本机实测 `compile("seen{need}", "<demo>", "exec")` 直接抛 `SyntaxError: invalid syntax`，错误位置精确指向那个 `{`：

```text
seen{need}
    ^
```

Python 的括号分工是固定的：

| 括号 | 用途 | 例子 |
|---|---|---|
| `[]` | 下标 / 切片**访问**（从已有对象里取东西） | `seen[need]`、`nums[0]`、`lst[1:3]` |
| `{}` | 字面量**构造**（造一个新对象） | `{"a": 1}`、`{1, 2, 3}`、`{x * x for x in range(4)}`、`{**d, "b": 2}`、`f"{x}"` |
| `()` | 调用、传参、分组 | `twoSum(nums, target)` |

所以真正的区别是**构造 vs 访问**：

- `seen = {}` 里的 `{}` 是**字典字面量**——「造一个空 dict」，花括号在这里合法。
- `seen[need]` 是**下标表达式**——`seen` 这个 dict 已经造好了，现在拿 `need` 这个键去查它、取出对应的值。取成员只能用 `[]`，Python 压根没有「花括号取成员」这种语法。

同一篇文章里两个 `{}` 长得一模一样、干的活却完全相反，这是最容易绕晕的地方。

有个反直觉的事实可以印证这条分工：**`{2: 0}[2]` 是合法的**，结果是 `0`——因为 `{2: 0}` 先被解析成一个 dict 字面量，再对这个 dict 做下标取值。解析器先分清「这是在造字面量，还是在取成员」，两边各自用各的括号。

另外 `seen[x] = i` 那行也是 `[]`——下标赋值的左边是「被写入的槽位」，右边是要写进去的值。所以这个字典从头到尾只出现两种括号：`{}` 造它一次，`[]` 访问它无数次。

### 走一遍例子

`nums = [2, 7, 11, 15]`，`target = 9`：

| i | x | need = target - x | `need in seen`？ | 这一轮结束后的 seen |
|---|---|---|---|---|
| 0 | 2 | 7 | 否 | `{2: 0}` |
| 1 | 7 | 2 | 是 → `seen[2]` = 0 | 直接返回 `[0, 1]` |

第 0 轮：我要的是 7，表里没有 → 记下 `{2: 0}`。
第 1 轮：我要的是 2，表里有 → 它的下标是 0，配上我的 1 → 返回 `[0, 1]`。

### 「先查后存」是硬约束，不是风格问题

把上面两行调换：

```python
# 错误顺序：先存后查
def two_sum_wrong(nums, target):
    seen = {}
    for i, x in enumerate(nums):
        seen[x] = i           # ← 提前把自己塞进表里
        need = target - x
        if need in seen:
            return [seen[need], i]
    return []
```

本机 Python 3.11 实测：

- `two_sum_wrong([3, 3], 6)` → `[0, 0]` ← 把同一个元素配成了一对
- `two_sum_wrong([3], 6)` → `[0, 0]` ← 数组只有一个元素也敢「配对成功」
- 正确写法 `twoSum([3, 3], 6)` → `[0, 1]`，`twoSum([3], 6)` → `[]`

根因：当 `target == 2 * x` 时 `need == x`，而 `x` 刚被自己写进 `seen`，`in` 立刻命中，`seen[need]` 取回来的就是 `i` 自己。

所以「先查后存」保证配对的另一个元素**一定来自之前的下标**——这正是「同一个元素不能重复使用」这条约束在代码里的落地方式。

### 复杂度为什么是 O(n)

每轮循环只做两次 O(1) 的字典操作（一次 `in`、一次赋值），n 轮就是 O(n)，与前面「复杂度」一节的表格一致。

本机实测参考：往字典里插入 100 万项约 0.15 s，随后 100 万次 `in` 查询约 0.08 s——查询耗时随数据量**线性**增长，而不是平方级。

## 相关知识点

- [什么是哈希表？](../py-05-5-3-hash-table/) —— `dict` 背后的哈希机制，`in` 为什么是 O(1)
- [128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) —— 同章另一题：`set` 的存在性判定如何摊还成 O(n)，以及为什么必须用哈希集合而不是直接用 list
- [`->` 返回类型注解详解](../py-06-6-3-return-type-annotation/) —— `-> List[int]` 到底做了什么
- [类方法里的 `self` 是什么？](../py-07-7-1-self-in-method/) —— `self` 从哪来、为什么不用传
- [for 循环、enumerate 与 range 的组合用法](../py-03-3-2-for-enumerate-range/) —— 双层循环枚举下标对的写法
