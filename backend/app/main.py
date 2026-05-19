from datetime import datetime, timezone
from typing import Literal

from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field


app = FastAPI(
    title="mini-dataworks API",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DataSourceType = Literal["mysql", "postgresql", "hive"]


class DataSourceBase(BaseModel):
    name: str = Field(min_length=1, max_length=60)
    type: DataSourceType
    host: str = Field(min_length=1, max_length=120)
    port: int = Field(ge=1, le=65535)
    database: str = Field(min_length=1, max_length=80)
    username: str = Field(min_length=1, max_length=80)
    description: str = Field(default="", max_length=200)


class DataSourceCreate(DataSourceBase):
    pass


class DataSourceUpdate(DataSourceBase):
    pass


class DataSource(DataSourceBase):
    id: int
    created_at: datetime
    updated_at: datetime


class ConnectionTestResult(BaseModel):
    success: bool
    message: str


data_sources: dict[int, DataSource] = {}
next_data_source_id = 1


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def create_seed_data_source(payload: DataSourceCreate) -> None:
    global next_data_source_id

    now = utc_now()
    data_sources[next_data_source_id] = DataSource(
        id=next_data_source_id,
        created_at=now,
        updated_at=now,
        **payload.model_dump(),
    )
    next_data_source_id += 1


def get_data_source_or_404(data_source_id: int) -> DataSource:
    data_source = data_sources.get(data_source_id)
    if data_source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found",
        )
    return data_source


def ensure_unique_name(name: str, current_id: int | None = None) -> None:
    normalized_name = name.strip().lower()

    for data_source in data_sources.values():
        if data_source.id != current_id and data_source.name.strip().lower() == normalized_name:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Data source name already exists",
            )


create_seed_data_source(
    DataSourceCreate(
        name="analytics-mysql-dev",
        type="mysql",
        host="127.0.0.1",
        port=3306,
        database="analytics",
        username="developer",
        description="Local development sample data source",
    )
)


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "mini-dataworks-backend",
    }


@app.get("/api/data-sources", response_model=list[DataSource])
def list_data_sources() -> list[DataSource]:
    return sorted(data_sources.values(), key=lambda item: item.id)


@app.post("/api/data-sources", response_model=DataSource, status_code=status.HTTP_201_CREATED)
def create_data_source(payload: DataSourceCreate) -> DataSource:
    global next_data_source_id

    ensure_unique_name(payload.name)
    now = utc_now()
    data_source = DataSource(
        id=next_data_source_id,
        created_at=now,
        updated_at=now,
        **payload.model_dump(),
    )
    data_sources[next_data_source_id] = data_source
    next_data_source_id += 1
    return data_source


@app.get("/api/data-sources/{data_source_id}", response_model=DataSource)
def get_data_source(data_source_id: int) -> DataSource:
    return get_data_source_or_404(data_source_id)


@app.put("/api/data-sources/{data_source_id}", response_model=DataSource)
def update_data_source(data_source_id: int, payload: DataSourceUpdate) -> DataSource:
    existing = get_data_source_or_404(data_source_id)
    ensure_unique_name(payload.name, current_id=data_source_id)

    updated = existing.model_copy(
        update={
            **payload.model_dump(),
            "updated_at": utc_now(),
        }
    )
    data_sources[data_source_id] = updated
    return updated


@app.delete("/api/data-sources/{data_source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_data_source(data_source_id: int) -> None:
    get_data_source_or_404(data_source_id)
    del data_sources[data_source_id]


@app.post("/api/data-sources/{data_source_id}/test", response_model=ConnectionTestResult)
def test_data_source_connection(data_source_id: int) -> ConnectionTestResult:
    data_source = get_data_source_or_404(data_source_id)
    return ConnectionTestResult(
        success=True,
        message=f"{data_source.name} connection check passed in mock mode.",
    )
