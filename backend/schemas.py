from pydantic import BaseModel, ConfigDict
from typing import Any, Optional
from datetime import datetime


class TreeCreate(BaseModel):
    tree_json: Any  # accepts dict/list


class TreeUpdate(BaseModel):
    tree_json: Any


class TreeResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    tree_json: Any
    created_at: datetime
    updated_at: datetime
