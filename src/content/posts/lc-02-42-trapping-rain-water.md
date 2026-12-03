---
title: "42. 接雨水"
published: 2026-12-03T11:53:57
description: "每列能接多少水，取决于它左右两侧最高墙的较小者。三种解法：前后缀分解（O(n) 空间）、相向双指针（O(1) 空间）、单调栈（改按矩形算面积）。"
image: ''
tags: ["双指针", "数组", "单调栈", "前缀最大值", "栈"]
category: "双指针"
module: "leetcode"
chapter: "02"
chapterTitle: "双指针"
section: "42"
sectionTitle: "42. 接雨水"
draft: false
lang: ''
---

给定 `n` 个非负整数表示每个宽度为 1 的柱子的高度图，计算下雨之后能接多少雨水。

- 约束：`n == height.length`，`1 <= n <= 2 * 10^4`，`0 <= height[i] <= 10^5`
- 示例 1：`height = [0,1,0,2,1,0,1,3,2,1,2,1]` → 输出 `6`
- 示例 2：`height = [4,2,0,3,2,5]` → 输出 `9`

这题是「困难」，但难点不在写代码，而在**想清楚水是怎么被框住的**。下面三种解法分别用三种视角去看同一件事。

## 一、先把问题定义清楚

一列柱子能接多少水，只取决于两件事：**它左边最高的墙**和**它右边最高的墙**。

水位被较矮的那面墙卡住，所以第 `i` 列：

```text
左墙高度 = max(height[0..i])
右墙高度 = max(height[i..n-1])
水位     = min(左墙高度, 右墙高度)
接水量   = 水位 - height[i]
```

示例 1 逐列拆开就是：

| 下标 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 高度 | 0 | 1 | 0 | 2 | 1 | 0 | 1 | 3 | 2 | 1 | 2 | 1 |
| 接水 | 0 | 0 | 1 | 0 | 1 | 2 | 1 | 0 | 0 | 1 | 0 | 0 |

合计 **6**。

三种解法的差别，就在于「怎么得到每列的左墙高度和右墙高度」。

## 二、解法一：前后缀分解

最直接的做法：先把每个位置的前缀最大值、后缀最大值都算出来，再逐列累加。

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        n = len(height)
        pre_max = [0] * n  # pre_max[i] 表示从 height[0] 到 height[i] 的最大值
        pre_max[0] = height[0]
        for i in range(1, n):
            pre_max[i] = max(pre_max[i - 1], height[i])

        suf_max = [0] * n  # suf_max[i] 表示从 height[i] 到 height[n-1] 的最大值
        suf_max[-1] = height[-1]
        for i in range(n - 2, -1, -1):
            suf_max[i] = max(suf_max[i + 1], height[i])

        ans = 0
        for h, pre, suf in zip(height, pre_max, suf_max):
            ans += min(pre, suf) - h  # 累加每个水桶能接多少水
        return ans
```

逐行拆解：

- `pre_max[0] = height[0]` —— 前缀最大值数组的种子；后面每一格都是「前一格的最大值」和「当前高度」取大。
- `suf_max[-1] = height[-1]` —— 后缀最大值的种子，给的是**末位** `n-1`。
- `for i in range(n - 2, -1, -1)` —— 后缀最大值要**从右往左**填，步长为 -1；起点为什么是 `n - 2`，见下面专门那节。
- `zip(height, pre_max, suf_max)` —— 三个数组按下标对齐遍历，一次拿到当前高度、左墙高度、右墙高度。
- `min(pre, suf) - h` —— 水位减去柱子本身的高度，就是这一列积的水。

### 为什么后缀循环从 `n - 2` 开始

根子只有一条：**数组有 `n` 格，下标只有 `0` 到 `n-1`**。任何用来访问数组的下标都必须落在这个区间内，越界就是 `IndexError`。

前缀和后缀是**同一套写法的两个镜像**：

| | 前缀最大值 | 后缀最大值 |
|---|---|---|
| 循环体读什么 | 左邻居 `pre_max[i - 1]` | 右邻居 `suf_max[i + 1]` |
| 往外一步会撞哪边 | `i - 1 < 0`（左边界） | `i + 1 > n - 1`（右边界） |
| 由此得到的约束 | `i - 1 ≥ 0` → **`i ≥ 1`**（只有下界） | `i + 1 ≤ n - 1` → **`i ≤ n - 2`**（只有上界） |
| 另一半约束 | `i - 1 ≤ n - 1` 自动满足 | `i + 1 ≥ 0` 自动满足 |
| 哪一端没有邻居可读 | index 0（左边没有第 -1 格） | index n-1（右边没有第 n 格） |
| 种子行 | `pre_max[0] = height[0]` | `suf_max[-1] = height[-1]` |
| 循环范围 | `range(1, n)` → 填 `1 .. n-1` | `range(n-2, -1, -1)` → 填 `n-2 .. 0` |

**读哪边，就只有哪边会撞界**：

- 往右填（读左邻居）→ 只有下界约束 → `i` 可以一路走到最后一个下标 `n-1`，无妨；
- 往左填（读右邻居）→ 只有上界约束 → `i` 走不到 `n-1`，最右格只能交给种子行。

**种子永远落在「没有邻居可读」的那一端**。假如前缀改成读右邻居，它的最右格同样没邻居可读，种子就得挪到 index `n-1`——那它就变成后缀了。种子在哪一端，完全由「往哪边填」决定。

```text
前缀：pre_max[0]  = height[0]  →  range(1, n)        = [1, 2, ..., n-1]
后缀：suf_max[-1] = height[-1]  →  range(n-2, -1, -1) = [n-2, ..., 0]
```

两边的循环长度都是 `n - 1`：种子填 1 格 + 循环填 `n-1` 格 = `n` 格，**一个不落**。

#### 越界长什么样

起点写成 `n - 1`，第一次迭代就要去读 `suf_max[n]`：

```text
suf_max[4]  → 存在 ✓
suf_max[5]  → 存在 ✓
suf_max[6]  → 不存在 ✗  IndexError: list index out of range
```

种子行和循环起点是一对，改了其中一个另一个必须跟着改。实测把种子行漏掉、循环却从 `n - 1` 开始：

```text
[4, 2, 0, 3, 2, 5] -> IndexError: list index out of range
[7]                -> IndexError: list index out of range
[3, 1]             -> IndexError: list index out of range
```

#### 边界与等价写法

- **边界**：`n = 1` 时 `range(-1, -1, -1)` 是空循环，数组里只有种子那一格，结果 `[7]`，正确。
- **等价写法**：不要种子行，改成 `for i in range(n-1, -1, -1)` 并在循环体里特判末位——`suf_max[i] = height[i] if i == n-1 else max(suf_max[i+1], height[i])`。两种写法在示例 1、示例 2、`[7]`、`[3,1]` 上输出完全相同。

### 别和 15 题里的 `n - 2` 混起来

站内有两个 `n - 2`，来源完全不同：

| 出处 | 写法 | `n - 2` 从哪来 |
|---|---|---|
| 本题解法一 | `range(n - 2, -1, -1)` | **读的方向**：读右邻居 → 只有上界约束 → 种子落在最右、循环从 `n-2` 开始 |
| [15. 三数之和](../lc-02-15-three-sum/) | `range(n - 2)` | **题目结构**：固定 `x` 后右边要留 `j`、`k` 两个数，所以 `i` 最大只能取 `n - 3` |

一个是「**读哪边**」，一个是「**还剩几格可用**」。

复杂度：**时间 O(n)**，**空间 O(n)**（两个辅助数组）。

这是最容易想明白的解法，代价是开了两个长度为 `n` 的数组。

## 三、解法二：相向双指针（一次遍历，O(1) 空间）

解法一每列都要「左墙、右墙」两个值，所以得开数组。能不能不存数组，边走边算？

关键观察：**只要知道当前 `left` 左侧的最高墙，和当前 `right` 右侧的最高墙，其中较矮的那一面就足以定死一列的水位。**

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        ans = pre_max = suf_max = 0
        left, right = 0, len(height) - 1
        while left < right:
            pre_max = max(pre_max, height[left])  # 前缀最大值
            suf_max = max(suf_max, height[right])  # 后缀最大值
            if pre_max < suf_max:  # 可以确定 left 处的接水量
                ans += pre_max - height[left]
                left += 1  # 搞定了 left，现在问题缩小到 [left+1, right]
            else:  # 可以确定 right 处的接水量
                ans += suf_max - height[right]
                right -= 1  # 搞定了 right，现在问题缩小到 [left, right-1]
        return ans
```

### 两个分支的严格推导

这里的 `pre_max` 是 `max(height[0..left])`，`suf_max` 是 `max(height[right..n-1])`——注意它们是**到当前指针为止**的前缀/后缀最大值，不是全局的。

**分支一：`pre_max < suf_max`，结算 `left`**

第 `left` 列的左墙最高是 `pre_max`；右墙在 `right` 及其更右处，最大值是 `suf_max`，而 `suf_max > pre_max`。所以右墙更高，水位被**左墙**卡住：

```text
真实水位 = min( max(height[0..left]), max(height[left..n-1]) ) - height[left]
```

其中 `max(height[left..n-1]) >= suf_max > pre_max = max(height[0..left])`，所以 `min` 取到的一定是 `pre_max`。于是

```text
left 的接水量 = pre_max - height[left]
```

可以**一次性定死**，然后 `left += 1`。

**分支二：`pre_max >= suf_max`，结算 `right`**

第 `right` 列的右墙最高是 `suf_max`；左墙在 `left` 及其更左处，最大值是 `pre_max >= suf_max`。所以左墙更高，水位被**右墙**卡住：

```text
真实水位 = min( max(height[0..right]), max(height[right..n-1]) ) - height[right]
```

其中 `max(height[right..n-1]) = suf_max`，而 `max(height[0..right]) >= pre_max >= suf_max`（因为 `left < right`，`height[0..right]` 包含 `height[0..left]`），所以 `min` 取到的一定是 `suf_max`。于是

```text
right 的接水量 = suf_max - height[right]
```

然后 `right -= 1`。

**一句话记法：矮的那面墙决定水位，所以每次结算较矮那侧的那一列。**

### 实测：它和解法一算的是同一件事

这不是「差不多的近似」，而是同一个计算的流式版本。把两种解法**逐列**的接水量取出来对比：

```text
2000 例中逐列贡献完全相同的：2000 例
```

每列的接水量都与解法一**逐列相等**。唯一要解释的是循环结束时 `left == right` 那一列——它没有被计入，但它的真实接水量实测**恒为 0**，所以两边依然相等。

也就是说：解法二并没有改变算法，只是**把「先算完两个数组再逐列查表」换成了「从两端往里走，谁矮结算谁」**，省掉了两个数组。

### 逐帧追踪示例 1

```text
第1步 left=0 right=11 | pre_max=0 suf_max=1 -> pre<suf，结算 left：接水 0-0=0，ans=0
第2步 left=1 right=11 | pre_max=1 suf_max=1 -> pre>=suf，结算 right：接水 1-1=0，ans=0
第3步 left=1 right=10 | pre_max=1 suf_max=2 -> pre<suf，结算 left：接水 1-1=0，ans=0
第4步 left=2 right=10 | pre_max=1 suf_max=2 -> pre<suf，结算 left：接水 1-0=1，ans=1
第5步 left=3 right=10 | pre_max=2 suf_max=2 -> pre>=suf，结算 right：接水 2-2=0，ans=1
第6步 left=3 right=9  | pre_max=2 suf_max=2 -> pre>=suf，结算 right：接水 2-1=1，ans=2
第7步 left=3 right=8  | pre_max=2 suf_max=2 -> pre>=suf，结算 right：接水 2-2=0，ans=2
第8步 left=3 right=7  | pre_max=2 suf_max=3 -> pre<suf，结算 left：接水 2-2=0，ans=2
第9步 left=4 right=7  | pre_max=2 suf_max=3 -> pre<suf，结算 left：接水 2-1=1，ans=3
第10步 left=5 right=7 | pre_max=2 suf_max=3 -> pre<suf，结算 left：接水 2-0=2，ans=5
第11步 left=6 right=7 | pre_max=2 suf_max=3 -> pre<suf，结算 left：接水 2-1=1，ans=6
结束：left=7 right=7（该位置接水量 0，未计入），ans=6
```

复杂度：**时间 O(n)**，**额外空间 O(1)**。

## 四、解法三：单调栈

前两种解法是「**逐列累加高度差**」。单调栈换了个视角：不去管每列的水位，而是直接找出水里那些**矩形块**，逐块累加**面积**。

```python
class Solution:
    def trap(self, height: List[int]) -> int:
        ans = 0
        st = []
        for i, h in enumerate(height):
            while st and height[st[-1]] <= h:
                bottom_h = height[st.pop()]
                if not st:  # 栈是空的
                    break
                left = st[-1]
                dh = min(height[left], h) - bottom_h  # 面积的高
                ans += dh * (i - left - 1)
            st.append(i)
        return ans
```

### 栈里存什么

`st` 存的是**下标**，不是高度——因为宽度必须靠下标来算。

栈里这些下标对应的 `height` 从栈底到栈顶**单调不增**（高的在下面，矮的在上面）。这是不变量：栈里装的是「还没被淹没、等着结算」的柱子，一旦来了更高的柱子，它就会把矮的那些夹住并结算掉。

### 一次弹栈算出一个矩形

当新柱子（下标 `i`，高度 `h`）比栈顶还高或一样高时（`height[st[-1]] <= h`），栈顶那根柱子就被「淹没」了，它左右两面墙就此确定：

- **底**：`bottom_h = height[st.pop()]`，被淹没的那根柱子；
- **右墙**：新柱子 `i`，高度 `h`；
- **左墙**：弹出后的栈顶 `left = st[-1]`，高度 `height[left]`。

三者围出一个矩形：

```text
宽 = i - left - 1          （left 与 i 之间夹着的列数）
高 = min(height[left], h) - bottom_h   （水面到底的高度差）
面积 = 宽 × 高
```

宽度是 `i - left - 1` 而不是 `i - left`，因为 `left` 和 `i` 这两列是**墙**，不计入水面宽度。

### `if not st: break` 是什么意思

弹出栈顶之后如果栈空了，说明**左边已经没有更高的墙可以当左墙了**，这一列没法结算，直接跳出 `while`。

注意这个 `break` 跳出的是 `while`，**不是 `for`**——`st.append(i)` 照样会执行，新柱子仍然入栈。

### 示例 1 的矩形分解

```text
i=1 h=1：弹出下标0（高0），栈空了 -> 不结算
i=3 h=2：弹出下标2（高0），left=1 高1，宽 3-1-1=1，高 min(1,2)-0=1，面积 1，ans=1
i=3 h=2：弹出下标1（高1），栈空了 -> 不结算
i=6 h=1：弹出下标5（高0），left=4 高1，宽 6-4-1=1，高 min(1,1)-0=1，面积 1，ans=2
i=6 h=1：弹出下标4（高1），left=3 高2，宽 6-3-1=2，高 min(2,1)-1=0，面积 0，ans=2
i=7 h=3：弹出下标6（高1），left=3 高2，宽 7-3-1=3，高 min(2,3)-1=1，面积 3，ans=5
i=7 h=3：弹出下标3（高2），栈空了 -> 不结算
i=10 h=2：弹出下标9（高1），left=8 高2，宽 10-8-1=1，高 min(2,2)-1=1，面积 1，ans=6
i=10 h=2：弹出下标8（高2），left=7 高3，宽 10-7-1=2，高 min(3,2)-2=0，面积 0，ans=6
最终 ans=6，栈中剩余下标 [7, 10, 11]，对应高度 [3, 2, 1]（单调不增）
```

真正贡献面积的是 4 个矩形：**1 + 1 + 3 + 1 = 6**；另有 2 个矩形高度差为 0（面积 0），以及 3 次「栈空不结算」。

**注意这里的记账单位和前两法不同**：前两法记的是「每列积了多少高度」，单调栈记的是「每块矩形有多大面积」。所以不能拿单调栈的中间过程去读某一列的水位。

复杂度：**时间 O(n)**（每个下标最多入栈一次、出栈一次），**空间 O(n)**。

## 五、三种解法对照

| | 解法一 前后缀分解 | 解法二 相向双指针 | 解法三 单调栈 |
|---|---|---|---|
| 视角 | 逐列求水位 | 逐列求水位（流式） | 逐个矩形求面积 |
| 时间 | O(n) | O(n) | O(n) |
| 额外空间 | O(n) | **O(1)** | O(n) |
| 与前后缀分解的关系 | 基准 | **逐列贡献完全相同** | 记账单位不同 |
| 上手难度 | 最直观 | 需要想通两个分支 | 需要想通「栈为什么单调不增」 |

选哪个：

- 面试/刷题首选**解法二**——空间最优，写法最短；
- 想把原理讲清楚就用**解法一**——它是另外两法的参照系；
- **解法三**的价值在于它是另一类思路（面积法），而且和「239. 滑动窗口最大值」这类单调栈题同源。

实测性能（同一批随机数据，本机 Python 3.11.15）：

```text
n=  1000 解法一  0.26 ms | 解法二  0.18 ms | 解法三  0.27 ms
n=  5000 解法一  1.18 ms | 解法二  0.92 ms | 解法三  1.20 ms
n= 20000 解法一  4.83 ms | 解法二  3.25 ms | 解法三  5.25 ms
```

三解法同在 O(n)，实际差距很小；解法二略快，因为省掉了两次数组填充。

## 六、边界与易错点

### 1. 水位是 `min`，不是 `max`，也不是两者相加

水面被**较矮**的墙卡住。写成 `max` 或 `pre + suf` 都会得到离谱的结果。

### 2. 解法二里 `pre_max` / `suf_max` 是「到当前指针为止」的

`pre_max = max(height[0..left])`，`suf_max = max(height[right..n-1])`。它们不是全局最大值——正因如此，才能用「谁矮结算谁」的策略。

### 3. 解法二用 `while left < right`，不是 `<=`

`left == right` 那一列不结算（它的接水量实测恒为 0），写成 `<=` 会重复计数。

### 4. 解法一在空列表上会抛 `IndexError`

`pre_max[0] = height[0]` 直接越界。官方保证 `n >= 1`，所以不影响判题，但自己写测试时要注意。解法二、解法三对空列表都返回 `0`。

### 5. 单调栈的 `if not st: break` 跳出的是 `while`

不是 `for`。`st.append(i)` 在 `while` 外面，新柱子照样入栈——漏了这个会少算一大片。

### 6. 单调栈的宽度是 `i - left - 1`

`left` 和 `i` 是两面墙，不属于水面。写成 `i - left` 会把墙也算进去。

### 7. 单调栈存的是下标不是高度

因为宽度只能靠下标算。只存高度就丢掉了位置信息。

### 8. 单调栈算的是面积，读不出单列水位

前两法的中间量是「某列积了多少水」，单调栈的中间量是「某块矩形多大面积」。两种记账单位混用就会对不上账。

### 9. `while` 里的 `<=` 和 `<` 等价

把 `height[st[-1]] <= h` 写成 `< h`，结果完全一样——实测 20000 例随机输入差异 0 处。因为等高柱子结算出来的高度差是 0，不贡献面积。

## 七、验证记录

```text
官方示例：示例1 -> 6，示例2 -> 9，三解法与暴力全部一致
3000 例随机（长度 1~15，高 0~10）：与暴力真值不一致 = 0
300 例大数值（长度 1~60，高 0~10^5）：与暴力真值不一致 = 0
12 组对抗构造（锯齿/平台/全等/单调升/单调降/V 形/最大值偏左偏右等）：全部一致
解法一与解法二逐列接水量：2000 例完全相同
单调栈 <= 与 < 两种写法：20000 例结果差异 0 处
```

## 相关知识点

- [11. 盛最多水的容器](../lc-02-11-container-with-most-water/) —— 同章：双指针的另一形态，宽度是下标距离
- [15. 三数之和](../lc-02-15-three-sum/) —— 同章：排序后夹逼；两题里各有一个含义完全不同的 `n - 2`，别混淆
- [283. 移动零](../lc-02-283-move-zeroes/) —— 同章：原地操作类
- [append 是什么，还有哪些同类型方法](../py-05-5-1-list-append-and-friends/) —— 单调栈用 `list` 当栈，靠 `append` / `pop` 进出
- [while 循环是怎么判断该不该退出的？前置判定语义与退出状态](../py-03-3-3-while-loop-semantics/) —— 解法二的 `while left < right` 是前置判定，退出时 `left`/`right` 的含义

## 参考

- 力扣题目页：[42. 接雨水](https://leetcode.cn/problems/trapping-rain-water/)
- 本文所有运行时结果均来自本机 Python 3.11.15 实测（含暴力真值交叉验证、逐列贡献比对、逐帧追踪、矩形分解明细、性能计时）
