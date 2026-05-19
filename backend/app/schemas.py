from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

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
    model_config = ConfigDict(from_attributes=True)

    id: int
    created_at: datetime
    updated_at: datetime


class ConnectionTestResult(BaseModel):
    success: bool
    message: str
