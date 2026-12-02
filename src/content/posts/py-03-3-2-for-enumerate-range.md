---
title: "for 循环、enumerate 与 range 的组合用法"
published: 2026-12-01T17:47:52
description: "enumerate 怎么同时拿下标和值、range 的区间规则，以及双层循环枚举所有下标对的写法与复杂度。"
image: ''
tags: ["for循环", "enumerate", "range", "双层循环"]
category: "流程控制"
module: "python"
chapter: "03"
chapterTitle: "流程控制"
section: "3.2"
sectionTitle: "for 循环"
draft: false
lang: ''
---

## for 循环的两种常见写法

```python
nums = [10, 20, 30]

# 只关心值
for x in nums:
    print(x)

# 同时要下标和值
for i, x in enumerate(nums):
    print(i, x)      # 0 10 / 1 20 / 2 30
```

`enumerate` 每次产出一个**二元组** `(下标, 值)`，所以左边要写两个变量来接住——这叫「解包」（unpacking）。元组有几项就写几个变量，多了会报错：

```python
for i, x in enumerate(nums):    # ✅ 两项
    ...
for i, x, y in enumerate(nums): # ❌ ValueError: too many values to unpack
```

## enumerate 的细节

```python
enumerate(iterable, start=0)
```

- 第二个参数 `start` 可以指定下标从几开始：

```python
for i, x in enumerate(nums, start=1):
    print(i, x)      # 1 10 / 2 20 / 3 30
```

- 它的返回值是**惰性**的（生成器），不占用额外内存：

```python
e = enumerate(nums)
print(type(e))      # <class 'enumerate'>
print(next(e))      # (0, 10)
print(next(e))      # (1, 20)
```

- 想只要下标不要值，用 `_` 接住（`_` 是「我用不到这个」的惯用占位符）：

```python
for i, _ in enumerate(nums):
    print(i)
```

## range 的区间规则

`range` 产出一串整数，规则是**左闭右开**——起点取得到，终点取不到：

```python
range(5)          # 0, 1, 2, 3, 4
range(1, 5)       # 1, 2, 3, 4
range(2, 10, 2)   # 2, 4, 6, 8      步长为 2
range(5, 0, -1)   # 5, 4, 3, 2, 1    负步长可倒着走
```

`range` 也是惰性的，元素多时不会一次性占内存：

```python
r = range(10**9)     # 不炸，range 只记住起点/终点/步长
print(len(r))        # 1000000000
```

## 双层循环：枚举所有下标对

这是「两数之和」暴力解法的骨架：

```python
for i, x in enumerate(nums):            # 外层：固定左端点 i
    for j in range(i + 1, len(nums)):    # 内层：只扫 i 右边的 j
        if x + nums[j] == target:
            return [i, j]
```

### 为什么内层用 `range(i + 1, len(nums))`

| 起点 | 结果 | 问题 |
|---|---|---|
| `range(0, len(nums))` | 枚举所有 `(i, j)`，含 `i == j` | 自己和自己配对；每对被访问两次 |
| `range(i + 1, len(nums))` | 只枚举 `j > i` | ✅ 每对恰好一次，且不会重复用同一元素 |

举例 `nums = [3, 3], target = 6`：
- 若允许 `i == j`，第一次检查就是 `3 + 3 == 6`，错误地返回 `[0, 0]`
- 限定 `j > i` 后，会检查 `(0, 1)` → `3 + 3 == 6` ✅ 返回 `[0, 1]`

### 为什么 `len(nums)` 而不是 `len(nums) + 1`

因为 `range` 的终点取不到。`range(i+1, len(nums))` 最后一个值是 `len(nums)-1`，正好是合法下标；写成 `len(nums)+1` 就会越界访问 `nums[len(nums)]` 抛 `IndexError`。

### 双层循环的复杂度

内层平均跑 `n/2` 次，总共 `n(n-1)/2` 次检查：

- 时间复杂度 `O(n²)`
- 空间复杂度 `O(1)`（没有额外容器）

## 遍历列表时修改它的坑

在 `for` 里 `append` 会导致**无限循环**，因为 `for` 会一直按「新的长度」往后取：

```python
nums = [1, 2]
for x in nums:
    nums.append(x)      # 永远停不下来
```

正确做法是用 `while` + 固定长度，或者先拷贝一份：

```python
for x in nums.copy():
    nums.append(x)
```

或者用**推导式**一次生成新的列表（列表推导式属于「05 数据结构 → 5.5 推导式」，目前还没有记录）。

补充一点：改动**已读位置**是安全的，改动**未读位置**则会破坏遍历。站内 [283. 移动零](../lc-02-283-move-zeroes/) 就是靠这一点做到原地的——它的写入指针恒不超过当前读取下标，所以永远只往后改、不往前改。

## for-else：循环正常结束才执行

不常被用到但很实用——`else` 在**循环没有被 `break` 跳出**时执行：

```python
for i, x in enumerate(nums):
    if x == target:
        print("找到了")
        break
else:
    print("没有找到")     # 只有没 break 出来才会走到这里
```

这样就不需要额外的 `found` 标志变量了。

## 相关知识点

- [1. 两数之和](../lc-01-1-two-sum/) —— 这套写法在真实题目里的完整应用
- [range 与循环控制](../py-03-3-4-range-exclusive/) —— `range` 的更多细节与 `break` / `continue` / `else`
- [while 循环是怎么判断该不该退出的？前置判定语义与退出状态](../py-03-3-3-while-loop-semantics/) —— 与 `for` 对照：`while` 是前置判定，退出必然意味着条件为假
