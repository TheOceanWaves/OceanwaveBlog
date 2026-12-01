---
title: "分析这段 try/except/else/finally 代码"
published: 2026-12-01T15:58:25
description: "try/except/else/finally 四个子句的分工，as e 拿到什么，以及三处值得改进的地方。"
image: ''
tags: ["异常处理", "try", "except", "finally"]
category: "文件操作与异常处理"
chapter: "08"
chapterTitle: "文件操作与异常处理"
section: "8.1"
sectionTitle: "异常处理 try/except/else/finally"
draft: false
lang: ''
---

```python
def get_score(scores, name):
    if not isinstance(name, str):
        # raise 主动抛出异常
        raise TypeError(f"name 必须是字符串, 实际是 {type(name).__name__}")
    return scores[name]

scores = {"小明": 90, "小红": 85}

# 完整四件套：try/except/else/finally
try:
    score = get_score(scores, "小明")
    print(f"小明的分数: {score}")
except KeyError as e:
    # as e 拿到异常对象
    print(f"找不到: {e}")
else:
    # try 没抛异常时才走 else
    print("查询成功")
finally:
    # 不管成功失败都走 finally
    print("查询结束")

print("---")

# 一个 except 子句捕获多种异常
try:
    value = int("abc")  # 会抛 ValueError
except (ValueError, TypeError) as e:
    print(f"转换错误: {e}")
```

这是一段演示**异常处理机制**的代码。先给实际运行结果：

```text
小明的分数: 90
查询成功
查询结束
---
转换错误: invalid literal for int() with base 10: 'abc'
```

## 逐块拆解

### 1. 被调用方 `get_score`

```python
if not isinstance(name, str):
    raise TypeError(f"name 必须是字符串, 实际是 {type(name).__name__}")
return scores[name]
```

- `isinstance(name, str)` 判断类型，不是字符串就**主动抛异常**（`raise`）。`raise` 不会让程序"报错退出"，它只是**制造**一个异常对象并交给上层处理。
- `type(name).__name__` 取类型名，`__name__` 是类对象的"名字"属性。直接用 `type(name)` 会打印 `<class 'int'>`，加 `.__name__` 才得到干净的 `int`。
- `scores[name]` 是字典查表：键存在就返回分数，不存在就由 Python 自动抛出 `KeyError`。

### 2. 四件套的分工

| 子句 | 执行时机 |
|---|---|
| `try` | 放**可能出错**的语句 |
| `except X as e` | try 里真的抛了 X 类型的异常才走；`e` 是异常对象 |
| `else` | try **没抛任何异常**才走（正常路径） |
| `finally` | 无论成功失败**一定**走，通常用来释放资源（关文件、断连接） |

关键点：`else` 存在的意义是让"业务成功后的逻辑"待在 `try` 外面。否则写在 `try` 里的话，它自己抛的异常也会被 `except` 误抓，掩盖真正的错误。

### 3. `as e` 拿到什么

`except KeyError as e` 里的 `e` 就是那个异常实例，可以打它的类型和消息：

```python
except KeyError as e:
    print(f"找不到: {e}")        # 找不到: '小红'   ← 消息带引号
    print(repr(e.args))         # ('小红',)
```

`KeyError` 的 `str(e)` 等于键的 `repr`，所以会带上引号。

### 4. `except (ValueError, TypeError) as e`

一个 except 捕获多种异常，用**元组**括起来。只要抛出的异常是其中任一类型，就进这个分支。

## 几处值得改进的地方

### ① 抛出的异常类型和捕获的不匹配（真问题）

`get_score` 会抛 `TypeError`，但调用方只写了 `except KeyError`。传个非字符串进去，`TypeError` 会**没人接**，直接崩掉：

```python
try:
    score = get_score(scores, 123)     # 抛 TypeError
except KeyError as e:
    print(f"找不到: {e}")               # 接不住！
except TypeError as e:
    print(f"类型错: {e}")               # ← 得补上这个
```

### ② 异常链用 `raise ... from`

想保留"是谁引起的"这层因果，写法是：

```python
try:
    ...
except KeyError as e:
    raise LookupError(f"查不到 {name}") from e
```

`from e` 会把原异常挂到 `__cause__` 上，traceback 里能看到"直接原因 → 根本原因"两层，比只有一个 `KeyError` 好排查。

### ③ `e` 用完会被删除

Python 3 在 except 块结束时会把 `e` 这个名字解绑（防止异常对象和 traceback 互相引用造成内存泄漏）。所以块外再访问 `e` 会报 `NameError`——需要在块外用，就先 `err = e` 存一份。

### ④ 别写裸 `except:`

`except:` 会连 `KeyboardInterrupt`（Ctrl+C）和 `SystemExit` 一起吞掉，程序就没法中断了。要兜底就写 `except Exception:`。

### ⑤ 最后一个 except 捕多了

`int("abc")` 只可能抛 `ValueError`，`TypeError` 那一项是多余的——除非你同时还调用了 `int(None)` 之类可能抛 `TypeError` 的东西。

## 顺带一句

这段代码整体是在做**教学演示**，结构清晰；但真写业务代码时，更推荐把"查找"这种可能失败的操作用一个更明确的信号表达，而不是靠异常做流程控制（比如用 `scores.get(name)` 返回 `None` 判断，语义比"抛异常表示没找到"更直白）。异常更适合处理**真正的意外错误**。
