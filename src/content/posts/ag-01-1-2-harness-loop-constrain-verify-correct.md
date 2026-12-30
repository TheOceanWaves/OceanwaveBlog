---
title: "逐行详解 Agent 循环伪代码：Harness 的约束、验证与纠正"
published: 2026-12-30T10:45:00
description: "把《深入理解 AI Agent》v3.0 §1.2 的 Harness 运行循环伪代码逐行拆开：约束放在执行前、验证放在工具返回和任务结束两处、纠正结果回写上下文，并讲清它与 §1.1.5 精简版的差别。"
tags: ["Harness", "ReAct", "约束", "验证", "纠正", "Agent 循环"]
category: "AI Agent 入门"
module: "agents"
chapter: "01"
section: "1.2"
---

## 一句话结论

这段循环做的事情是：**模型每轮只负责决策，Harness 在决策前后各加一道关卡——执行前用 `constrain` 拦住不该发的调用，执行后用 `verify` 核对工具返回，模型声称做完时再用 `verify_completion` 核对任务的完成态；所有拦下来的理由和纠正后的结果都写回 `history`，成为模型下一轮的观测**。于是「结束」不再是模型一句话说了算，而是「预算没花完 + 验证通过」同时成立。

## 出处校正：这段代码属于 §1.2，不是 §1.1.5

先把这个错位说清楚，否则逐行读会读歪。

| 项 | §1.1.5「ReAct 循环」 | §1.2「Harness 工程：模型之外的竞争力」 |
| --- | --- | --- |
| 书内页码 | p.14–15 | p.18–20 |
| PDF 页码 | p.22–23 | p.26–28 |
| 代码形态 | 精简版循环（`repeat` 风格伪代码），4 步 | 完整版循环（Python 风格伪代码），带预算、约束、验证、纠正、未完成报告 |
| 代码位置 | p.15 | **p.20（PDF p.28）** |

你截图里那段带 `within_budget`、`constrain`、`verify`、`verify_completion`、`correct`、`report_incomplete` 的代码，是**书内 p.20、§1.2 的完整版**。§1.1.5 里给的是它的精简版（书内 p.15），只有「拼上下文 → 模型决策 → 校验并调度调用 → 把观测写回」四件事。

书本身交代了两者的关系。§1.1.5 在精简版前面写（书内 p.15）：

> 运行循环可以用下面的 Python 风格伪代码表示。Model 决定下一步，Harness 组装上下文并校验、调度调用，工具在环境中执行并返回观测。这里以模型停止请求工具作为结束条件，生产系统的验证与退出机制将在后文展开。

这句「生产系统的验证与退出机制将在后文展开」，展开的地方就是 §1.2 的这段完整版。而 §1.2 在完整版之后写（书内 p.20）：

> 这段循环把约束放在执行前，把验证放在工具返回和任务结束时，再把纠正结果带回上下文。第二章将展开 API 消息循环，第四、五章介绍工具执行与自动验证。

两句话对起来看：**精简版是骨架，完整版就是在骨架上补了「约束、验证、纠正」三件可靠性工程。**

## 代码原文（§1.2，书内 p.20）

```python
history = [user_request, Environment.observe()]

while Harness.within_budget():
    decision = Model(Harness.build_context(history))
    history.append(decision)

    if decision has no tool call:
        verdict = Harness.verify_completion(decision, Environment)
        if verdict.passed:
            return decision.answer
        history.append(verdict.feedback)
        continue

    for call in decision.tool_calls:
        permission = Harness.constrain(call)
        if permission.denied:
            history.append(permission.feedback)
            continue

        result = Harness.dispatch(call)
        verdict = Harness.verify(result, Environment)
        if not verdict.passed:
            result = Harness.correct(call, result, verdict)
        history.append(result)

return Harness.report_incomplete(history)
```

先声明一个读法：书里明说这是「Python 风格伪代码」，所以 `if decision has no tool call:` 不是合法 Python 语法，读作「若 decision 中不含工具调用」；`verdict.passed`、`permission.denied`、`decision.tool_calls`、`decision.answer`、`verdict.feedback` 这些字段是代码自己引入的，书里没有另外给数据结构定义（这一点在第「书里没有展开的部分」一节还会提）。

## 逐行详解

### 1. 初始化：`history = [user_request, Environment.observe()]`

这行做了两件事。

- `user_request`：用户这条请求，**照原样进历史**。后面所有决策都建立在它之上。
- `Environment.observe()`：**在模型第一次思考之前，先读一次环境状态**，并把它和用户请求并排放进 `history`。

为什么要有 `observe()`？因为精简版 §1.1.5 的初始状态是 `history = [user_request]`——模型只能从用户这句话里猜环境长什么样；而完整版假定「模型要做出可靠的第一个决定，得先看到环境当前的真实状态」。这和后面 `verify(result, Environment)` 是同一套思路的两端：**行动的起点看环境，行动的终点也用环境核**。

书里对应的话（§1.2，书内 p.19）：「验证则要把模型的陈述与可核对的证据连接起来。例如，退款成功应由交易系统中的状态确认」——证据从哪来？从环境来，而环境状态是靠 `observe` 与后续 `dispatch` 的返回拿到的。

**事实边界**：`Environment.observe()` 具体观察什么（文件列表？订单状态？页面 DOM？进程表？），书里没有展开，也没有给字段或例子。不要自己往里补。

### 2. 循环入口：`while Harness.within_budget():`

这是**整个循环唯一的全局闸门**，也是最外层的退出条件。

- `within_budget()` 每轮开头判一次，返回假就跳出循环，直接落到最后一行 `report_incomplete(history)`。
- 书名上它属于「约束」这一类（Harness 的 Constrain 功能），但它的尺度不是某一次调用，而是**整段运行**：步数、token、时间、费用之类的预算阈值。
- 换个说法：**它把「一直循环下去」这件事变成了有界循环**。模型可以一直想继续，预算说了算。

书里对这一点的口径（§1.2，书内 p.19）：「纠正机制需要兼顾任务恢复和用户体验。遇到短暂故障，可以在预算内自动重试，避免频繁打断用户」，以及构建 Harness 要考虑的工作里提到「熔断器 Circuit Breaker：连续失败达到阈值后停止重试」。可以看到书是把它当「停止重复操作」的机制来讲的。

**事实边界**：`within_budget()` 的具体口径（按 token？按步数？按墙钟时间？按调用次数？）、阈值是多少、有没有熔断器式的失败计数，**书里没有展开**，也没给数字。

### 3. 决策：`decision = Model(Harness.build_context(history))`

这一行有两个动作，责任分属两边：

- `Harness.build_context(history)`：**Harness 动**。`history` 是原始流水账（用户请求、观测、决策、反馈、结果），它不是模型输入；`build_context` 把这份流水账转换、裁剪、组织成这一轮真正要喂给模型的内容。这正是五项功能表里 Context 那一行的定义：**「选择和组织当前决策所需的信息，保存任务进度与关键依据」**。
- `Model(...)`：**模型动**。它只看得到 `build_context` 交出来的上下文，产出 `decision`。

和 §1.1.5 的对应关系：精简版写的是

```
context = stable_prefix + history
decision = Model(context)
```

也就是把「稳定前缀」显式拼出来。完整版改成 `Harness.build_context(history)`——**那份稳定前缀（系统提示词、工具定义、知识等不随轮次变化的部分）被收进了 `build_context` 内部**，因为上下文管理不只是拼字符串，还要做选择与组织（例：当前任务进度、关键依据、压缩掉冗余的多轮记录）。

注意这是**对应关系**，不是书中逐字给出的等式：书中没有一句话说「`stable_prefix` 就是 `build_context` 的一部分」，但从两版的写法和 Context 功能行的定义可以这样对上。这里标明是解读，不是引用。

### 4. 先写回决策：`history.append(decision)`

`decision` 在**任何工具执行之前**就被写进历史。为什么放这个位置？

因为它保证了历史里的时间顺序是：

```
… → 模型决定「我要调这几样东西」/「我认为答案是这个」 → 系统对这次决定的反馈
```

后面无论是 `permission.feedback`、`result`（或纠正后的 `result`）、还是 `verdict.feedback`，都紧跟在「被回应的是哪个决定」后面。这样模型下一轮看到上下文时，能对得上号：哪条反馈是针对哪次调用/哪次声明的。

如果反过来先执行再追加，历史里就会变成「先有一条结果，后有一条决定」，模型无法把反馈归因到具体动作上——那纠正就无从下手了。书里提到纠正要支持「接续生成」，接续的前提就是模型知道自己上一轮停在哪。**（这一段是从代码顺序推出的读法，书里没有逐字讨论追加时机。）**

### 5. 无工具调用分支：`if decision has no tool call:`

模型这一轮没有请求任何工具 = 它「声称任务结束了」，并给出了 `decision.answer`（注意是**声称**）。

在 §1.1.5 精简版里，这种情况直接 `return decision.answer`——结束条件就是「模型不再请求工具」。完整版在这里插了一道关卡：

```python
verdict = Harness.verify_completion(decision, Environment)
```

**这是「Verify」功能的第二处使用**，验的对象不是一次工具返回，而是**任务是否真的完成**。它的参数有两个：`decision`（模型声称的结论）与 `Environment`（真实环境状态）——注意它同一行里也用 `Environment` 作为参照系，符合书里「退款成功应由交易系统中的状态确认」的口径。

然后分成两路：

- `if verdict.passed: return decision.answer` —— **正常出口**。这是全段两个 `return` 之一。任务完成、验证通过，答案才被交出去。
- 否则：`history.append(verdict.feedback)` + `continue` —— **拒绝收工**。

`verdict.feedback` 写进历史之后紧跟 `continue`，这个 `continue` 位于 `while` 层（缩进 8 空格），含义是：**跳到下一轮 while，重新 `build_context(history)` 再问一次模型**。此刻 `history` 里多的那条 `feedback` 就是「你宣布完成，但没通过核验，原因是 ……」，模型下一轮看到它，被迫继续（补做、改答案、或者补调工具）。

所以这个 `continue` 的语义可以准确表述为：**把「未通过核验」的反馈当成一条新的观测，带着它再问模型一次。** 模型不能单方面宣布任务完成——这是本节相对 §1.1.5 最重要的一处收紧。

### 6. 有工具调用分支：`for call in decision.tool_calls:`

一次决策可以包含多个调用，`for` 对每个调用做同一套三步处理：**约束 → 调度 → 验证**。

（§1.1.5 精简版在这行挂了注释「`# 相互独立的调用可并行执行`」；§1.2 这版没有再写这条注释，用 `for` 表达「对每个调用做同样处理」。**书里没有展开多调用的调度策略与并行细节**，不要从 `for` 推出「工程上必须串行」。）

#### 6.1 执行前：`permission = Harness.constrain(call)`

**这是全段最核心的设计之一：`constrain` 在 `dispatch` 之前。**

它考的是五项功能表里 Constrain 那一行写的东西：「按最小权限开放能力，并在**执行前**检查操作、参数与授权范围」，例子是文件访问范围、退款金额上限、工具调用审批。书里还给了个类比（§1.2，书内 p.19）：「约束可以从默认关闭敏感能力开始：涉及敏感资源或外部副作用的能力，获得明确授权后再开放，类似手机 App 申请相机或位置权限。」

为什么必须在执行前？因为工具调用是**有副作用的**——退款一旦发起、文件一旦删除、命令一旦执行，事后检查是来不及的。所以 `constrain` 的作用是「**在动手之前决定这次调用能不能发**」，而不是事后审计。它检查的是三样东西：操作本身、参数（比如金额是否超上限）、以及授权范围（这个 Agent/这次会话有没有权限做这件事）。

`permission` 至少有两个可读出的字段：`denied`（是否拒绝）与 `feedback`（拒绝理由）。

#### 6.2 被拒绝：`history.append(permission.feedback)` + `continue`

被拒的调用**不会走到 `dispatch`**，它的 `permission.feedback` 会被写进历史。

这里有一个**极易读错的点**：这个 `continue` 在 `for` 层（缩进 12 空格），不是 `while` 层。它只跳过**这一次调用**，这一批里后面的调用照样处理；等 `for` 走完，才回到 `while` 顶部问模型。

两个 `continue` 的区别值得单列：

| 位置 | 缩进层级 | 含义 |
| --- | --- | --- |
| 第 12 行（完成核验未通过） | `while` 层 | 立刻回到下一轮模型调用，带上核验反馈 |
| 第 18 行（调用被约束拒绝） | `for` 层 | 只跳过本次调用，继续处理同一批的其他调用 |

被拒之后为什么还要继续处理同批的其他调用？因为约束拒的只是**这一个调用**，同一批里其他调用可能完全合法；全部处理完之后，模型下一轮能从历史里读到「哪些被拒了、为什么」，从而换参数、换路径或者改策略。

#### 6.3 执行：`result = Harness.dispatch(call)`

**这一步才是真正动手**：Harness 把调用派发给工具，工具在环境里执行，返回观测 `result`。书里对分工的公式是 `Agent = Model + Harness`，工具/环境完成实际操作——`dispatch` 正是 Harness「工具接口」功能的落点，对应五项功能表里的 Tools 行（「提供观测与行动接口；名称直观，参数配有例子，返回值和错误清晰」）。

一个值得注意的细节：§1.1.5 那版传的是 `Harness.dispatch(validated_call)`（校验后的调用），§1.2 这版传的是 `dispatch(call)`（原始调用），`constrain` 的产物只用来判 `denied`。**书里没有逐字说明这两个写法上的差别是否有额外语义**；合理读法是：`constrain` 在这里是**闸门**而不是**改写器**——它决定放不放行，不改调用本身。这一条属于解读，标注在此。

#### 6.4 执行后核验：`verdict = Harness.verify(result, Environment)`

**这是「Verify」功能的第一处使用**，验的对象是这一次工具执行的结果，参照系同样是 `Environment`。

注意它和第 5 步的 `verify_completion(decision, Environment)` 是**两个不同的核验**：

| 核验 | 验什么 | 参数 | 作用 |
| --- | --- | --- | --- |
| `verify(result, Environment)` | 这一次工具执行的结果对不对 | 结果 + 环境 | 抓「调用拿到了垃圾结果」 |
| `verify_completion(decision, Environment)` | 整件事是不是真的做完了 | 模型结论 + 环境 | 抓「模型宣称完成但其实没完成」 |

书里对应的口径（§1.2，书内 p.19）：「验证则要把模型的陈述与可核对的证据连接起来。例如，退款成功应由交易系统中的状态确认；工具返回 JSON 时，还要检查字段类型、取值和来源。模型输出与外部工具内容都可能受到错误信息或提示注入影响，可信的验证逻辑应在独立的执行边界内工作。」

写这段代码对照这句话能读出三个要点：
1. 验证的参照系是环境（外部可核对的真实状态），不是模型的自我陈述；
2. 工具返回也要验证（「工具返回 JSON 时，还要检查字段类型、取值和来源」）——这就是 `verify(result, Environment)` 存在的理由：**工具返回的东西也不一定可信**；
3. 验证逻辑「应在独立的执行边界内工作」——所以书中把它归给 Harness 的 `verify`，而不是让模型自己说「我觉得对」。

#### 6.5 不过则纠正：`if not verdict.passed: result = Harness.correct(call, result, verdict)`

验证没过，就调 `correct`。注意它一次传了**三样东西**，缺一不可：

- `call`：原调用（**本来想做什么**）
- `result`：原结果（**实际得到了什么**）
- `verdict`：验证结论（**差在哪**）

返回值被**覆盖赋给 `result`**，含义是：**写回上下文的不是原始结果，而是纠正之后的结果**。

书里对 Correct 功能的要求（五项功能表 Correct 行）：「按错误类型选择重试、接续、补偿、回退或人工接管，并限制恢复次数」，例子是「静默重试、接续生成、熔断后转人工」。读到 `correct(call, result, verdict)` 这个签名时要注意：**伪代码里它只出现一次、没有 `while` 重试、也没有恢复计数**——「限制恢复次数」这件事在代码层看不出来，书里归到 Harness 的设计要求，但**没有给具体次数上限**。

#### 6.6 写回：`history.append(result)`

**无条件写回**：验证通过的写原始 `result`，验证不过的写纠正后的 `result`（因为上一步已经把 `result` 覆盖了）。

这一行和前面几处 `append` 合起来，构成全书那句总结里的最后半句（§1.2，书内 p.20）：

> ……再把**纠正结果带回上下文**。

为什么要带回上下文？因为纠正的意义不只是「这一次的结果被修好了」，而是「模型下一轮要基于**修好的结果**继续推理」，而不是基于一份传真错了的原始结果接着往下想——否则一次纠正只是止了一次损，错误会顺着历史往下污染。

### 7. 循环之外：`return Harness.report_incomplete(history)`

这一行是**两个正常出口中的第二个**。

走出 `while` 只有一种原因：`within_budget()` 返回假。所以这一行的语义是：**预算是硬边界，花完就停，并且「停下来时任务没做完」被当作一种合法结局来处理**，而不是抛异常/静默退出。

它把整段 `history` 交给 Harness，生成「未完成报告」。对应书里两处口径：
- 「持续失败则应停止重复操作，说明当前进度和需要人工处理的事项。」（§1.2，书内 p.19）→ 报告要写进度和待人工处理事项；
- 构建 Harness 要考虑的工作里提到「熔断器 Circuit Breaker：连续失败达到阈值后停止重试」→ 预算/熔断之后不是无声结束，而是**有产物地结束**。

把整段的出口一次讲清（这是最容易混的地方）：

| 语句 | 性质 | 触发条件 |
| --- | --- | --- |
| `return decision.answer` | **出口①（正常完成）** | 模型不调工具 + `verify_completion` 通过 |
| `return Harness.report_incomplete(history)` | **出口②（未完成）** | 预算耗尽（`within_budget()` 为假） |
| `continue`（while 层） | 不是出口，是「带着反馈再问一次」 | 完成核验未通过 |
| `continue`（for 层） | 不是出口，是「跳过这一个调用」 | 约束拒绝 |

## 五项功能 ↔ 代码行

先摆书里的公式（§1.2，书内 p.19）：

```
Agent = Model + Harness
Harness = 上下文管理 + 工具接口 + 约束 + 验证 + 纠正
Agent ↔ Environment
```

再把它落到这段代码的每一行：

| 功能（书中的五项） | 代码行 | 落点说明 |
| --- | --- | --- |
| **Context 上下文管理** | `Harness.build_context(history)`（第 4 行） | 选择和组织当前决策所需的信息，保存任务进度与关键依据；所有 `history.append(...)` 都在为它供料 |
| **Tools 工具接口** | `Harness.dispatch(call)`（第 20 行） | 提供观测与行动接口，工具在环境中执行并返回观测 |
| **Constrain 约束** | `Harness.constrain(call)`（第 15 行）+ `Harness.within_budget()`（第 3 行） | 前者在**执行前**检查单次调用的操作/参数/授权范围；后者是**全局**预算与熔断闸门 |
| **Verify 验证** | `Harness.verify(result, Environment)`（第 21 行）+ `Harness.verify_completion(decision, Environment)`（第 8 行） | 前者验工具返回，后者验任务结束；两者都以 `Environment` 为参照 |
| **Correct 纠正** | `Harness.correct(call, result, verdict)`（第 23 行） | 按错误类型选恢复方式，纠正后覆盖 `result` 并写回上下文 |

五点之外还有一个在表里没单列的：`Model(...)` 与 `decision.answer` 属于模型侧；`report_incomplete` 可以看作 Constrain（预算）的出口产物，也可以看作向人交接的接口——**书里没有把它挂在某一项功能下**，别硬挂。

## 「约束在前、验证在两处、纠正回写」这条设计线

书里用一句话概括了整段代码（§1.2，书内 p.20）：

> 这段循环把**约束放在执行前**，把**验证放在工具返回和任务结束时**，再把**纠正结果带回上下文**。第二章将展开 API 消息循环，第四、五章介绍工具执行与自动验证。

这三句话分别对应三个位置，**位置本身就是设计**：

1. **约束在执行前**（`constrain` 在 `dispatch` 之前）
   因为工具调用有副作用。事后发现金额超限、文件越权，已经发生了。所以 Harness 的检查必须坐在副作用之前，被拒的调用连 `dispatch` 都进不去。书里的类比是「类似手机 App 申请相机或位置权限」——默认关闭，明确授权后开放。

2. **验证在两个位置**（`dispatch` 之后 + 模型声称结束时）
   这是「两道关」而不是「一道关」：
   - 一道管**工具返回**——「工具返回 JSON 时，还要检查字段类型、取值和来源」。工具返回是外部内容，可能错、可能被污染（书里明确说「模型输出与外部工具内容都可能受到错误信息或提示注入影响」）；
   - 一道管**任务结束**——「退款成功应由交易系统中的状态确认」。模型的「我完成了」只是**声称**，必须拿环境状态对一遍。
   两道关的参照系都写成了 `Environment`，而不是模型的自述。

3. **纠正结果写回上下文**（`result = Harness.correct(...)` → `history.append(result)`）
   纠正的产物不是「一次更好的返回值」这么简单，它是**模型下一轮的输入**。所以纠错必须落在上下文里，否则模型会顺着错误结果继续往下推。

再加一句节外的：**预算是最外层的闸门**，它保证前面这三件事不会无限循环下去。书里说「把这五项功能加入前面的循环，就得到下面的伪代码」——预算就是 Constrain 的全局尺度。

## 两版差别：§1.1.5 精简版 vs §1.2 完整版

先把精简版原文抄出来（§1.1.5，书内 p.15）：

```text
history = [user_request]
repeat:
    context = stable_prefix + history
    decision = Model(context)
    history.append(decision)
    if decision has no tool call:
        return decision.answer
    for call in decision.tool_calls:   # 相互独立的调用可并行执行
        validated_call = Harness.validate(call)
        observation = Harness.dispatch(validated_call)
        history.append(observation)
```

逐项对照：

| 维度 | §1.1.5 精简版 | §1.2 完整版 |
| --- | --- | --- |
| 初始观测 | 只有 `[user_request]` | `[user_request, Environment.observe()]`，**先读环境** |
| 循环边界 | `repeat:`（无界，直到返回） | `while Harness.within_budget():`，**预算有界** |
| 上下文 | 显式 `stable_prefix + history` | `Harness.build_context(history)`，**收进 Harness** |
| 约束 | `Harness.validate(call)`（校验，但不分支，不拒绝） | `Harness.constrain(call)` + `denied` 分支，**执行前可拒绝**，拒绝理由回写 |
| 验证 | 无 | 两处：`verify(result, Environment)`（工具返回后）、`verify_completion(decision, Environment)`（任务结束时） |
| 纠正 | 无 | `Harness.correct(call, result, verdict)`，纠正结果覆盖 `result` 并写回 |
| 结束条件 | **模型不再请求工具** → `return decision.answer` | **预算未耗尽 + 完成核验通过** 才 `return decision.answer`；预算耗尽走 `report_incomplete(history)` |
| 未完成路径 | 无 | `Harness.report_incomplete(history)`，**有产物地结束** |
| 多调用调度 | 那句注释「相互独立的调用可并行执行」 | 注释未重复，`for` 逐调用处理，**书里未展开调度** |
| 责任边界 | Model 决策 / Harness 校验调度 / 工具执行 | 同上，但 Harness 额外承担「约束、验证、纠正」三项 |

一句话总结差别：

> **§1.1.5 回答的是「循环长什么样」，§1.2 回答的是「这个循环在出错、超权、模型谎报完成时怎么活下去」。**

这也是书里那句话的含义：「从演示走向生产，工程重心会从接通上下文和工具，转向约束、验证与纠正。一个演示可以靠少数顺利完成任务说明能力；产品需要在输入变化、服务失败和长时间运行中持续交付。权限、状态、验证和恢复因此成为工程投入的重点。」（§1.2，书内 p.20）

## 工程对应：Claude Code 里同样的五项功能

书里紧接着拿 Claude Code 举了个例子（§1.2，书内 p.20）。它**不是这段伪代码的组成部分**，只是同一套五项功能在产品里的样子——放在这里作「工程对应」看：

| 书里的 Claude Code 机制 | 对应五项功能 |
| --- | --- |
| 文件读写、命令执行和搜索之外，还提供**权限规则** | Constrain：权限规则**按工具类型、操作范围与所选模式**决定是否确认（正对应 `constrain` 检查「操作、参数与授权范围」） |
| **上下文压缩** | Context：`build_context(history)` 在长任务里必须做选择与裁剪 |
| **文件检查点**（支持恢复其记录的文件修改） | Correct：书里 Correct 的五个动作里有「回退/补偿」 |
| 自动模式下**请独立的分类器审查工具调用** | Verify：书里说「可信的验证逻辑应在独立的执行边界内工作」 |
| Jev 等**专用判断模型**只需回答一个范围明确的问题 | Verify：把核验做成一个范围窄、可判定的子问题 |

书里对判据的要求也写得很具体：「Jev 等专用判断模型只需回答一个范围明确的问题；第四章会用工具审批说明怎样分工」。

## 书里没有展开的部分（读这段代码不要自己补）

按你的「详细」要求读这段伪代码，最容易做的一件事就是**把 `Harness.xxx` 想象成某个具体库调用**。这里把书里**明确没写**的列出来，免得写翻：

| 代码里的名字 | 书里展开到什么程度 | 书里**没有**展开的 |
| --- | --- | --- |
| `Environment.observe()` | 只说环境是「沙盒中随操作变化的文件与进程、外部数据库、网页、用户和物理世界」，`observe` 是名字 | 具体观察什么、观察粒度、返回结构、什么时候重观察 |
| `Harness.within_budget()` | 提到「在预算内自动重试」「熔断器 Circuit Breaker：连续失败达到阈值后停止重试」 | 预算口径（步数/token/时间/费用？）、阈值数字、熔断阈值 |
| `Harness.verify_completion(decision, Environment)` | 给的是**例子**：Linter、类型检查、测试、交易状态核对；以及「退款成功应由交易系统中的状态确认」 | 规则从哪来（政策表？测试套件？环境查询？）、由谁定义、如何组合 |
| `Harness.correct(call, result, verdict)` | 给的是**可选动作集**：重试、接续生成、补偿、回退、人工接管，并明确要「限制恢复次数」 | 具体选哪一个的判据、**恢复次数上限的数字**、伪代码里只有单次调用无重试循环 |
| `verdict` / `permission` / `decision` 的字段 | 只能从代码引用反推：`passed` / `feedback`；`denied` / `feedback`；`tool_calls` / `answer` | 完整的数据结构定义 |
| `for call in decision.tool_calls` 的调度 | §1.1.5 的注释说「相互独立的调用可并行执行」 | §1.2 版未展开并发/顺序/部分失败的处理 |
| `report_incomplete(history)` | 对应「说明当前进度和需要人工处理的事项」 | 报告格式、由谁消费（人还是上层编排器） |

**不要**把上面这些补成具体 API 名称或数字——书里没写。

## 相关知识点

- [Agent = Model + Harness：三方分工与 Formula](../ag-01-1-1-formula-tool-service/) —— §1.1.5 实验 1-2 的三方分工与那个公式，正是这段循环里 `Model(...)` / `Harness.xxx` / `Environment` 三者的来源。
- [客户端循环 vs 服务端托管](../ag-01-1-1-client-loop-vs-server-hosted/) —— 这段伪代码描述的循环，工程上有两种部署形态：跑在客户端一侧，还是托管在服务端。

## 参考

- 《深入理解 AI Agent：设计原理与工程实践》v3.0
  - §1.2「Harness 工程：模型之外的竞争力」，**书内 p.18–20（PDF p.26–28）**；本文逐行详解的代码在**书内 p.20（PDF p.28）**。
  - §1.1.5「ReAct 循环」，**书内 p.14–15（PDF p.22–23）**；精简版伪代码在书内 p.15。
  - 页码换算：**PDF 页 = 书内页 + 8**。参考 PDF 文件名：`AI-Agents-in-Depth-zh-CN.pdf`。
