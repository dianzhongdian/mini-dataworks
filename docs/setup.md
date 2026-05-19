# 开发环境

本文档记录 mini-dataworks 的本地开发环境搭建过程。

## 基础工具

当前本机环境：

- Python 3.14.3
- Node.js v24.13.1
- npm 11.8.0
- MySQL：可选。未配置 MySQL 时，后端会使用本地 SQLite fallback。
- IDE：VS Code

## 目录规划

当前目录结构：

```text
mini-dataworks/
  frontend/      # React + Ant Design
  backend/       # FastAPI
  docs/          # 学习与设计文档
```

## 启动方式

### 后端

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

如果要使用 MySQL 保存系统数据，先创建数据库：

```sql
CREATE DATABASE mini_dataworks DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

然后复制环境变量文件：

```powershell
Copy-Item .env.example .env
```

在 `backend/.env` 中配置连接串：

```env
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/mini_dataworks?charset=utf8mb4
```

如果不配置 `DATABASE_URL`，后端会使用本地文件数据库 `backend/mini_dataworks.db`，方便没有 MySQL 的时候继续开发。

本机当前也准备了一个免安装 MySQL 运行目录：

```text
D:\DownLoad\Desktop(ZhuoMian)\vibe_test\.runtime\mysql-8.4.9-winx64
```

下次可以用脚本启动它：

```powershell
.\scripts\start-local-mysql.ps1
```

脚本会确保 `127.0.0.1:3306` 监听，并创建 `mini_dataworks` 数据库和 `mini_dataworks` 用户。

后端默认地址：

```text
http://localhost:8000
```

健康检查接口：

```text
GET http://localhost:8000/health
```

### 前端

```powershell
cd frontend
npm install
npm run dev
```

前端默认地址：

```text
http://localhost:5173
```

生产构建：

```powershell
cd frontend
npm run build
```

## 第一轮联调结果

已验证：

- 后端 `/health` 返回 `status: ok`。
- 前端开发服务返回 `200 OK`。
- 前端页面会调用后端 `/health` 并展示连接状态。

## 第二轮联调结果

已验证：

- 前端依赖版本已固定，不再使用 `latest`。
- `npm run build` 可以成功完成生产构建。
- 后端提供数据源管理 API。
- 前端页面可以展示数据源列表，并支持新增、编辑、删除和测试连接。

当前数据源 API：

```text
GET    /api/data-sources
POST   /api/data-sources
GET    /api/data-sources/{id}
PUT    /api/data-sources/{id}
DELETE /api/data-sources/{id}
POST   /api/data-sources/{id}/test
```

当前数据源数据已改为通过 SQLAlchemy 持久化。配置 `DATABASE_URL` 后会写入 MySQL；未配置时会写入本地 SQLite fallback。

## 第三轮联调结果

已验证：

- 后端新增 SQLAlchemy、PyMySQL 和 python-dotenv 依赖。
- 后端启动时会自动创建 `data_sources` 表。
- 数据源 API 已从内存字典改为数据库读写。
- 在 fallback 数据库下，新增、编辑、测试连接和删除流程可正常完成。

本机已经启动免安装版 MySQL 8.4.9，并验证后端可以通过 MySQL 完成数据源新增、编辑、查询和删除。

## 关键概念

### 虚拟环境

`backend/.venv` 是 Python 虚拟环境，用来隔离当前项目的 Python 依赖，避免污染全局 Python。

### 依赖清单

`backend/requirements.txt` 和 `frontend/package.json` 都是依赖清单。它们让别人可以在另一台机器上安装同样的项目依赖。

### 数据库连接串

后端从 `DATABASE_URL` 读取数据库连接配置。连接串包含数据库类型、驱动、账号、密码、地址、端口和库名。

示例：

```text
mysql+pymysql://root:your_password@localhost:3306/mini_dataworks?charset=utf8mb4
```

### CORS

前端运行在 `http://localhost:5173`，后端运行在 `http://localhost:8000`。浏览器会把它们视为不同来源，所以后端需要配置 CORS，允许前端访问 API。

### 健康检查

`/health` 是最小 API，用来确认后端服务是否启动。真实项目里，健康检查也常用于监控、部署和故障排查。

## 环境记录

每次修改环境配置时，可以记录：

- 日期
- 修改了什么
- 为什么修改
- 是否影响已有启动方式
