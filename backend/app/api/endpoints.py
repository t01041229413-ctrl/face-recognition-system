from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import List
import numpy as np
import cv2
from io import BytesIO
from app.services.face_service import face_service

router = APIRouter()

def load_image_from_bytes(file_bytes: bytes) -> np.ndarray:
    nparr = np.frombuffer(file_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    return img

@router.post("/register")
async def register_face(
    name: str = Form(...),
    files: List[UploadFile] = File(...)
):
    images = []
    for file in files:
        contents = await file.read()
        img = load_image_from_bytes(contents)
        if img is None:
            raise HTTPException(status_code=400, detail=f"Invalid image file: {file.filename}")
        images.append(img)
    
    try:
        result = face_service.register_user(name, images)
        return {"message": "User registered successfully", "data": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/recognize")
async def recognize_face(
    file: UploadFile = File(...)
):
    contents = await file.read()
    img = load_image_from_bytes(contents)
    if img is None:
        raise HTTPException(status_code=400, detail="Invalid image file")
    
    try:
        result = face_service.recognize_face(img)
        if result:
            return {"message": "Face recognized", "data": result}
        else:
            return {"message": "Face not recognized", "data": None}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/users")
async def list_users():
    return {"users": face_service.metadata}
