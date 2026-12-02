---
title: "什么是哈希表"
published: 2026-12-01T19:11:18
description: "哈希表通过哈希函数把 key 映射到数组下标，用期望 O(1) 的时间完成查找；它是 Python 里 dict 与 set 背后的核心机制。"
image: ''
tags: ["哈希表", "哈希", "字典", "dict"]
category: "数据结构"
module: "python"
chapter: "05"
chapterTitle: "数据结构"
section: "5.3"
sectionTitle: "字典 dict"
draft: false
lang: ''
---

## 一句话定义

**哈希表（hash table）是一种通过哈希函数把 key 直接映射到数组下标、从而在期望 O(1) 时间内完成查找的数据结构。**

拆开看这句话的三个支点：

- **哈希函数**：把任意类型的 key（字符串、整数、元组……）转换成一个整数。
- **映射到下标**：这个整数再对表的长度取模，得到一个「槽位（slot）」，value 就放在那里。
- **期望 O(1)**：不用从头遍历比较，一次算术运算 + 一次数组访问就定位到了。

它解决的核心问题是：**如何在「不比较内容」的前提下，直接定位到数据。**

在 Python 里，这个抽象几乎从不直接暴露给你写。你每天用的 `dict`（字典）和 `set`（集合），底层就是哈希表。本节属于 5.3 字典 dict，所以下面会用 `dict` 作为主要载体，把哈希表背后的机制讲透。

---

## 为什么需要哈希表：没有哈希表之前

先看没有哈希表的世界。假设要在一个 20 万个元素的列表里找一个不存在的值：

```python
# 遍历整个列表，逐个比较 —— O(n)
target in big_list
```

Python 必须把列表从头到尾扫一遍，挨个拿元素和 `target` 做 `==` 比较。20 万个元素就是 20 万次比较，找不到就得全扫完。

这在数据结构里叫**线性查找**，复杂度 O(n)。n 涨 10 倍，耗时也涨 10 倍。

哈希表换了个思路：**不去「找」数据，而是让数据自己告诉你它在哪儿。**

```python
# 哈希查找 —— O(1)
target in big_dict
```

`big_dict` 内部维护了一张表，`dict` 拿着 key 算一次哈希、算一次槽位、访问一次数组，就直接跳到了答案所在的位置。列表要扫 20 万次，哈希表只要 1 次。

代价是：哈希表**必须提前知道 key**，而且 key 得能算哈希值。这也是为什么 `dict` 的 key 只能是可哈希对象，而 `list` 不行——后面会详细讲。

---

## 从 key 到下标：哈希函数到底做了什么

哈希表内部有一块**连续的数组**（叫桶数组 / table），每个位置存一个键值对。查找分三步：

1. **算哈希值**：调用 `hash(key)`，把 key 转成一个整数。
2. **算槽位**：`hash(key) % len(table)`，得到数组下标。
3. **访问**：直接取 `table[槽位]`。

### 关键性质：同样的 key，永远得到同一个位置

这是整个结构成立的前提。同一个进程里，`hash('apple')` 每次调用都返回同一个值，所以 `'apple'` 永远落在同一个槽位——不需要记住它在哪，查一次就知道。

下面这段代码可以直接跑：

```python
TABLE_SIZE = 8

for key in ["apple", "banana", "apple", "cherry"]:
    slot = hash(key) % TABLE_SIZE
    print(f"hash({key!r}) = {hash(key):>22}  ->  槽位 {slot}")

print("同一进程内 hash('apple') 是否恒定:", hash("apple") == hash("apple"))
```

实际输出（**哈希值每次运行都会变**，原因见后面「哈希随机化」一节；槽位也可能不同）：

```text
hash('apple') =    -881252904633428192  ->  槽位 0
hash('banana') =    1561872625522714837  ->  槽位 5
hash('apple') =    -881252904633428192  ->  槽位 0
hash('cherry') =   -3590640496401428098  ->  槽位 6
同一进程内 hash('apple') 是否恒定: True
```

注意 `'apple'` 出现了两次，两次都落到槽位 0。这就是「同样的 key 永远得到同一个位置」。

### 为什么要把 key 变成整数

因为**数组下标只能是整数**。字符串 `"apple"` 不能直接当数组下标（虽然某些语言允许，但会有类型和范围上的麻烦），所以必须先转成整数。

转换这一步由哈希函数完成，它要满足两个要求：

- **同 key 同结果**（确定性）：`hash('a')` 在同一进程里必须恒定，否则之前存进去的元素就找不到了。
- **尽量均匀**（散列性）：不同的 key 应尽量散落到不同的槽位，否则大量元素挤在一个桶里，哈希表就退化成链表了。

Python 内置的 `hash()` 满足这两点。不同的类型有不同的哈希策略：

| 类型 | `hash()` 行为 | 例子 |
| --- | --- | --- |
| `int` | 值本身就是哈希值（小整数） | `hash(1234) == 1234` |
| `str` / `bytes` | SipHash 算法 + 随机种子 | 每次进程启动都不同 |
| `tuple` | 由各元素哈希值组合而成 | 顺序敏感，`hash(('a',1)) != hash((1,'a'))` |
| `frozenset` | 由元素哈希值组合，无序 | 顺序无关，相等的 frozenset 哈希相等 |
| `list` / `set` / `dict` | **不可哈希** | 抛 `TypeError` |

一个值得记住的细节：`hash(tuple)` 是**顺序敏感**的。

```python
print(hash(("a", 1)) == hash((1, "a")))   # False
```

所以 `d[("a", 1)]` 和 `d[(1, "a")]` 是两个不同的键。

---

## 哈希冲突：为什么必然会有冲突

**冲突（collision）指两个不同的 key 算出了同一个槽位。**

这不是意外，而是**数学上必然**的。原因很简单：

- 哈希空间是有限的。CPython 的 `hash()` 返回 64 位整数，哈希值域是 `2^64` 种可能。
- key 空间是无限的。你可以造出无限多个不同的 key。
- 槽位是有限的。表长 8，就只有 8 个槽位。

无限多的 key 往有限个槽位里放，必然有挤在一起的。用抽屉原理说：抽屉 8 个、苹果无限个，怎么放都有两个苹果在同一个抽屉里。

所以关键问题不是「怎么消灭冲突」，而是「**冲突发生了怎么办**」。

### 解决方式一：链地址法（separate chaining）

**思路**：每个槽位不再存一个元素，而存一个**链表/数组**，冲突的元素都挂在这个链上。

```python
class ChainHashTable:
    def __init__(self, size=8):
        self.size = size
        self.buckets = [[] for _ in range(size)]

    def _slot(self, key):
        return hash(key) % self.size

    def put(self, key, value):
        slot = self._slot(key)
        for i, (k, _) in enumerate(self.buckets[slot]):
            if k == key:                      # 键已存在 -> 更新值
                self.buckets[slot][i] = (key, value)
                return
        self.buckets[slot].append((key, value))

    def get(self, key, default=None):
        for k, v in self.buckets[self._slot(key)]:
            if k == key:
                return v
        return default


t = ChainHashTable(8)
t.put("apple", 1)
t.put("banana", 2)
t.put("cherry", 3)

print("桶内容:", t.buckets)
print("查询 apple:", t.get("apple"))
```

实际输出：

```text
桶内容: [[('apple', 1)], [], [], [], [], [('banana', 2)], [('cherry', 3)], []]
查询 apple: 1
```

可以看到槽位 5 上挂着 `banana`，槽位 6 上挂着 `cherry`。如果两个 key 撞到同一个槽位，它们就会出现在同一个列表里。

**特点：**

- 每个槽位是独立的链表，**插入极快**，只要把元素挂上去，不用挪动别的元素。
- **表满了也不会失败**，链表可以一直长下去（代价是查找变慢）。
- 删除元素只需从链表里摘掉，**不需要处理「墓碑」**。
- 缺点：每个桶都要单独分配内存，指针跳转多，缓存命中率低。

Java 的 `HashMap` 用的就是链地址法（Java 8 起链表超长会转成红黑树）。

### 解决方式二：开放寻址法（open addressing）

**思路**：整个表只存元素本身，冲突时**在表内往后找另一个空槽位**（线性探测），而不是挂链表。

```python
class OpenAddr:
    """线性探测的开放寻址表。这里用 len(key) 当哈希，保证冲突一定发生。"""
    def __init__(self, size=8):
        self.size = size
        self.slots = [None] * size

    def _start(self, key):
        return len(key) % self.size

    def put(self, key, value):
        i = self._start(key)
        probes = 0
        while probes < self.size:              # 探测次数上限，避免表满时死循环
            cur = self.slots[i]
            if cur is None:
                self.slots[i] = (key, value)
                return i, probes
            if cur[0] == key:
                self.slots[i] = (key, value)
                return i, probes
            i = (i + 1) % self.size            # 线性探测：往后挪一格
            probes += 1
        raise RuntimeError("表已满")

    def get(self, key):
        i = self._start(key)
        probes = 0
        while probes < self.size:
            cur = self.slots[i]
            if cur is None:
                return None
            if cur[0] == key:
                return cur[1]
            i = (i + 1) % self.size
            probes += 1
        return None


o = OpenAddr(8)
for k in ["cat", "dog", "elephant", "bird", "fox"]:
    i, p = o.put(k, k.upper())
    print(f"插入 {k!r:>10}  起始槽 {o._start(k)}  探测 {p} 步  -> 落在槽 {i}")

print()
for i, s in enumerate(o.slots):
    print(f"   [{i}] {s}")
```

实际输出：

```text
插入      'cat'  起始槽 3  探测 0 步  -> 落在槽 3
插入      'dog'  起始槽 3  探测 1 步  -> 落在槽 4
插入 'elephant'  起始槽 0  探测 0 步  -> 落在槽 0
插入     'bird'  起始槽 4  探测 1 步  -> 落在槽 5
插入      'fox'  起始槽 3  探测 3 步  -> 落在槽 6

   [0] ('elephant', 'ELEPHANT')
   [1] None
   [2] None
   [3] ('cat', 'CAT')
   [4] ('dog', 'DOG')
   [5] ('bird', 'BIRD')
   [6] ('fox', 'FOX')
   [7] None
```

看得很清楚：`cat`、`dog`、`fox` 的起始槽都是 3（因为哈希只按长度算），于是它们被依次挤到了槽 3、4、6。**「往后挪」就是开放寻址的本质。**

**特点：**

- **没有额外指针**，所有数据紧凑地排在一块连续内存里，缓存友好，查找快。
- 插入可能很慢（要往后探测），表接近满时代价急剧上升。
- **删除很麻烦**：删掉一个元素后，那个槽位变成空，但探测链上的其他 key 可能依赖它做「中转」。经典解法是留一个**墓碑标记**（tombstone）。
- **表必须留有空位**，全满就插不进去了。

### Python dict 实际用哪一种？

**CPython 的 `dict` 用的是开放寻址法（更准确地说，是开放寻址的一个变体），不是链地址法。**

这一点很多人会直觉搞错，值得说清楚：

- CPython 3.6 起，`dict` 内部被重写成**紧凑布局（compact dict）**：用一个 `indices` 索引数组记录每个键值对落在哪个槽位，再用一个连续的 `entries` 数组按**插入顺序**存放真正的键值对。
- 冲突处理用的是**开放寻址 + 伪随机探测序列**，不是链表。
- 3.11 起还引入了**分裂表优化**（split table）：共享键（shared keys）场景下把索引和条目拆成两张表，减少内存复制。

所以 `dict` 里的 `dict`/`set` 没有链表指针，取值就是一次数组下标访问。这也是 `dict` 在 CPython 里比某些语言的哈希表快得多的原因之一。

**链地址法在 Python 里并非完全用不上**——`collections.defaultdict`、老式 `dict` 实现、以及一些第三方实现可能用链地址。但 `dict` 和 `set` 这两个内置类型，明确是开放寻址。

> 顺带一提：`set` 在 CPython 里也是哈希表实现，机制和 `dict` 基本一致，只是只存键不存值。

---

## 复杂度：为什么是「平均 O(1)」而不是「最坏 O(1)」

### 三种操作的复杂度

| 操作 | 平均 | 最坏 | 最坏什么时候发生 |
| --- | --- | --- | --- |
| 查找 `d[k]` | O(1) | O(n) | 所有 key 都撞进同一个桶 |
| 插入 `d[k] = v` | O(1) | O(n) | 同上 |
| 删除 `del d[k]` | O(1) | O(n) | 同上 |
| 遍历 `for k in d` | O(n) | O(n) | 与哈希分布无关 |

**「平均 O(1)」里的「平均」是什么？**

是**对所有 key 的随机取值求期望**。前提是哈希函数把 key 散列得足够均匀：每个桶里的元素个数大致相等，那么一次查找平均只需要在桶里比较一次。

**最坏 O(n) 的情况**：如果所有 key 的哈希值恰好相同（或者都落在同一个槽位），哈希表就退化成了一条链表，查找一个元素要比较 n 次。

这种情况在实践中**很难人为制造**，原因是 CPython 对字符串和字节的哈希用了随机种子（下一节详述），攻击者没法预测哈希值。但它不是不存在——理论上依然是最坏 O(n)。

还有一个细节：即使哈希均匀，查找的期望成本也不严格是 1，而是大约 `1 + α/2`（α 是负载因子，见下节）。

### 负载因子与扩容重建

**负载因子（load factor）= 表中元素个数 ÷ 表的总槽位数**，记作 α。

哈希表不可能让 α 无限增长——槽位越满，冲突越频繁，查找越慢。所以工程上通常设一个**阈值**（常取 2/3），超过就**扩容并重建（rehash）**：

1. 申请一块更大的数组（通常是原来的 2 倍）；
2. 把所有元素取出来；
3. 重新计算每个元素的哈希值，放到新表里。

注意第 3 步：扩容的代价是 **O(n)** 的，因为每个元素都要重新定位。但因为每次扩容后容量翻倍，所以**摊还（amortized）到每次插入只有 O(1)**——这也是哈希表插入的「均摊 O(1)」和「最坏 O(n)」的另一个来源。

**用 `sys.getsizeof` 能直接观测到扩容：**

```python
import sys

d = {}
prev = None
for i in range(120):
    d[i] = i
    size = sys.getsizeof(d)
    if prev is not None and size != prev:
        print(f"  插入 {i+1:>3} 个元素 -> getsizeof = {size} bytes  <- 内部表扩容了")
    prev = size
```

实际输出：

```text
  插入    6 个元素 -> getsizeof = 352 bytes  <- 内部表扩容了
  插入   11 个元素 -> getsizeof = 632 bytes  <- 内部表扩容了
  插入   22 个元素 -> getsizeof = 1168 bytes  <- 内部表扩容了
  插入   43 个元素 -> getsizeof = 2264 bytes  <- 内部表扩容了
  插入   86 个元素 -> getsizeof = 4688 bytes  <- 内部表扩容了
```

扩容点出现在 **6、11、22、43、86**。对照一下「容量是 2 的幂、填充率超过 2/3 就扩容」这条规律：

| 扩容时的元素数 | 假设的表容量 | 填充率 | 是否 > 2/3 |
| --- | --- | --- | --- |
| 6 | 8 | 0.75 | ✅ |
| 11 | 16 | 0.69 | ✅ |
| 22 | 32 | 0.69 | ✅ |
| 43 | 64 | 0.67 | ✅ |
| 86 | 128 | 0.67 | ✅ |

规律严丝合缝。**这就是 CPython dict 的扩容策略：表容量取 2 的幂，填充率超过 2/3 时扩容重哈希。**

---

## 在 Python 里长什么样

### dict 的基本操作

```python
d = {"a": 1, "b": 2}

d["c"] = 3                                       # 新增
print("新增 d['c']=3 后:", d)
d["a"] = 10                                      # 修改（键已存在则更新值，顺序不变）
print("修改 d['a']=10 后:", d)
print("读取 d['b']:", d["b"])                     # 读取
print("安全读取 d.get('z', 0):", d.get("z", 0))    # 键不存在返回默认值，不报错
print("删除 d.pop('b'):", d.pop("b"), "-> 剩下", d)  # 删除并返回值
print("'a' in d:", "a" in d, "| 'z' in d:", "z" in d)  # 成员判断
print("keys:", list(d.keys()))                   # ['a', 'c']
print("values:", list(d.values()))               # [10, 3]
print("items:", list(d.items()))                 # [('a', 10), ('c', 3)]
print("len(d):", len(d))                          # 2
```

实际输出：

```text
新增 d['c']=3 后: {'a': 1, 'b': 2, 'c': 3}
修改 d['a']=10 后: {'a': 10, 'b': 2, 'c': 3}
读取 d['b']: 2
安全读取 d.get('z', 0): 0
删除 d.pop('b'): 2 -> 剩下 {'a': 10, 'c': 3}
'a' in d: True | 'z' in d: False
keys: ['a', 'c']
values: [10, 3]
items: [('a', 10), ('c', 3)]
len(d): 2
```

一个常用但容易忽略的差别：`d["z"]` 键不存在时抛 `KeyError`，`d.get("z", 0)` 返回默认值。**用 `in` 先判断再取值会有两次哈希查找，直接用 `.get()` 更快。**

### dict 保序：3.7+ 是语言保证

Python 3.7 起，`dict` **按插入顺序**迭代，这是**语言规范保证**的（3.6 只是 CPython 的实现细节，恰好如此）。

```python
d = {}
for w in ["banana", "apple", "cherry", "apple"]:
    d[w] = d.get(w, 0) + 1
print(list(d.keys()))     # ['banana', 'apple', 'cherry']
print(d)                  # {'banana': 1, 'apple': 2, 'cherry': 1}
```

实际输出：

```text
插入顺序: ['banana', 'apple', 'cherry']
计数结果: {'banana': 1, 'apple': 2, 'cherry': 1}
```

这跟 [5.1 列表 list](../py-05-5-1-list-append-and-friends/) 里的 `list` 保序不一样：`dict` 保的是**插入顺序**，不是排序结果。

两个派生行为：

```python
d = {"a": 1, "b": 2, "c": 3}
del d["b"]
d["b"] = 99
print(list(d.keys()))    # ['a', 'c', 'b']  <- 删除后再加，跑到末尾了

d2 = {"a": 1, "b": 2, "c": 3}
d2["a"] = 10
print(list(d2.keys()))   # ['a', 'b', 'c']  <- 只改值不改顺序
```

实际输出：

```text
del b 后重加 -> ['a', 'c', 'b']
修改已有键的值不改变顺序 -> ['a', 'b', 'c']
```

**这在实践中很重要**：如果你在循环里删除再重新插入同一个 key，它的遍历位置会变，导致遍历行为不可预期。

### 可哈希性：key 必须能算哈希值

只有**不可变**（或至少内容不变）的对象才能当 key。因为哈希表是按「key 的哈希值」定位的，如果 key 的内容能变，它的哈希值就变了，之前存的位置全部失效。

```python
try:
    {["a"]: 1}
except TypeError as e:
    print(e)
# unhashable type: 'list'

print({("a", 1): "value"})        # 元组可以
print({frozenset({1, 2}): "value"})  # frozenset 可以

try:
    {("a", [1]): 1}              # 元组里套了 list，整体不可哈希
except TypeError as e:
    print(e)
# unhashable type: 'list'
```

实际输出：

```text
list 作 key -> TypeError : unhashable type: 'list'
tuple 作 key -> {('a', 1): 'value'}
含 list 的 tuple 作 key -> TypeError : unhashable type: 'list'
frozenset 作 key -> {frozenset({1, 2}): 'value'}
```

规则可以总结成一句话：**`list` / `set` / `dict` 不可哈希；`tuple` / `frozenset` 可哈希，当且仅当它包含的所有元素都可哈希。**

「不可变 → 可哈希」这条规律不是 Python 强制的，而是**约定**：默认实现里，可变类型主动把自己的 `__hash__` 设成了 `None`：

```python
print(getattr([1, 2], "__hash__", "不存在"))   # None
print(getattr({}, "__hash__", "不存在"))       # None
```

`__hash__` 为 `None` 意味着「我不可哈希」，Python 在你拿它当 key 时就会报错。

### `__hash__` 与 `__eq__` 的关系

这是自定义类当 key 时最容易踩的坑。

Python 的规则是：**如果两个对象 `==` 相等，那么它们的哈希值必须也相等**。因为哈希表先比哈希值（快速筛掉绝大多数不相等的），哈希值相同后才去比 `==`。如果两个相等的对象哈希值不同，就会被放到两个不同的槽位里，`d[p1]` 和 `d[p2]` 都查不到——虽然 `p1 == p2`。

```python
class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y

    def __eq__(self, other):
        return isinstance(other, Point) and (self.x, self.y) == (other.x, other.y)

    def __hash__(self):
        return hash((self.x, self.y))      # 必须和 __eq__ 保持一致


p1, p2 = Point(1, 2), Point(1, 2)
print(p1 == p2)                          # True
print(hash(p1) == hash(p2))               # True
print(p1 in {p1, p2})                     # True
print(p2 in {p1, p2})                     # True
```

实际输出：

```text
p1 == p2: True | hash(p1)==hash(p2): True
p1 在 set 中: True
p2 在 set 中: True
```

**如果只定义 `__eq__` 而忘了 `__hash__`，Python 会把这个类的 `__hash__` 自动设为 `None`，让整个类不可哈希：**

```python
class BadPoint:
    def __init__(self, x):
        self.x = x

    def __eq__(self, other):
        return isinstance(other, BadPoint) and self.x == other.x
    # 故意漏掉 __hash__


try:
    hash(BadPoint(1))
except TypeError as e:
    print(e)
# unhashable type: 'BadPoint'

print(BadPoint.__hash__)   # None
```

实际输出：

```text
只定义 __eq__ 不定义 __hash__ -> TypeError : unhashable type: 'BadPoint'
BadPoint.__hash__ = None
```

这是 Python 故意设计的：既然你重新定义了「相等」的含义，Python 就无法替你推导哈希值，所以强制你显式声明。**想让它可哈希，就手动补上 `__hash__`。**

还有一个小陷阱，数值相等但类型不同的对象是同一个键：

```python
print({True: 1, 1: "x"})      # {True: 'x'}
print({1: "a", 1.0: "b"})     # {1: 'b'}
```

因为 `True == 1`、`1 == 1.0`，哈希值也相同，所以 `True`、`1`、`1.0` 在字典里是**同一个键**。

### 哈希随机化（PYTHONHASHSEED）

CPython 默认对 `str`、`bytes` 等类型的哈希做**随机化**（SipHash13 算法，`sys.hash_info` 里可以看到 `algorithm='siphash13'`）。每个新进程启动时会随机选一个种子。

```python
print(hash("abc"))
print(hash("abc"))
```

同一个进程内两次调用相同；**换个进程再跑，值就变了**：

```text
# 进程 1
hash('abc') = 2335789333079620703
hash('abc') = 2335789333079620703

# 进程 2
hash('abc') = 5939398419020045774
hash('abc') = 5939398419020045774
```

**意义**：这是针对**哈希碰撞攻击**的防御措施。攻击者如果能预测哈希值，就能精心构造一串 key，让它们全部撞进同一个桶，把哈希表退化成链表，让你的程序从 O(1) 掉到 O(n)，形成拒绝服务攻击。随机化让攻击者无法预测。

**副作用**：依赖 `hash()` 具体数值或者依赖 `set` 迭代顺序的代码，跨进程就不稳定了。

想关掉随机化，可以设环境变量 `PYTHONHASHSEED=0`：

```text
# PYTHONHASHSEED=0，进程 1
hash('abc') = -4594863902769663758
# PYTHONHASHSEED=0，进程 2
hash('abc') = -4594863902769663758
```

这时哈希值跨进程也稳定了。

注意 **`int` 的哈希是不随机的**——`hash(1234) == 1234`，因为整数直接用值本身当哈希。

`set` 的迭代顺序也不保证（因为它本质是哈希表），而 `dict` 的顺序是插入顺序、跨进程稳定。这两者要分清：

```text
# 进程 1
set 迭代顺序: ['banana', 'cherry', 'apple']  <- 每次进程可能不同
dict 迭代顺序: ['banana', 'apple', 'cherry']
```

所以**永远不要依赖 `set` 的迭代顺序**。需要有序结果就 `sorted(s)`；需要保序去重就 `list(dict.fromkeys(items))`。

---

## 实战示例

### 用 dict 把两数之和从 O(n²) 降到 O(n)

这是哈希表最经典的用途：**用空间换时间，把「查找另一个数」从 O(n) 变成 O(1)**。

暴力解法是双层循环枚举所有配对，O(n²)。用 dict 的思路是：**遍历时把见过的数存起来，边走边问「我需要的那个数你见过吗」**。

```python
def two_sum(nums, target):
    seen = {}                      # 记录已经走过的数 -> 它出现过的下标
    for i, x in enumerate(nums):
        need = target - x          # 我需要找的另一半
        if need in seen:           # O(1) 查找
            return [seen[need], i]
        seen[x] = i                # 记下当前数
    return []


print(two_sum([2, 7, 11, 15], 9))   # [0, 1]
print(two_sum([3, 2, 4], 6))        # [1, 2]
print(two_sum([3, 3], 6))           # [0, 1]
```

实际输出：

```text
nums=[2,7,11,15], target=9 -> [0, 1]
nums=[3,2,4], target=6 -> [1, 2]
nums=[3,3], target=6 -> [0, 1]
```

时间复杂度 **O(n)**，空间复杂度 **O(n)**。

这题的完整讨论（暴力解法、哈希解法、一题多解）在 [力扣 · 哈希 · 1. 两数之和](../lc-01-1-two-sum/)，那里的思路和这里是同一套。

### list 查找 O(n) vs dict 查找 O(1)

用实测数据看差距：

```python
import time

N = 200_000
big_list = list(range(N))
big_dict = {i: i for i in range(N)}
target = N - 1          # 放在最后，list 必须扫到底

t0 = time.perf_counter()
target in big_list
t1 = time.perf_counter()
target in big_dict
t2 = time.perf_counter()

print(f"list  len={N}  查找耗时: {(t1-t0)*1000:.3f} ms")
print(f"dict  len={N}  查找耗时: {(t2-t1)*1000:.3f} ms")
```

实际输出（**具体数字与机器相关，数量级才是重点**）：

```text
list  len=200000  查找耗时: 1.450 ms
dict  len=200000  查找耗时: 0.022 ms
倍数: dict 约为 list 的 64.7 倍快
```

再看规模翻倍时的趋势——这才是关键：

```python
for n in (100_000, 200_000, 400_000):
    bl = list(range(n))
    bd = {i: i for i in range(n)}
    tgt = n - 1
    a = time.perf_counter(); tgt in bl; b = time.perf_counter()
    tgt in bd; c = time.perf_counter()
    print(f"n={n:>7}  list {(b-a)*1000:8.3f} ms   dict {(c-b)*1000:8.3f} ms")
```

实际输出：

```text
n= 100000  list    0.653 ms   dict    0.002 ms
n= 200000  list    1.271 ms   dict    0.002 ms
n= 400000  list    2.547 ms   dict    0.003 ms
```

规律非常清楚：

- **list 查找耗时随 n 线性增长**（0.65 → 1.27 → 2.55 ms，正好翻倍）。这是 O(n)。
- **dict 查找耗时几乎是一条水平线**（0.002 → 0.002 → 0.003 ms）。这是 O(1)。

一个诚实的补充：在 n 很小（几十个元素以内）时，`list` 的 `in` 反而可能更快，因为它的内存连续、缓存友好，`dict` 的常数开销（算哈希、查索引）反而占大头。**哈希表的优势要到规模足够大才显现**。

### set 的去重用途

`set` 是只存键的哈希表，最常见的用途是去重和成员判断。

```python
words = ["a", "b", "a", "c", "b", "a"]

uniq = set(words)
print(sorted(uniq))                 # ['a', 'b', 'c']  <- 想要确定顺序就 sorted
print(list(set(words)))              # 顺序不保证！每次运行都可能不同
print(list(dict.fromkeys(words)))    # ['a', 'b', 'c']  <- 保序去重
```

实际输出：

```text
原 list: ['a', 'b', 'a', 'c', 'b', 'a']
sorted(set(words)): ['a', 'b', 'c']
注意：list(set(words)) 每次运行顺序都可能不同
保持顺序的去重: list(dict.fromkeys(words)) = ['a', 'b', 'c']
```

`list(dict.fromkeys(words))` 是保序去重的标准写法：`dict.fromkeys` 用序列里的元素作键建字典，重复的键只保留第一次出现的位置，于是天然保序。这个技巧在配合 [5.5 列表推导式](../py-05-5-5-list-comprehension/) 时很常见。

计数也可以用哈希表：

```python
from collections import Counter

print(dict(Counter(["a", "b", "a"])))    # {'a': 2, 'b': 1}
```

实际输出：

```text
Counter: {'a': 2, 'b': 1}
```

---

## 常见误解与易错点

### ❌ 误解 1：「哈希表一定 O(1)」

**纠正**：是**期望 O(1)**，最坏 O(n)。所有 key 撞进同一个桶时，哈希表退化成链表，查找变成线性。

而且插入的**单次**代价可能是 O(n)（扩容重建），只是**均摊** O(1)。

### ❌ 误解 2：「哈希函数是加密」

**纠正**：哈希函数和加密是**完全不同的东西**。

| | 哈希（hash） | 加密（encryption） |
| --- | --- | --- |
| 目的 | 快速定位数据、做字典键 | 保护机密，防窃听 |
| 可逆 | **不可逆**（单向） | 可逆（有密钥） |
| 有密钥 | 没有 | 有 |
| 输出长度 | 定长 | 与原文等长 |
| 碰撞 | **必然发生**，靠机制处理 | 不应发生 |

`hash("abc")` 返回一个定长整数，你**没法从它反推出 `"abc"`**。它不是加密，也不提供任何安全性。

**需要密码学强度的哈希（比如存密码），要用 `hashlib` 模块**：

```python
import hashlib
print(hashlib.sha256(b"abc").hexdigest())
```

### ❌ 误解 3：「哈希冲突是 bug」

**纠正**：哈希冲突是**数学上必然**的（有限哈希空间装无限 key），是哈希表的**正常工作机制**，不是 bug。所有哈希表都必须有处理冲突的策略——要么链地址法，要么开放寻址法。**能正确处理冲突的哈希表才是好哈希表。**

### ❌ 误解 4：「dict 是无序的」

**纠正**：**在 Python 3.7+ 是错的**。3.7 起 `dict` 按插入顺序迭代，这是语言规范保证的，3.6 只是 CPython 的实现细节。

但这条误解有历史原因，所以要区分：

- `dict`：**保序**（插入顺序，3.7+ 保证）。
- `set`：**不保证顺序**（它是哈希表，顺序由哈希分布决定）。

```python
d = {"z": 1, "a": 2}
print(list(d.keys()))      # ['z', 'a']  <- 插入顺序，不是排序
print(sorted(set(d)))      # ['a', 'z']  <- set 想有序要显式 sorted
```

### ❌ 误解 5：「哈希值可以直接当密码存」

**纠正**：Python 内置的 `hash()` 会**随机化**，每次进程启动都变，而且它**不抗碰撞攻击**。存密码要用 `hashlib.pbkdf2_hmac` / `bcrypt` / `argon2` 这类带盐的慢哈希。

### ❌ 误解 6：「`dict` 支持 `&` 集合运算」

**纠正**：**不支持**。`&` 是 `set` 的运算符，对 `dict` 会直接报错：

```python
{"a": 1} & {"a": 2}
# TypeError: unsupported operand type(s) for &: 'dict' and 'dict'
```

`dict` 支持的是 `|`（合并）：

```python
print({"a": 1} | {"b": 2})                    # {'a': 1, 'b': 2}
print({"a": 1, "b": 2} | {"b": 9, "c": 3})     # {'a': 1, 'b': 9, 'c': 3}
```

实际输出：

```text
TypeError: unsupported operand type(s) for &: 'dict' and 'dict'
{'a':1} | {'b':2} = {'a': 1, 'b': 2}
{'a':1,'b':2} | {'b':9,'c':3} = {'a': 1, 'b': 9, 'c': 3}
```

但 `dict` 的 **视图对象**支持集合运算，因为视图本质上是集合：

```python
d = {"a": 1, "b": 2}
print(d.keys() & {"a"})            # {'a'}
print(sorted(d.keys() | {"c"}))    # ['a', 'b', 'c']  <- 集合运算结果是集合，顺序不保证
```

实际输出：

```text
d.keys() & {'a'} -> {'a'}
d.keys() | {'c'} -> ['a', 'b', 'c']
```

### ❌ 误解 7：「`d[k]` 和 `d.get(k)` 等价」

**纠正**：`d[k]` 键不存在时抛 `KeyError`；`d.get(k)` 返回 `None`（或你给的默认值）。另外 `d.get(k)` 只查一次哈希表，比 `if k in d: d[k]` 的两次查找快。

### ❌ 误解 8：「删除再插入同一个 key，顺序不变」

**纠正**：会变。删除后重新插入，key 会排到**末尾**（因为 dict 保的是插入顺序）。已在前面验证过。

### ⚠️ 易错点：`defaultdict` vs `setdefault`

```python
from collections import defaultdict

dd = defaultdict(list)
dd["x"].append(1)      # 直接用，key 不存在时自动建一个 list
print(dict(dd))        # {'x': [1]}

d = {}
d.setdefault("k", []).append(1)   # 也可以
print(d)              # {'k': [1]}
```

实际输出：

```text
defaultdict(list): {'x': [1]}
setdefault: {'k': [1]}
```

注意 `d.setdefault("k", [])` 的返回值是那个**新建的空列表**（还没有内容），所以直接 `.append(1)` 的写法能work，但如果不接返回值去 append 就白干了。`defaultdict` 更直观。

### ⚠️ 易错点：`dict.keys()` 是**视图**，不是列表

```python
d = {"a": 1}
view = d.keys()
d["b"] = 2
print(list(view))     # ['a', 'b']  <- 视图是活的，跟着 dict 变
```

实际输出：

```text
加入 'b' 后视图: ['a', 'b']
```

需要真正的列表就 `list(d.keys())`。

---

## 怎么选：dict / set 还是 list

哈希表不是万能的。以下是选择依据。

### 用 `dict` / `set` 的场景

- **需要按 key 快速查找**：数据量上千以上，且查找是高频操作。
- **需要去重**：`set` 或 `list(dict.fromkeys(...))`。
- **需要按键分组/计数**：`Counter` 或 defaultdict。
- **键是稀疏的、不连续的**：比如用学号当键、用字符串 ID 当键。
- **key 的数量远大于小整数的连续范围**：`d[10000000]` 这种。

### 用 `list` / 数组更合适的场景

- **键很少（几个到几十个）且要保持顺序**：哈希表的优势（O(1) 查找）在这种规模下体现不出来，反而增加内存和常数开销。
- **元素本身已经有序或需要排序**：直接用 `list` + `sorted()`，别硬用 `dict` 模拟有序表。
- **需要频繁按下标访问**：`list[i]` 是 O(1)，而且内存紧凑。
- **元素允许重复、且顺序至关重要**：`list` 天然保序保重复。
- **只有几个固定字段的结构**：与其用 dict，不如用 `dataclass` 或 `NamedTuple`（既保序又有类型检查，还更省内存）。

### 快速对照表

| 需求 | 选择 |
| --- | --- |
| 按 key 查 value | `dict` |
| 只关心「在不在」 | `set` |
| 保序去重 | `list(dict.fromkeys(items))` |
| 有序且要排序 | `list` + `sorted()` |
| 按下标访问 | `list` |
| 计数 | `Counter` |
| 分组 | `defaultdict(list)` |
| 键少 + 要保序 | `list`（或 `dict`，看查找频率） |

### 一个常见的性能陷阱

把 `list` 当成哈希表用，是很常见的低效写法：

```python
# ❌ 慢：每次都要线性扫描
if "apple" in fruit_list:
    ...

# ✅ 快：O(1)
if "apple" in fruit_set:      # fruit_set = set(fruit_list)
    ...
```

反过来，如果列表只有 3 个元素，`in` 遍历一下反而最快，强行转 `set` 只会更慢。**判断依据是规模和查找频率，不是习惯。**

---

## 小结

- **哈希表 = 哈希函数 + 数组**。把 key 变成整数下标，直接定位 value，跳过了「逐个比较」。
- **冲突必然发生**（抽屉原理），关键是怎么处理：链地址法挂链表，开放寻址法往后挪。**CPython 的 `dict` / `set` 用的是开放寻址。**
- **期望 O(1)，最坏 O(n)**。平均 O(1) 依赖哈希函数散列得均匀；最坏情况是所有 key 撞进同一个桶。
- **负载因子超过 2/3 触发扩容重哈希**，单次扩容 O(n)，但摊还到每次插入是 O(1)。
- **`dict` 在 3.7+ 保证插入顺序**，但 `set` 不保证顺序。
- **key 必须可哈希**：不可变类型才行；`list` / `set` / `dict` 不行，`tuple` / `frozenset` 行。
- **`__hash__` 和 `__eq__` 要配套**。只定义 `__eq__` 会让类变成不可哈希。
- **哈希 ≠ 加密**。哈希不可逆、不带密钥、不提供安全性；密码学哈希要用 `hashlib`。
- **不要依赖 `hash()` 的具体数值**，它对字符串是跨进程随机的。

---

## 相关条目

- [5.1 列表 list](../py-05-5-1-list-append-and-friends/) —— 与 `dict` 对照的线性结构，查找 O(n)
- [5.4 集合 set](../py-05-5-4-set-basics/) —— `dict` 的「只有键」形态：去重规则、可哈希要求、集合运算
- [5.5 列表推导式](../py-05-5-5-list-comprehension/) —— `list(dict.fromkeys(...))` 等去重技巧的常见搭档
- [力扣 · 哈希 · 1. 两数之和](../lc-01-1-two-sum/) —— 哈希表 O(n) 解法的经典题
- [力扣 · 哈希 · 128. 最长连续序列](../lc-01-128-longest-consecutive-sequence/) —— `set` 的成员唯一性如何换来摊还 O(n)
</content>
