# mini-dataworks

一个模仿 DataWorks 的轻量级数据开发平台，也是一份用来练习前后端开发、数据平台架构和 AI 辅助工程开发的长期学习项目。

## 项目愿景

从一个很小的 MVP 开始，逐步实现数据开发平台中最核心的能力：

- 数据源管理
- SQL 任务编辑
- DAG 任务编排
- 任务调度与运行记录
- 元数据管理
- 简单的数据质量检查
- 前后端协作与工程化实践

这个项目不追求一开始就做得很大，而是追求每一步都能解释清楚、跑得起来、沉淀成文档。

## 学习目标

- 熟悉前端开发：React、组件设计、状态管理、表单、表格、路由、接口联调
- 熟悉后端开发：FastAPI、REST API、数据模型、鉴权、错误处理、测试
- 熟悉数据库：MySQL 表设计、索引、迁移、常见查询优化
- 理解数据平台：调度、DAG、元数据、任务实例、运行日志、数据质量
- 熟悉工程工具：Git、包管理、代码规范、测试、接口文档、Docker、CI
- 练习 AI 辅助开发：需求拆解、代码生成、代码审查、调试、文档沉淀

## 技术栈

| 模块 | 技术 |
| --- | --- |
| Frontend | React + Ant Design |
| Backend | FastAPI |
| Database | MySQL |
| Documentation | Markdown |

后续可能根据学习需要引入 Docker、Alembic、SQLAlchemy、Pytest、Vite、React Router、TanStack Query 等工具。

## 初始路线图

1. 项目骨架
   - 建立前端、后端、文档目录
   - 跑通本地开发环境
   - 约定代码风格和提交习惯

2. 数据源管理
   - 新增、编辑、删除数据源
   - 测试连接
   - 保存连接配置

3. SQL 任务开发
   - 创建 SQL 任务
   - 编辑任务内容
   - 保存任务版本
   - 手动运行任务

4. DAG 编排
   - 建立任务依赖关系
   - 可视化任务图
   - 校验循环依赖

5. 调度与运行记录
   - 生成任务实例
   - 记录运行状态、开始时间、结束时间和日志
   - 支持失败重试

6. 元数据与质量检查
   - 记录表、字段、任务血缘
   - 增加简单质量规则
   - 展示检查结果

## 文档地图

- [文档总览](docs/README.md)
- [路线图](docs/roadmap.md)
- [开发环境](docs/setup.md)
- [架构总览](docs/architecture/overview.md)
- [领域模型](docs/architecture/domain-model.md)
- [Vibe Coding 工作流](docs/vibe-coding-workflow.md)
- [学习日志](docs/learning-log.md)
- [决策记录](docs/decisions/0001-project-start.md)

## 开发节奏

每次迭代尽量留下三样东西：

1. 可运行的代码
2. 对应的验证方式
3. 一条学习记录或一份设计笔记

这样项目会慢慢变成一个可以回看的成长轨迹，而不只是一个代码仓库。
