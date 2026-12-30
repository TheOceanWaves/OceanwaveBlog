/**
 * AI Agents 学习模块的目录 —— 骨架取自参考书《深入理解 AI Agent：设计原理与工程实践》
 * （李博杰，v3.0，2026-12-08）。参考 PDF：
 * C:\Users\10188\Desktop\AI-Agents-in-Depth-zh-CN.pdf（目录在 PDF 第 2–8 页）。
 *
 * 目录规则：
 * - 章节 id 是书里的章号（01~10），title 去掉了「第 N 章」前缀（编号已由 id 承载）。
 * - 小节 id 是书里的 x.y（如 "2.3"），学习笔记条目就挂在这一层：
 *   frontmatter 的 module = "agents"、chapter = 章号、section = x.y。
 * - 第三级 x.y.z 只作为路线图展示（subsections），不参与条目归属、不产生 URL。
 * - 页码换算：PDF 页 = 书内页 + 8（书内第 1 页「前言」在 PDF 第 9 页）。
 * - 数量基线：10 章 / 72 节 / 192 条第三级（46 节有第三级，26 节是叶子节）。
 * - 前言、后记、附录与各章「思考题」不在本目录内。
 *
 * 小节 id 只增不改号：条目若指向目录里不存在的 chapter|section，
 * 会被 getLearnOutline 收进「99 待归类」章节而不是静默消失。
 * 要细化某一节，就在该章下新增小节，并把旧条目的 frontmatter 迁到新 id。
 */

import type { LearnModule } from "@/types/learn";

export const agentsModule: LearnModule = {
	id: "agents",
	title: "AI Agents 学习笔记",
	subtitle: "《深入理解 AI Agent》读书问答",
	intro:
		"以李博杰《深入理解 AI Agent：设计原理与工程实践》（v3.0，2026-12-08）的目录为骨架：10 章 72 节，每节下方保留书里的第三级小节标题作为路线图。每条记录都是一次提问与解答，挂在对应的小节上；尚未收录的小节标注「待记录」。",
	path: "/learn/agents/",
	chapters: [
		{
			id: "01",
			title: "AI Agent 入门",
			sections: [
				{
					id: "1.1",
					title: "现代 Agent = LLM + 上下文 + 工具",
					subsections: [
						{ id: "1.1.1", title: "观测空间与动作空间：模型与世界的接口" },
						{ id: "1.1.2", title: "工具：Agent 的感官和手脚" },
						{ id: "1.1.3", title: "LLM：Agent 的大脑" },
						{ id: "1.1.4", title: "上下文：Agent 的当前决策视野" },
						{ id: "1.1.5", title: "ReAct 循环" },
					],
				},
				{
					id: "1.2",
					title: "Harness 工程：模型之外的竞争力",
					subsections: [
						{
							id: "1.2.1",
							title: "从提示工程到 Graph 工程：工程关注范围的扩展",
						},
						{ id: "1.2.2", title: "构建有效 Agent 的核心原则" },
						{ id: "1.2.3", title: "如何选择模型" },
						{ id: "1.2.4", title: "编排模式：工作流与自主" },
						{ id: "1.2.5", title: "护栏与安全性" },
						{ id: "1.2.6", title: "Harness 五项功能与全书的对应" },
					],
				},
				{ id: "1.3", title: "贯穿全书的设计模式" },
				{ id: "1.4", title: "本章小结" },
			],
		},
		{
			id: "02",
			title: "上下文工程",
			sections: [
				{ id: "2.1", title: "上下文：让模型能力用于具体任务" },
				{
					id: "2.2",
					title: "Agent 如何调用大模型：理解 API 的上下文结构",
					subsections: [
						{ id: "2.2.1", title: "示例中的四种消息角色" },
						{ id: "2.2.2", title: "单轮对话：最简单的 API 调用" },
						{ id: "2.2.3", title: "带工具调用的多轮交互：Agent 的核心循环" },
						{ id: "2.2.4", title: "用代码实现 Agent 的核心循环" },
						{ id: "2.2.5", title: "从 API 视角看上下文的构成" },
					],
				},
				{
					id: "2.3",
					title: "KV Cache 友好的上下文设计",
					subsections: [
						{ id: "2.3.1", title: "从 API 消息到模型 Token：Chat Template" },
						{ id: "2.3.2", title: "KV Cache 的原理与约束" },
						{ id: "2.3.3", title: "KV Cache 与 Prompt Cache：两个层级的缓存" },
						{ id: "2.3.4", title: "缓存作为架构约束" },
						{ id: "2.3.5", title: "研究延伸：可编辑、可组合的 KV Cache" },
						{ id: "2.3.6", title: "从缓存机制到上下文内容的设计" },
					],
				},
				{
					id: "2.4",
					title: "提示工程：优化系统提示词",
					subsections: [
						{ id: "2.4.1", title: "语气与风格：怎样面向用户表达" },
						{ id: "2.4.2", title: "结构化提示：组织层次与内容边界" },
						{ id: "2.4.3", title: "用流程组织规则" },
						{ id: "2.4.4", title: "业务规则细化：把产品约定写清楚" },
						{ id: "2.4.5", title: "Few-shot 示例：用例子说明期望行为" },
						{ id: "2.4.6", title: "工具定义的设计" },
						{ id: "2.4.7", title: "提示注入：上下文安全的核心威胁" },
					],
				},
				{
					id: "2.5",
					title: "动态提示词与 Agent Skills",
					subsections: [
						{ id: "2.5.1", title: "Skills：领域能力的可组合单元" },
						{ id: "2.5.2", title: "如何编写一份可用的 Skill" },
						{ id: "2.5.3", title: "Skills 在上下文中的位置" },
						{ id: "2.5.4", title: "Skills 与工具的关系" },
					],
				},
				{
					id: "2.6",
					title: "Agent 状态栏：通过元信息增强 Agent 轨迹管理",
					subsections: [
						{ id: "2.6.1", title: "从原始记录到显式状态" },
						{ id: "2.6.2", title: "Agent 状态栏的构成" },
						{ id: "2.6.3", title: "Agent 状态栏在上下文中的具体位置" },
						{ id: "2.6.4", title: "状态更新的两种实现与缓存代价" },
					],
				},
				{
					id: "2.7",
					title: "上下文压缩策略",
					subsections: [
						{ id: "2.7.1", title: "压缩的三个目的" },
						{ id: "2.7.2", title: "把重复计算的结果整理为可用知识" },
						{ id: "2.7.3", title: "压缩与 KV Cache 的取舍" },
						{ id: "2.7.4", title: "生产级的分层压缩机制" },
						{ id: "2.7.5", title: "压缩策略的设计原则" },
						{ id: "2.7.6", title: "子 Agent 上下文隔离" },
					],
				},
				{ id: "2.8", title: "本章小结" },
			],
		},
		{
			id: "03",
			title: "用户记忆和知识库",
			sections: [
				{
					id: "3.1",
					title: "用户记忆系统",
					subsections: [
						{ id: "3.1.1", title: "记忆能力的评估：三层次框架" },
						{ id: "3.1.2", title: "记忆的层次结构" },
						{ id: "3.1.3", title: "用户记忆的四种存储格式" },
						{ id: "3.1.4", title: "进阶知识表示形态：可执行代码" },
						{ id: "3.1.5", title: "用户记忆的认知科学基础" },
						{ id: "3.1.6", title: "记忆框架案例" },
						{ id: "3.1.7", title: "记忆压缩与整理机制" },
						{ id: "3.1.8", title: "隐私保护：日志脱敏" },
					],
				},
				{
					id: "3.2",
					title: "RAG 基础：构建 Agent 的知识获取管道",
					subsections: [
						{ id: "3.2.1", title: "文档分块（Chunking）" },
						{ id: "3.2.2", title: "稠密嵌入：用向量表示文本" },
						{ id: "3.2.3", title: "稀疏表示：从关键词到相关性评分" },
						{ id: "3.2.4", title: "混合检索：合并两路结果再重排" },
					],
				},
				{
					id: "3.3",
					title: "知识的组织与检索",
					subsections: [
						{ id: "3.3.1", title: "结构化索引：建立层次与关联" },
						{ id: "3.3.2", title: "文件系统范式：用目录结构组织知识" },
						{ id: "3.3.3", title: "知识应该如何更新" },
						{ id: "3.3.4", title: "智能体化 RAG：由 Agent 控制检索过程" },
						{ id: "3.3.5", title: "上下文感知检索：为片段补充背景" },
						{ id: "3.3.6", title: "从数据集中提取知识：由案例到结构化表示" },
						{ id: "3.3.7", title: "前沿探索：多模态与参数化记忆" },
					],
				},
				{ id: "3.4", title: "本章小结" },
			],
		},
		{
			id: "04",
			title: "工具",
			sections: [
				{ id: "4.1", title: "工具的分类" },
				{
					id: "4.2",
					title: "工具设计的通用原则",
					subsections: [
						{
							id: "4.2.1",
							title: "能力的表达形式：专用工具、通用执行器与 Skill",
						},
						{ id: "4.2.2", title: "工具描述：说明用途、参数与反馈" },
						{ id: "4.2.3", title: "参数传递的保真性" },
					],
				},
				{ id: "4.3", title: "工具生态：MCP 与 Skill Hub" },
				{
					id: "4.4",
					title: "工具太多怎么办：层次化组织与主动工具发现",
					subsections: [
						{ id: "4.4.1", title: "层次化组织与按需加载" },
						{ id: "4.4.2", title: "模型原生的主动工具发现" },
						{ id: "4.4.3", title: "Skills：把工具发现变成“按需查阅”" },
					],
				},
				{
					id: "4.5",
					title: "感知工具",
					subsections: [{ id: "4.5.1", title: "多模态感知" }],
				},
				{ id: "4.6", title: "执行工具" },
				{ id: "4.7", title: "协作工具" },
				{ id: "4.8", title: "本章小结" },
			],
		},
		{
			id: "05",
			title: "Coding Agent 与通用 Agent",
			sections: [
				{
					id: "5.1",
					title: "Coding Agent",
					subsections: [
						{ id: "5.1.1", title: "Coding 是 Agent 的基础能力" },
						{
							id: "5.1.2",
							title: "案例：从 Manus 到 OpenClaw ——通用 Agent 的 Coding 内核",
						},
						{ id: "5.1.3", title: "Coding Agent 的整体流程" },
						{ id: "5.1.4", title: "Harness 工程在 Coding Agent 中的实践" },
						{ id: "5.1.5", title: "故障与错误恢复" },
						{ id: "5.1.6", title: "Coding Agent 的实现技巧" },
						{ id: "5.1.7", title: "Coding Agent 中的搜索工具" },
						{ id: "5.1.8", title: "Coding Agent 中的文件编辑工具" },
						{ id: "5.1.9", title: "Coding Agent 的安全" },
					],
				},
				{
					id: "5.2",
					title: "代码：通用 Agent 的元能力",
					subsections: [
						{ id: "5.2.1", title: "代码作为思考工具" },
						{ id: "5.2.2", title: "代码作为业务规则的约束" },
						{ id: "5.2.3", title: "代码驱动的多媒体生成" },
						{ id: "5.2.4", title: "代码作为系统适配器" },
						{ id: "5.2.5", title: "代码作为生成式 UI" },
						{ id: "5.2.6", title: "代码创造代码：Agent 自举" },
						{ id: "5.2.7", title: "在用户电脑上运行生成的代码" },
					],
				},
				{ id: "5.3", title: "本章小结" },
			],
		},
		{
			id: "06",
			title: "交互：观测与动作空间的扩展",
			sections: [
				{ id: "6.1", title: "模态与触发时机的扩展" },
				{
					id: "6.2",
					title: "异步与事件驱动：当世界主动找上门",
					subsections: [
						{ id: "6.2.1", title: "为什么需要异步" },
						{ id: "6.2.2", title: "OpenClaw 的事件驱动机制实现" },
						{ id: "6.2.3", title: "事件触发工具" },
						{ id: "6.2.4", title: "用户沟通工具" },
						{ id: "6.2.5", title: "虚拟身份与隔离执行环境" },
						{ id: "6.2.6", title: "接入层：多种来源，一种事件" },
						{ id: "6.2.7", title: "事件处理机制" },
						{ id: "6.2.8", title: "从邮件事件建立基本循环" },
						{ id: "6.2.9", title: "不支持原生异步时的兼容方案" },
						{ id: "6.2.10", title: "模型原生异步：GPT-6 Astra" },
						{ id: "6.2.11", title: "可靠处理异步任务" },
					],
				},
				{
					id: "6.3",
					title: "语音：最自然的人机接口",
					subsections: [
						{ id: "6.3.1", title: "交互时序：从级联到全双工" },
						{ id: "6.3.2", title: "范式一·级联流水线（Cascading）" },
						{ id: "6.3.3", title: "范式二·端到端全模态模型（Omni）" },
						{ id: "6.3.4", title: "范式三·全双工交互模型" },
						{ id: "6.3.5", title: "认知时序：实时交互与深度思考" },
						{ id: "6.3.6", title: "更像人的语音合成" },
					],
				},
				{
					id: "6.4",
					title: "Computer Use：GUI 自动化 Agent",
					subsections: [
						{ id: "6.4.1", title: "动作空间设计" },
						{ id: "6.4.2", title: "视觉定位（Grounding）" },
						{ id: "6.4.3", title: "能看动画、能听声音的 Computer Use Agent" },
						{ id: "6.4.4", title: "Computer Use 的世界模型" },
						{ id: "6.4.5", title: "移动端：技术接口与生态协作" },
					],
				},
				{
					id: "6.5",
					title: "机器人操作：以 XLeRobot 整理桌面为例",
					subsections: [
						{ id: "6.5.1", title: "硬件与算法的分工" },
						{ id: "6.5.2", title: "机器人控制的基本结构" },
						{ id: "6.5.3", title: "长程规划与任务分解" },
						{ id: "6.5.4", title: "VLA 控制" },
						{ id: "6.5.5", title: "VLA 的数据与部署条件" },
						{ id: "6.5.6", title: "世界模型" },
						{ id: "6.5.7", title: "从仿真环境到真实机器人" },
					],
				},
				{ id: "6.6", title: "本章小结" },
			],
		},
		{
			id: "07",
			title: "Agent 的评估",
			sections: [
				{
					id: "7.1",
					title: "从一条任务理解评估：τ²-bench 的 telecom 领域",
					subsections: [
						{ id: "7.1.1", title: "任务定义的四个组成部分" },
						{ id: "7.1.2", title: "沿着运行轨迹检查结果" },
					],
				},
				{
					id: "7.2",
					title: "评估指标：成功的定义",
					subsections: [
						{ id: "7.2.1", title: "技术奇观：用 Pass@k 衡量多次尝试的能力" },
						{ id: "7.2.2", title: "业务可靠性：关注 Pass^k" },
					],
				},
				{
					id: "7.3",
					title: "评估环境",
					subsections: [
						{ id: "7.3.1", title: "五个组成要素" },
						{ id: "7.3.2", title: "人机交互型与工具调用型评估环境" },
					],
				},
				{
					id: "7.4",
					title: "评估数据集的设计",
					subsections: [
						{ id: "7.4.1", title: "基准设计的横向对照" },
						{ id: "7.4.2", title: "验证器" },
						{ id: "7.4.3", title: "任务的难度划分" },
						{ id: "7.4.4", title: "数据泄漏防范" },
						{ id: "7.4.5", title: "质量控制与长期维护" },
						{ id: "7.4.6", title: "评估集的三个来源" },
					],
				},
				{
					id: "7.5",
					title: "自动化评估方法",
					subsections: [
						{ id: "7.5.1", title: "LLM-as-a-Judge：把质量要求转成逐项评分" },
						{ id: "7.5.2", title: "失败归因：从整条轨迹定位首个错误" },
						{ id: "7.5.3", title: "端到端回归任务与轨迹前缀回归任务" },
						{ id: "7.5.4", title: "配对比较与模型排名" },
					],
				},
				{
					id: "7.6",
					title: "评估驱动的模型选型",
					subsections: [
						{ id: "7.6.1", title: "选型的关键维度" },
						{ id: "7.6.2", title: "模型的行为策略" },
						{ id: "7.6.3", title: "Agent 系统的成本分析" },
						{ id: "7.6.4", title: "评估驱动的持续迭代" },
					],
				},
				{ id: "7.7", title: "评估结果的统计显著性" },
				{ id: "7.8", title: "Agent 的可观测性" },
				{
					id: "7.9",
					title: "从 Benchmark 报告到系统改进",
					subsections: [
						{ id: "7.9.1", title: "读懂报告：寻找集中的失败模式" },
						{ id: "7.9.2", title: "从数据到假设：逐步缩小问题范围" },
						{ id: "7.9.3", title: "从结果到决策：联合比较质量与成本" },
						{ id: "7.9.4", title: "持续迭代：把局部改进带入完整回归" },
					],
				},
				{
					id: "7.10",
					title: "从外部评估到内部评估：生产级 Agent 的评估基础设施",
					subsections: [
						{ id: "7.10.1", title: "消融基础设施：比较特性的贡献" },
						{ id: "7.10.2", title: "A/B 测试：区分改动机制与业务目标" },
						{ id: "7.10.3", title: "双层特性开关系统" },
						{ id: "7.10.4", title: "提示词敏感性评估" },
						{ id: "7.10.5", title: "将数据保护纳入分析接口" },
					],
				},
				{
					id: "7.11",
					title: "仿真环境：从评估到后训练的桥梁",
					subsections: [{ id: "7.11.1", title: "保真度权衡与域随机化" }],
				},
				{ id: "7.12", title: "本章小结" },
			],
		},
		{
			id: "08",
			title: "模型后训练",
			sections: [
				{
					id: "8.1",
					title: "从预训练到 RL：四阶段全景",
					subsections: [
						{ id: "8.1.1", title: "预训练：从下一个 token 学习文本规律" },
						{ id: "8.1.2", title: "Mid-training：在目标分布上继续学习" },
						{ id: "8.1.3", title: "SFT：从示范学习回答与行动" },
						{ id: "8.1.4", title: "根据模型起点安排 SFT 与 RL" },
						{ id: "8.1.5", title: "SFT 与 RL：两种训练信号怎样影响行为" },
					],
				},
				{
					id: "8.2",
					title: "从经典 RL Agent 到现代 Agent [可选阅读]",
					subsections: [
						{ id: "8.2.1", title: "Agent 与环境的交互" },
						{
							id: "8.2.2",
							title: "两种动作表示：经典 RL 设置与 LLM 的变长策略",
						},
					],
				},
				{ id: "8.3", title: "模型预训练基础 [可选阅读]" },
				{
					id: "8.4",
					title: "Mid-training：补知识与基础能力",
					subsections: [{ id: "8.4.1", title: "Mid-training 数据如何构造" }],
				},
				{ id: "8.5", title: "SFT（监督微调）" },
				{ id: "8.6", title: "SFT 数据合成：从示范到可训练轨迹" },
				{ id: "8.7", title: "何时选择 Mid-training、SFT 与 RL" },
				{ id: "8.8", title: "单轮强化学习：记忆与泛化的对照" },
				{
					id: "8.9",
					title: "RL 算法：从 16 次 rollout 到一次参数更新",
					subsections: [
						{ id: "8.9.1", title: "为什么 LLM RL 通常优先 On-Policy" },
					],
				},
				{
					id: "8.10",
					title: "RL 环境：从评估到仿真",
					subsections: [
						{ id: "8.10.1", title: "环境：模型练习的场地" },
						{ id: "8.10.2", title: "用模型模拟工具与环境" },
						{ id: "8.10.3", title: "环境、任务分布与评估隔离" },
					],
				},
				{
					id: "8.11",
					title: "从单轮到多轮：任务场景与信用分配",
					subsections: [
						{ id: "8.11.1", title: "多轮任务的核心挑战" },
						{ id: "8.11.2", title: "工具调用：在交互中学习使用外部能力" },
					],
				},
				{
					id: "8.12",
					title: "奖励设计：如何把任务目标变成学习信号",
					subsections: [
						{ id: "8.12.1", title: "奖励来自哪里：规则、人类偏好与模型评判" },
						{ id: "8.12.2", title: "奖励在什么时候给：结果与过程" },
						{
							id: "8.12.3",
							title: "奖励需要表达多少信息：标量、向量与生成式诊断",
						},
						{ id: "8.12.4", title: "路径约束与 RLVP" },
					],
				},
				{
					id: "8.13",
					title: "蒸馏：提升样本效率",
					subsections: [
						{ id: "8.13.1", title: "在轨蒸馏：让一次 rollout 产生密集监督" },
						{ id: "8.13.2", title: "在轨自蒸馏：用额外上下文构造教师" },
					],
				},
				{
					id: "8.14",
					title: "从问题案例到后训练",
					subsections: [
						{ id: "8.14.1", title: "案例 1：Coding Agent 过早结束" },
						{ id: "8.14.2", title: "案例 2：中文引号" },
						{ id: "8.14.3", title: "案例 3：编辑文件经常失败" },
					],
				},
				{ id: "8.15", title: "后训练实践要点" },
				{ id: "8.16", title: "本章小结" },
			],
		},
		{
			id: "09",
			title: "Agent 的持续进化",
			sections: [
				{ id: "9.1", title: "从运行轨迹中获得学习信号" },
				{
					id: "9.2",
					title: "Agent 持续进化的四种方法",
					subsections: [
						{ id: "9.2.1", title: "将经验沉淀为知识" },
						{ id: "9.2.2", title: "将经验写成指令" },
						{ id: "9.2.3", title: "将经验写成程序" },
						{ id: "9.2.4", title: "将经验写入参数" },
						{ id: "9.2.5", title: "从更新产物到优化更新方法" },
					],
				},
				{
					id: "9.3",
					title: "构建可长期运行的持续进化闭环",
					subsections: [
						{ id: "9.3.1", title: "开放式任务中的证据与评价" },
						{ id: "9.3.2", title: "持续进化的安全边界" },
						{ id: "9.3.3", title: "睡眠学习：整合、遗忘与能力保鲜" },
					],
				},
				{ id: "9.4", title: "本章小结" },
			],
		},
		{
			id: "10",
			title: "多 Agent 协作",
			sections: [
				{
					id: "10.1",
					title: "上下文经济学",
					subsections: [{ id: "10.1.1", title: "多 Agent 何时优于单 Agent" }],
				},
				{
					id: "10.2",
					title: "从任务依赖到角色与组织",
					subsections: [
						{ id: "10.2.1", title: "先找出哪些工作必须一起做" },
						{ id: "10.2.2", title: "角色、决策权与层级" },
						{ id: "10.2.3", title: "招募形态与上下文成本" },
					],
				},
				{
					id: "10.3",
					title: "交接时传什么，以哪份记录为准",
					subsections: [
						{ id: "10.3.1", title: "共享上下文的多角色协作" },
						{ id: "10.3.2", title: "独立上下文的多 Agent 协作" },
						{ id: "10.3.3", title: "Agent 眼中的文件系统" },
						{ id: "10.3.4", title: "Agent 间的通信与控制" },
					],
				},
				{
					id: "10.4",
					title: "多 Agent 协作模式",
					subsections: [
						{ id: "10.4.1", title: "对等协作模式：围绕同一产物反复修订" },
						{ id: "10.4.2", title: "管理者模式：集中分派与跨任务决策" },
						{ id: "10.4.3", title: "去中心化模式" },
					],
				},
				{
					id: "10.5",
					title: "验收、取消与恢复",
					subsections: [
						{ id: "10.5.1", title: "Loop 工程" },
						{ id: "10.5.2", title: "并行分支怎样收尾" },
						{ id: "10.5.3", title: "给验证与修订留预算" },
						{ id: "10.5.4", title: "多 Agent 协作的失败模式" },
					],
				},
				{
					id: "10.6",
					title: "从共同任务到各自目标",
					subsections: [
						{ id: "10.6.1", title: "跨组织协作：A2A 协议" },
						{ id: "10.6.2", title: "Agent 社会" },
					],
				},
				{ id: "10.7", title: "本章小结" },
			],
		},
	],
};
