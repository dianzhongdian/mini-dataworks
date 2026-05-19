from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import SessionLocal, get_db, init_db
from app.models import DataSourceModel
from app.schemas import ConnectionTestResult, DataSource, DataSourceCreate, DataSourceUpdate


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed_default_data_source()
    yield


app = FastAPI(
    title="mini-dataworks API",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_data_source_or_404(db: Session, data_source_id: int) -> DataSourceModel:
    data_source = db.get(DataSourceModel, data_source_id)
    if data_source is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Data source not found",
        )
    return data_source


def ensure_unique_name(db: Session, name: str, current_id: int | None = None) -> None:
    normalized_name = name.strip().lower()
    statement = select(DataSourceModel).where(func.lower(DataSourceModel.name) == normalized_name)

    existing = db.execute(statement).scalar_one_or_none()
    if existing is not None and existing.id != current_id:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Data source name already exists",
        )


def create_model(payload: DataSourceCreate | DataSourceUpdate) -> DataSourceModel:
    data = payload.model_dump()
    data["name"] = data["name"].strip()
    data["host"] = data["host"].strip()
    data["database"] = data["database"].strip()
    data["username"] = data["username"].strip()
    data["description"] = data["description"].strip()
    return DataSourceModel(**data)


def seed_default_data_source() -> None:
    with SessionLocal() as db:
        has_data = db.execute(select(DataSourceModel.id).limit(1)).first() is not None
        if has_data:
            return

        db.add(
            DataSourceModel(
                name="analytics-mysql-dev",
                type="mysql",
                host="127.0.0.1",
                port=3306,
                database="analytics",
                username="developer",
                description="Local development sample data source",
            )
        )
        db.commit()


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "service": "mini-dataworks-backend",
    }


@app.get("/api/data-sources", response_model=list[DataSource])
def list_data_sources(db: Session = Depends(get_db)) -> list[DataSourceModel]:
    statement = select(DataSourceModel).order_by(DataSourceModel.id)
    return list(db.execute(statement).scalars().all())


@app.post("/api/data-sources", response_model=DataSource, status_code=status.HTTP_201_CREATED)
def create_data_source(payload: DataSourceCreate, db: Session = Depends(get_db)) -> DataSourceModel:
    ensure_unique_name(db, payload.name)
    data_source = create_model(payload)

    db.add(data_source)
    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Data source name already exists",
        ) from error

    db.refresh(data_source)
    return data_source


@app.get("/api/data-sources/{data_source_id}", response_model=DataSource)
def get_data_source(data_source_id: int, db: Session = Depends(get_db)) -> DataSourceModel:
    return get_data_source_or_404(db, data_source_id)


@app.put("/api/data-sources/{data_source_id}", response_model=DataSource)
def update_data_source(
    data_source_id: int,
    payload: DataSourceUpdate,
    db: Session = Depends(get_db),
) -> DataSourceModel:
    data_source = get_data_source_or_404(db, data_source_id)
    ensure_unique_name(db, payload.name, current_id=data_source_id)

    data = payload.model_dump()
    data_source.name = data["name"].strip()
    data_source.type = data["type"]
    data_source.host = data["host"].strip()
    data_source.port = data["port"]
    data_source.database = data["database"].strip()
    data_source.username = data["username"].strip()
    data_source.description = data["description"].strip()

    try:
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Data source name already exists",
        ) from error

    db.refresh(data_source)
    return data_source


@app.delete("/api/data-sources/{data_source_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_data_source(data_source_id: int, db: Session = Depends(get_db)) -> None:
    data_source = get_data_source_or_404(db, data_source_id)
    db.delete(data_source)
    db.commit()


@app.post("/api/data-sources/{data_source_id}/test", response_model=ConnectionTestResult)
def test_data_source_connection(data_source_id: int, db: Session = Depends(get_db)) -> ConnectionTestResult:
    data_source = get_data_source_or_404(db, data_source_id)
    return ConnectionTestResult(
        success=True,
        message=f"{data_source.name} connection check passed in mock mode.",
    )
