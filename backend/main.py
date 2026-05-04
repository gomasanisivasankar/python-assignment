import json
from datetime import datetime, timezone
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import get_db, create_tables, TreeRecord
from schemas import TreeCreate, TreeUpdate, TreeResponse

app = FastAPI(title="Nested Tags Tree API", version="1.0.0")

# Allow React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup_event():
    create_tables()


# ─── Health ──────────────────────────────────────────
@app.get("/")
def root():
    return {"status": "ok", "message": "Nested Tags Tree API is running"}


# ─── GET all trees ────────────────────────────────────
@app.get("/api/trees", response_model=list[TreeResponse])
def get_all_trees(db: Session = Depends(get_db)):
    records = db.query(TreeRecord).order_by(TreeRecord.created_at.desc()).all()
    # Pydantic's from_attributes=True handles the mapping, 
    # but we still need to parse the JSON string into an object.
    result = []
    for r in records:
        data = TreeResponse.model_validate(r)
        data.tree_json = json.loads(r.tree_json)
        result.append(data)
    return result


# ─── POST create a new tree ───────────────────────────
@app.post("/api/trees", response_model=TreeResponse, status_code=201)
def create_tree(payload: TreeCreate, db: Session = Depends(get_db)):
    record = TreeRecord(
        tree_json=json.dumps(payload.tree_json),
    )
    db.add(record)
    db.commit()
    db.refresh(record)
    
    response = TreeResponse.model_validate(record)
    response.tree_json = json.loads(record.tree_json)
    return response


# ─── PUT update existing tree ─────────────────────────
@app.put("/api/trees/{tree_id}", response_model=TreeResponse)
def update_tree(tree_id: int, payload: TreeUpdate, db: Session = Depends(get_db)):
    record = db.query(TreeRecord).filter(TreeRecord.id == tree_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Tree not found")
    
    record.tree_json = json.dumps(payload.tree_json)
    record.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(record)
    
    response = TreeResponse.model_validate(record)
    response.tree_json = json.loads(record.tree_json)
    return response


# ─── DELETE a tree (bonus) ────────────────────────────
@app.delete("/api/trees/{tree_id}")
def delete_tree(tree_id: int, db: Session = Depends(get_db)):
    record = db.query(TreeRecord).filter(TreeRecord.id == tree_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Tree not found")
    db.delete(record)
    db.commit()
    return {"message": f"Tree {tree_id} deleted"}
