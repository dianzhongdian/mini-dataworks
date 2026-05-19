# 学习日志

这里记录每次开发、调试、阅读和复盘中的收获。

## 2026-05-15：项目启动

本轮目标：

- 明确 mini-dataworks 的项目方向。
- 建立文档目录，让后续学习过程可以持续沉淀。

完成内容：

- 确定项目定位：模仿 DataWorks 的轻量级数据开发平台。
- 明确学习目标：前端、后端、数据库、数据平台、工程工具和 AI 辅助开发。
- 建立路线图、架构笔记、开发环境和决策记录文档。

学到的知识：

- 一个学习型项目最好同时维护代码和文档。
- README 适合作为入口，`docs/` 适合承载更细的过程记录。
- 决策记录可以帮助未来理解当时为什么选择某个技术方案。

下次可以继续：

- 创建前端和后端项目骨架。
- 跑通前端调用后端 `/health` 接口。
- 在 `setup.md` 中记录真实的本地启动步骤。

## 2026-05-15：跑通前后端最小联调

本轮目标：

- 创建 FastAPI 后端和 React 前端。
- 跑通前端调用后端 `/health` 接口。

完成内容：

- 新增 `backend/`，提供 FastAPI 应用入口和 `/health` 接口。
- 新增 `frontend/`，使用 Vite、React 和 Ant Design 创建工作台首页。
- 前端页面启动后会请求后端健康检查接口，并展示连接状态。
- 新增 `.gitignore`，排除 `.venv`、`node_modules`、`dist` 和日志文件。

验证方式：

- 运行后端：`uvicorn app.main:app --reload`
- 运行前端：`npm run dev`
- 请求 `http://127.0.0.1:8000/health`，返回 `status: ok`。
- 请求 `http://127.0.0.1:5173`，返回 `200 OK`。

遇到的问题：

- 沙箱内安装依赖时网络受限，需要在沙箱外安装。
- Windows 后台启动 npm 时要使用 `npm.cmd`。
- TypeScript 6 对旧的 `moduleResolution: "Node"` 有弃用提示，已改为 `Bundler`。
- TypeScript 需要 `vite-env.d.ts` 来识别 CSS 资源导入。

学到的知识：

- 后端负责 API，前端通过 HTTP 调用后端。
- CORS 用来允许浏览器跨来源访问 API。
- `.venv` 和 `node_modules` 是本机生成物，不应该提交到 Git。
- `/health` 是验证服务是否存活的最小接口。

下次可以继续：

- 设计数据源管理的数据模型。
- 实现第一个完整的 CRUD：数据源新增、查询、编辑、删除。

## 2026-05-19：实现数据源管理 MVP

本轮目标：

- 收尾前后端本地联调环境。
- 实现第一个完整的前后端 CRUD 功能。

完成内容：

- 统一前端开发地址为 `http://localhost:5173`。
- 后端 CORS 同时允许 `localhost` 和 `127.0.0.1` 的前端来源。
- 固定前端依赖版本，避免继续使用 `latest`。
- 将 Vite 固定到可正常构建的版本，恢复 `npm run build`。
- 后端新增数据源管理 API：列表、新增、详情、编辑、删除、测试连接。
- 前端新增数据源管理页面：表格、表单弹窗、删除确认和测试连接按钮。

验证方式：

- 运行后端：`uvicorn app.main:app --reload`
- 运行前端：`npm run dev`
- 请求 `http://localhost:8000/health`，返回 `status: ok`。
- 请求 `http://localhost:8000/api/data-sources`，返回示例数据源。
- 通过 HTTP 验证新增、编辑、测试连接、删除流程。
- 运行 `npm run build`，生产构建成功。

遇到的问题：

- `latest` 安装到了 Vite 8，当前 Windows 路径下生产构建失败。
- 后端后台服务如果不是热重载启动，代码修改后需要重启才能加载新接口。
- FastAPI 的 `TestClient` 需要额外安装 `httpx`，当前先用真实 HTTP 请求做接口验证。

学到的知识：

- CRUD 是业务系统里最常见的第一条完整链路。
- 前端表单提交的是 JSON，后端用 Pydantic 模型接收和校验。
- 内存数据适合快速跑通业务流程，但不能长期保存。
- 固定依赖版本能让项目更可复现，尤其适合学习型项目。

下次可以继续：

- 增加后端测试依赖和自动化接口测试。
- 设计 MySQL 表结构，把数据源从内存迁移到数据库。
- 拆分前端组件，让 `App.tsx` 不再承载所有页面逻辑。

## 2026-05-19：接入数据库持久化

本轮目标：

- 把数据源管理从内存存储升级为数据库持久化。
- 为后续接入 MySQL、任务表和调度表打基础。

完成内容：

- 新增 `app/database.py`，集中管理数据库连接、Session 和建表逻辑。
- 新增 `app/models.py`，用 SQLAlchemy 定义 `data_sources` 表。
- 新增 `app/schemas.py`，把接口入参和响应模型从 `main.py` 中拆出。
- 数据源 API 改为通过数据库查询、新增、更新和删除。
- 新增 `DATABASE_URL` 配置方式，支持 MySQL 连接串。
- 未配置 MySQL 时使用本地 SQLite fallback，方便继续开发和验证。

验证方式：

- 安装后端依赖：`python -m pip install -r requirements.txt`
- 运行 `python -m compileall app`，后端代码编译通过。
- 请求 `GET /api/data-sources`，可以读取数据库中的示例数据源。
- 通过 HTTP 完成新增、编辑、测试连接和删除数据源流程。

遇到的问题：

- Windows 服务、PATH 和常见目录里没有发现可直接启动的 MySQL 服务。
- Docker Desktop 引擎没有及时就绪，不能稳定作为本轮数据库方案。
- 最终使用 MySQL 8.4.9 免安装版启动本地数据库，并写入 `.env` 连接串。
- 后端连接 MySQL 8 的 `caching_sha2_password` 认证时，PyMySQL 需要额外安装 `cryptography`。

学到的知识：

- ORM 模型负责把 Python 类映射到数据库表。
- Session 是一次数据库操作上下文，查询、新增、提交、回滚都通过它完成。
- `.env` 用来保存本地连接信息，不能提交到 Git。
- `DATABASE_URL` 是后端连接数据库的入口配置。

下次可以继续：

- 引入 Alembic 管理表结构迁移。
- 增加 `httpx` 和 pytest，做自动化接口测试。

## 新日志模板

```text
日期：
本轮目标：
完成内容：
验证方式：
遇到的问题：
学到的知识：
下次改进：
```
