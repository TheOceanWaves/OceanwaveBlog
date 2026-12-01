---
title: 'print(type(age)) 的作用是什么'
published: 2026-11-30T15:58:18
description: "type() 返回对象的类型，打印出来用于校验 int(input()) 这样的类型转换是否真的成功了。"
image: ''
tags: ["类型检查", "type", "input", "类型转换"]
category: "基础语法"
chapter: "02"
chapterTitle: "基础语法"
section: "2.2"
sectionTitle: "数据类型与类型转换"
draft: false
lang: ''
---

```python
# input() 读到的是字符串，用 int() 转成整数
age = int(input())
print(f"你今年{age}岁，明年{age + 1}岁")
print(type(age))
```

`print(type(age))` 是在**打印 `age` 这个变量的类型**，用来确认 `int()` 转换确实成功了。

`type(x)` 是内置函数，返回对象的类型对象；外面套 `print()` 才把它显示出来。运行结果：

```text
你今年18岁，明年19岁
<class 'int'>
```

## 它解决的是什么问题

这段代码的关键在 `int(input())` 这一步：

- `input()` 返回的一定是 `str`，哪怕你敲的是 `18`
- `int(...)` 把它转成真正的整数 `18`
- `type(age)` 打印出 `<class 'int'>`，告诉你转换成功了

如果去掉 `int()`，`type(age)` 会打印 `<class 'str'>`，而 `age + 1` 会直接报错 `TypeError: can only concatenate str (not "int") to str` —— 这正是这个 `type()` 检查要提前暴露的问题。

## 两个实用变体

```python
print(type(age).__name__)        # int    （只要类名，不要 <class 'int'>）
print(isinstance(age, int))       # True   （更 Pythonic 的判断方式）
```

## 一个坑

`int()` 遇到非数字会直接抛异常中断程序：

```text
ValueError: invalid literal for int() with base 10: 'abc'
```

如果输入不可控，稳妥的写法是先判断再转：

```python
s = input().strip()
if s.isdigit():
    age = int(s)
    print(f"你今年{age}岁，明年{age + 1}岁")
else:
    print("请输入数字")
```

顺带说，`print(type(age))` 这类语句属于**调试用的打印**，确认类型无误后一般就该从正式代码里删掉——真要在运行时保留信息，更合适的写法是日志，而不是往 stdout 里塞类型名。
