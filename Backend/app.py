from fastapi import FastAPI, File, UploadFile
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from PIL import Image
from pathlib import Path
import io

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_methods=["*"],
    allow_headers=["*"],
)

MODEL_PATH = Path(__file__).resolve().parent.parent / 'best.pt'
model = YOLO(str(MODEL_PATH))

@app.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes))

    results = model(image)

    res_image = results[0].plot() 
    res_pil = Image.fromarray(res_image[..., ::-1])

    buffer = io.BytesIO()
    res_pil.save(buffer, format="JPEG")
    buffer.seek(0)
    
    return StreamingResponse(buffer, media_type="image/jpeg")
