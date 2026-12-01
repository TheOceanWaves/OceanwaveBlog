/**
 * Python 学习路径目录 —— 本文件的章节/小节划分是站点目录的唯一真源。
 *
 * 约定：
 * - 章节 id 用两位数字（"01" ~ "11"），与条目标题里的 chapter 字段一致。
 * - 小节 id 用 "章号.序号"（如 "2.2"），与条目标题里的 section 字段一致。
 * - 某个小节暂时还没有收录问答时，目录页依然会显示它并标注「待记录」，
 *   因此这里写的就是一份完整的学习路线图，而不只是已收录内容的索引。
 *
 * 想调整目录结构，只改这个文件即可：Learn 页与条目的归组会自动跟随。
 */

export type CurriculumSection = {
	id: string;
	title: string;
};

export type CurriculumChapter = {
	id: string;
	title: string;
	sections: CurriculumSection[];
};

export const curriculum: CurriculumChapter[] = [
	{
		id: "01",
		title: "认识 Python 与环境搭建",
		sections: [
			{ id: "1.1", title: "Python 是什么" },
			{ id: "1.2", title: "安装与运行" },
			{ id: "1.3", title: "第一个程序与交互式解释器" },
		],
	},
	{
		id: "02",
		title: "基础语法",
		sections: [
			{ id: "2.1", title: "变量与赋值" },
			{ id: "2.2", title: "数据类型与类型转换" },
			{ id: "2.3", title: "运算符与表达式" },
			{ id: "2.4", title: "代码块与缩进" },
		],
	},
	{
		id: "03",
		title: "流程控制",
		sections: [
			{ id: "3.1", title: "if 条件判断" },
			{ id: "3.2", title: "for 循环" },
			{ id: "3.3", title: "while 循环" },
			{ id: "3.4", title: "range 与循环控制" },
		],
	},
	{
		id: "04",
		title: "常用内置函数与字符串",
		sections: [
			{ id: "4.1", title: "print 与格式化" },
			{ id: "4.2", title: "字符串方法" },
			{ id: "4.3", title: "排序 sorted 与 key" },
		],
	},
	{
		id: "05",
		title: "数据结构",
		sections: [
			{ id: "5.1", title: "列表 list" },
			{ id: "5.2", title: "元组 tuple" },
			{ id: "5.3", title: "字典 dict" },
			{ id: "5.4", title: "集合 set" },
			{ id: "5.5", title: "推导式" },
		],
	},
	{
		id: "06",
		title: "函数与模块",
		sections: [
			{ id: "6.1", title: "定义与调用" },
			{ id: "6.2", title: "参数与默认值" },
			{ id: "6.3", title: "返回值与多返回值" },
			{ id: "6.4", title: "作用域" },
			{ id: "6.5", title: "模块与包" },
		],
	},
	{
		id: "07",
		title: "面向对象",
		sections: [
			{ id: "7.1", title: "类与对象" },
			{ id: "7.2", title: "继承与多态" },
			{ id: "7.3", title: "特殊方法与魔术属性" },
		],
	},
	{
		id: "08",
		title: "文件操作与异常处理",
		sections: [
			{ id: "8.1", title: "异常处理 try/except/else/finally" },
			{ id: "8.2", title: "自定义异常与异常链" },
			{ id: "8.3", title: "文件读写" },
		],
	},
	{
		id: "09",
		title: "常用标准库",
		sections: [
			{ id: "9.1", title: "os 与 pathlib" },
			{ id: "9.2", title: "datetime" },
			{ id: "9.3", title: "json 与 csv" },
			{ id: "9.4", title: "collections 与 itertools" },
		],
	},
	{
		id: "10",
		title: "第三方库与环境管理",
		sections: [
			{ id: "10.1", title: "pip 与虚拟环境" },
			{ id: "10.2", title: "numpy 与 pandas" },
			{ id: "10.3", title: "requests" },
		],
	},
	{
		id: "11",
		title: "综合实战",
		sections: [
			{ id: "11.1", title: "数据处理实战" },
			{ id: "11.2", title: "小工具项目" },
		],
	},
];
