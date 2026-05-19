# Backend

FastAPI backend for mini-dataworks.

## Local Development

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Database

By default, the backend uses local SQLite fallback:

```text
sqlite:///./mini_dataworks.db
```

To use MySQL, create the database first:

```sql
CREATE DATABASE mini_dataworks DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then copy `.env.example` to `.env` and set:

```env
DATABASE_URL=mysql+pymysql://root:your_password@localhost:3306/mini_dataworks?charset=utf8mb4
```

Health check:

```text
GET http://localhost:8000/health
```
