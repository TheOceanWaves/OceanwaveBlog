---
title: "1.1.5 章节里：Formula 工具服务是什么？"
published: 2026-12-30T09:56:00
description: "Formula 是 Kimi 开放平台的官方工具服务通道：模型决定是否调用和调用什么，Harness 组织请求，Formula 负责执行工具并回传结果；这正对应书里 ReAct 循环三方分工中由 Formula 承担的执行方这一环节。"
tags: ["Formula", "Kimi", "工具调用", "web_search", "ReAct", "Fiber"]
category: "AI Agent 入门"
module: "agents"
chapter: "01"
section: "1.1"
---

## 一句话结论

**Formula 是 Kimi 开放平台提供的「官方工具服务通道」**：它把网络搜索、单位换算、日期、Excel 分析等能力包装成标准 function tool，由模型通过 `tool_calls` 发起调用，然后在一次独立的 HTTP 调用中真正执行工具，并把结果交回给客户端；客户端再把结果作为 `role: "tool"` 消息追加进上下文，然后重新请求模型。

放到书 §1.1.5 实验 1-2 的三方分工里，它正是「**Formula 工具服务执行网络搜索，返回结果**」那一格：模型负责决定，客户端 Harness 负责组织，Formula 负责执行与回传。

> ⚠️ 先说清证据边界：**书里没有给 Formula 下定义**，脚注 a 只写「服务接入见 Kimi 官方工具说明」。所以下面「Formula 是什么」这一层全部以 Kimi 开放平台官方文档为准（链接见文末），文中会把官方文档内容与第三方转述分开标注。

---

## Formula 到底是什么

按月之暗面 Kimi 开放平台《如何在 Kimi API 中使用官方工具》的说法，Formula API 是 Kimi 开放平台的**官方工具通道**，遵循 OpenAI 协议的**标准 function tool 流程**。

拆开来讲有三层意思：

1. **它是「通道」而不是「模型能力」。** 工具并没有藏在模型参数里，而是由平台侧一个可被显式调用的服务端点提供。模型只输出「我要调哪个函数、参数是什么」，真正的执行发生在 Formula 端点上。
2. **它兼容 OpenAI 的标准 function tool 协议。** 也就是说，工具声明、`tool_calls` 字段、`role: "tool"` 回执这套流程与大家熟悉的 OpenAI 工具调用形状一致；Formula 额外提供的是「工具声明获取端点」和「工具执行端点」这两个端点。
3. **它是多轮搜索能够发生的前提。** 官方文档明确写明：在 `kimi-k3.1-pro` 上使用联网搜索等官方工具时，**请使用 Formula API 官方工具通道**（OpenAI 协议，标准 function tool）。这一点很关键，因为它意味着「检索结果回填上下文、模型再决定要不要继续搜」这个循环，是靠 Formula 的显式协议实现的。

官方工具清单（名称已核对，URI 形如 `moonshot/<name>:latest`）：`convert`、`web-search`、`rethink`、`random-choice`、`mew`、`memory`、`excel`、`date`、`base64`、`fetch`。文档也提到 `web-search` 按次计费，除联网搜索 `web-search` 按次收费外，其余官方工具目前限时免费；当工具负载达到容量上限时，可能采取临时的限流措施。具体价格数字这里不写。

---

## 为什么还要多此一举：和旧 `builtin_function` 的区别

> 下面这段属于**第三方资料**（博客/开发者论坛转述），不是官方文档原文，书里也没写；只作理解背景，引用时请当转述看。

据第三方资料转述 Moonshot 开发者支持团队的说法：旧的 `builtin_function` 加 `$web_search` 机制被称作 **legacy**，新集成推荐走 Formula。差别在于「由谁决定再搜一轮」：

- **旧机制**：检索由一个**单独的判断模型**决定要不要再搜一轮；搜索不是被当成普通工具交给模型，决定权和执行权被拆到另一个模型上。
- **Formula**：搜索就是一个**普通工具**，工具声明放在模型上下文里，**由模型自己决定要不要调用、查询什么词、要不要连续搜几轮**。

第二种方式正是书 §1.1.5 实验 1-2 想演示的：题目要求 Kimi K3 在初次检索后继续核实尚未证实的事实，Kimi K3 的每一轮查询都是自己拟定的。`builtin_function` 那种「外部判断模型」更像在循环外面加了一个执行者，而 Formula 把决策权完整交回给模型，于是成了 ReAct 循环的天然载体。

---

## 四步调用链路：谁在完成什么动作

官方文档的流程固定为 4 步。整理成表：

![Formula 官方工具四步调用链路时序图](../../assets/images/formula-four-step-chain.svg)

*四步调用链路时序图：① 取工具声明、② 让模型决策、③ 交出去执行、④ 回填再问；只有第 ③ 步在 Formula 侧执行。*

| 步骤 | 谁在动 | HTTP 动作 | 产出 |
| --- | --- | --- | --- |
| 1 | 客户端 Harness | `GET /v1/formulas/{uri}/tools` | 工具声明（`uri` 形如 `moonshot/web-search:latest`） |
| 2 | 客户端 Harness → 模型 | `POST /v1/chat/completions`，带上工具声明 | 模型返回标准 function 类型的 `tool_calls` |
| 3 | 客户端 Harness → Formula | `POST /v1/formulas/{uri}/fibers`，按 `tool_calls` 原样执行（`name` 与 `arguments` 原样透传） | 一次 Fiber 的返回体：`status` + `output`（这一步产生 tool_call 计费） |
| 4 | 客户端 Harness → 模型 | `POST /v1/chat/completions`，把上一步结果作为 `role: "tool"` 消息（`tool_call_id` 与 `tool_calls[].id` 一一对齐）追加进 `messages` | 模型继续推理：要么给出最终答案，要么再发新的 `tool_calls` |

按编号再讲一遍，每步都要看清「谁在动」：

1. **取工具声明。** 客户端先向 `GET /v1/formulas/{uri}/tools` 请求一次，拿到这个工具（比如 `moonshot/web-search:latest`）的声明。这一步就是「把工具定义放进上下文」的来源——书里说上下文的前缀是「系统提示词 + 工具定义」，工具定义这一半正是这么来的。
2. **让模型决策。** 客户端带着工具声明去 `POST /v1/chat/completions`。模型不直接搜索，它只返回标准 function 类型的 `tool_calls`：函数名 + 参数。是否检索、查询什么关键词、要不要再搜一轮，都在这一步决定。
3. **交出去执行。** 客户端把 `tool_calls` 原样（`name` + `arguments` 不改动）交给 `POST /v1/formulas/{uri}/fibers`。这一步就是书里写的 `Harness.dispatch(validated_call)`：把已经校验过的调用请求发出去。工具真正在月之暗面那一侧运行。
4. **回填再问。** 客户端拿到执行结果，包装成一条 `role: "tool"` 消息，`tool_call_id` 必须与第 2 步某个 `tool_calls[].id` 对齐，追加进 `messages`，然后再次请求模型。于是「前一轮的搜索结果进入下一轮请求，模型可以据此修改查询」——书里那句话描述的就是第 4 步。

**看清楚这个循环的形状**：4 步里只有第 3 步是 Formula 在干活，其余三步都是客户端 Harness 在跑。所以 Formula 是「执行器」，**不是**循环的驱动者。循环的驱动者是客户端（这一步就是另一篇笔记讲的「客户端循环 vs 服务端托管循环」的分野）。

### 官方文档写明的几条注意事项

这些是官方文档直接提到、容易直接导致请求被拒的限制：

- 模型**可能返回超过一个 `tool_calls`**，客户端必须对**所有** `tool_calls` 都给出返回，否则整个请求会被判定为不合法而拒绝。
- `assistant` 消息带 `tool_calls` 时，**接下来必须是与 `tool_calls` 完全一致的几条 `role=tool` 消息**，且 `tool_call_id` 与 `tool_calls[].id` 一一对齐。
- 有多个 `tool_calls` 时，**顺序不敏感**（对得上 id 就行）。
- `tool_calls` 的 id 唯一性要求**只针对当轮**，不跨轮。
- 搜索引擎本体仍托管在月之暗面；**应用侧**负责鉴权、权限、成本控制，以及决定最终答案能做什么。

---

## Fiber 是什么

一次具体的工具执行，官方叫 **Fiber**。

按官方文档的描述，它是一次执行的「**进程快照**」：包含日志、Tracing、资源用量，便于调试与审计。返回体里有 `status`（`succeeded` 或各类错误），以及结果字段：

- 总体上是：搜索类工具可能返回 `encrypted_output`，一般情况下返回的是 `output`，**这个 `output` 就是下一轮的输入**（也就是第 4 步要写进 `role: "tool"` 消息的 `content`）。
- `web-search` 在创建时被设置为 **protected**，它的结果会出现在 `context.encrypted_output` 字段中，格式类似 `----MOONSHOT ENCRYPTED BEGIN----... ----MOONSHOT ENCRYPTED END----`，该内容**可以直接塞到 tool 调用里使用**。

理解 Fiber 的关键是：**它只对应单次执行**。它不携带「多轮对话的记忆」，跨轮的状态由客户端 Harness 持有的消息历史（`history`）承担。Fiber 解决的是「这一次调用发生了什么、花了多少资源、为什么失败」的可观测性问题，不是「Agent 记住上一轮搜过什么」的问题。

---

## 在书里它承担哪一段分工

书 §1.1.5 实验 1-2 ★「Kimi K3 的多轮搜索与查询调整」的设题背景是：核查东盟成员资格与印度尼西亚首都状态，并且要求模型**在初次检索之后继续查找尚未证实的事实**。（书中交代的模型背景：Kimi K3 是混合专家架构（MoE），约 2.8 万亿参数，支持原生视觉与百万 token 上下文；后训练包含面向通用任务、编程和 Agent 任务的强化学习，重点提升长程执行能力。）

书里原文：

> 跟踪这个过程，可以看到三方分工。模型决定查询内容、调用参数及下一步搜索；客户端 Harness 获取工具定义、调用模型、把请求交给 Formula，并将结果追加到上下文；Formula 工具服务执行网络搜索，返回结果。前一轮的搜索结果由此进入下一轮请求，模型可以据此修改查询。

![图 1-5 模型主导的工具调用：客户端循环与服务端托管循环](../../assets/images/fig-1-5-client-loop-vs-server-hosted.png)

*图 1-5　模型主导的工具调用：客户端循环与服务端托管循环（书 §1.1.5）。上半正是本节的三方分工：客户端 Harness 组织、Kimi K3 决策、Formula 服务执行搜索。*

对照成一张表：

| 书里说的角色 | 实际对应什么 | 具体做哪些事 |
| --- | --- | --- |
| 模型 | 通过 `/v1/chat/completions` 调用的 Kimi 模型 | 决定查询内容、调用参数、下一步是否继续搜索 |
| 客户端 Harness | 你的应用代码 | 取工具声明（第 1 步）、调用模型（第 2 步）、把 `tool_calls` 交给 Formula（第 3 步）、把结果作为 `role: "tool"` 消息追加进上下文（第 4 步） |
| Formula 工具服务 | `/v1/formulas/{uri}/…` 系列端点 | 执行网络搜索等工具，返回 `status` 与结果（`output`） |

再和 §1.1.5 的基础循环伪代码逐一对应一下，会发现整份设计就是同一件事：

```
history = [user_request]
repeat:
    context  = stable_prefix + history          # 前缀里的「工具定义」来自第 1 步
    decision = Model(context)                    # 第 2 步
    history.append(decision)
    若 decision 没有工具调用: 返回答案
    否则对每个 call:
        validated_call = Harness.validate(call)  # 校验 name / arguments（不对就拦下）
        observation    = Harness.dispatch(validated_call)   # 第 3 步：POST .../fibers
        history.append(observation)              # 第 4 步：role = "tool" 的消息
```

书里紧接着还写了一句更概括的话，把 Formula 的意义从「搜索」推广到一类工具：

> 训练可以把工具调用策略内化到模型参数中，搜索实现与结果回传由运行系统承担。这个分工同样适用于代码执行等工具：模型决定要运行什么，工具服务提供执行环境，Harness 组织调用与反馈。

也就是说，Formula 这个位置并非搜索专用。它代表的是 Agent 系统里的一个通用结构片段：**工具服务提供执行环境**。如果换成代码执行，同一位置的组件会换人，但三方分工保持不变。（脚注 b 提到，感谢读者 asdlem 在配套仓库的第 30 号议题中指出，工具调用决策与工具执行机制需要分别说明。上面这张三方对照表就是在做这个区分。）

---

## 最小调用链路示意（示意代码，非实跑）

下面这段只用来对应四步链路，**没有在本机运行过**，返回体字段名也仅作示意（官方文档未给出完整响应体 schema 的地方，请以文档示例为准）。

```python
import requests

BASE = "https://api.moonshot.cn/v1"      # 具体 base 以官方文档为准
HEADERS = {"Authorization": f"Bearer {API_KEY}", "Content-Type": "application/json"}
URI = "moonshot/web-search:latest"       # uri 形如 owner/name:tag，含斜杠，拼接方式以文档示例为准

# 第 1 步：客户端取工具声明
r1 = requests.get(f"{BASE}/formulas/{URI}/tools", headers=HEADERS)
tool_decl = r1.json()                    # 工具声明（字段名示意）

messages = [{"role": "user", "content": "核查东盟成员资格与印度尼西亚首都状态的现状"}]

# 第 2 步：带上工具声明，调模型
r2 = requests.post(
    f"{BASE}/chat/completions",
    headers=HEADERS,
    json={"model": MODEL, "messages": messages, "tools": tool_decl},
)
msg = r2.json()["choices"][0]["message"]
messages.append(msg)                     # assistant 消息带 tool_calls

for call in msg.get("tool_calls", []):
    fn = call["function"]

    # 第 3 步：按 tool_calls 原样执行（name + arguments 原样透传）
    r3 = requests.post(
        f"{BASE}/formulas/{URI}/fibers",
        headers=HEADERS,
        json={"name": fn["name"], "arguments": fn["arguments"]},   # 请求体形状示意
    )
    fiber = r3.json()
    # fiber["status"] 形如 "succeeded" 或各类错误；结果在 output（搜索类可能是 encrypted_output）

    # 第 4 步：把结果作为 role=tool 消息追加，tool_call_id 与 tool_calls[].id 一一对齐
    messages.append({
        "role": "tool",
        "tool_call_id": call["id"],
        "content": fiber["output"],
    })

# 再次请求模型；模型拿到观测后决定继续搜或给出答案
r4 = requests.post(f"{BASE}/chat/completions", headers=HEADERS,
                   json={"model": MODEL, "messages": messages, "tools": tool_decl})
```

注意第 3 步那个 `for` 循环：**每个 `tool_call` 都要派发一次并回一条 `role="tool"`**。只返回其中几条，请求就会被官方判定为不合法。

---

## 容易误解的三点

### 误解一：以为 Formula 就是 Kimi、就是搜索引擎，或者以为它「自带智能」

Formula 既不是模型，也不是搜索引擎产品本身，而是**一条把工具能力按 OpenAI 标准 function tool 协议暴露出来的服务通道**。搜索引擎本体仍然托管在月之暗面，Formula 做的是「让模型能以一种标准方式请求执行、并把结果结构化地交回来」。它**不替你决定**要不要搜：决定权在模型（第 2 步），是否遵守由应用侧决定（第 4 步之后做什么，官方文档说得很清楚：应用侧负责鉴权、权限、成本控制与最终答案的可用范围）。误以为「有了 Formula 模型就会自动搜」是没抓住重点。

### 误解二：以为有了 Formula 四步就变成「一次请求搞定」，循环跑在服务端

Formula 四步里**三步在你客户端**：取声明、调模型、追加回执再调模型。检索一轮结束，上下文并没有替你记着，需要你把 `role: "tool"` 消息追加进 `messages` 再发一次。所以「多轮搜索」的循环本体在**客户端 Harness**（这也是为什么书里要把「获取工具定义、调用模型、把请求交给 Formula、把结果追加到上下文」这一串动作全都算作 Harness 的职责）。这一点和「服务端托管循环」（把整个循环交给服务端）是两种不同的架构选择，见下文互链。

### 误解三：以为模型只会「调一次一个」，回执可以只回一部分

官方文档明确列出：模型可能返回**超过一个** `tool_calls`，客户端必须对**所有** `tool_calls` 都给出返回，否则请求会被判定为不合法而拒绝；带 `tool_calls` 的 `assistant` 之后必须紧接与 `tool_calls` 完全一致的若干条 `role=tool` 消息，`tool_call_id` 一一对齐；此时消息**顺序不敏感**；id 的唯一性要求**只针对当轮**。因此「校验调用、逐条派发、逐条回执」不是风格问题，是协议约束，也是书里 `Harness.validate` 与 `Harness.dispatch` 要写成「对每个 call 逐个循环」的原因。

---

## 相关知识点

- [客户端循环与服务端托管循环](../ag-01-1-1-client-loop-vs-server-hosted/) —— 图 1-5 的两种循环架构。Formula 属于「工具执行在服务端、循环在客户端」这一路的典型：工具执行在网络那侧，循环驱动在 Harness 里。
- §1.1.5 ReAct 循环的伪代码与「前缀 + 历史」的上下文模型 —— 本文第 2、4 步就是伪代码里 `Model(context)` 与 `history.append(observation)` 的落地形态。

---

## 参考

- 书：《深入理解 AI Agent：设计原理与工程实践》v3.0，§1.1.5「ReAct 循环」，实验 1-2 ★「Kimi K3 的多轮搜索与查询调整」，**书内 p.16–17**（本书 PDF 页 = 书内页 + 8，即 **PDF p.24–25**）；脚注 a「服务接入见 Kimi 官方工具说明」；脚注 b 读者 asdlem 于配套仓库第 30 号议题的说明。
- 官方文档（本文「Formula 是什么」「四步链路」「Fiber」「注意事项」唯一事实来源）：Kimi 开放平台《如何在 Kimi API 中使用官方工具》—— https://platform.moonshot.cn/docs/guide/use-official-tools （同名英文页见 platform.kimi.com / platform.moonshot.ai），2026-12 检索。
- 第三方资料（非官方文档原文，仅作背景转述）：关于旧 `builtin_function` / `$web_search`（legacy）与 Formula 差异的说法，来自 Moonshot 开发者支持团队的说话被博客/论坛转述，不在官方文档正文中，具体措辞以官方说法为准。
