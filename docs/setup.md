# 开发环境

本文档记录 mini-dataworks 的本地开发环境搭建过程。

## 基础工具

当前本机环境：

- Python 3.14.3
- Node.js v24.13.1
- npm 11.8.0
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

当前数据源数据暂存在后端内存中，重启后端后会恢复为示例数据。后续接入数据库时，再替换成 MySQL 持久化。

## 关键概念

### 虚拟环境

`backend/.venv` 是 Python 虚拟环境，用来隔离当前项目的 Python 依赖，避免污染全局 Python。

### 依赖清单

`backend/requirements.txt` 和 `frontend/package.json` 都是依赖清单。它们让别人可以在另一台机器上安装同样的项目依赖。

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
