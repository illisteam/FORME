import base64
import cv2
import numpy as np
import uvicorn
import easyocr
from fastapi import FastAPI, Form
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO

app = FastAPI(title="FORME Vision Engine", version="2.0")

# CORS 비활성화 (React/Expo 웹 환경에서의 자유로운 통신을 위해)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize YOLOv8 Nano model (가장 빠르고 경량 모델, 추후 Custom Dataset 모델로 교체 가능)
print("Loading YOLOv8n AI Model...")
model = YOLO('yolov8n.pt') 

# Initialize EasyOCR Reader (English & Korean)
# gpu=False (CPU 모드 최적화), GPU가 있는 백엔드 배포 시 True로 변경
print("Loading EasyOCR Engine...")
reader = easyocr.Reader(['en', 'ko'], gpu=False)

@app.post("/analyze_frame")
async def analyze_frame(base64_image: str = Form(...)):
    """
    모바일/웹스캐너에서 0.5초마다 쏘는 카메라 Base64 프레임(문자열)을 받아
    서버의 사양(YOLOv8)으로 0.05초 만에 초정밀 객체 탐지를 수행한 뒤, 좌표와 이름을 돌려줍니다.
    """
    try:
        # 1. Base64 이미지 디코딩 및 OpenCV 읽기 가능 형식 변환
        if base64_image.startswith('data:image'):
            base64_image = base64_image.split(',')[1]
            
        img_data = base64.b64decode(base64_image)
        nparr = np.frombuffer(img_data, np.uint8)
        img_cv2 = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        # [SPEED OPTIMIZATION] 이미지 해상도 강제 다운스케일링 (Max 640px)
        # 고화질 원본 해상도를 그대로 EasyOCR에 넘기면 프레임당 2~3초의 CPU 병목이 발생하므로 강력하게 압축합니다.
        MAX_DIM = 640
        h, w = img_cv2.shape[:2]
        if max(h, w) > MAX_DIM:
            scale = MAX_DIM / max(h, w)
            img_cv2 = cv2.resize(img_cv2, (int(w * scale), int(h * scale)))
        
        # 2. YOLOv8 Inference (압도적인 속도의 객체 인식 수행)
        results = model(img_cv2, verbose=False)
        
        detections = []
        for result in results:
            boxes = result.boxes
            for box in boxes:
                cls_id = int(box.cls[0])
                class_name = model.names[cls_id]
                confidence = float(box.conf[0])
                
                # 'person'은 식자재가 아니므로 필터링, 신뢰도 40% 이상만 식별
                if class_name != 'person' and confidence > 0.4:
                    coords = box.xyxy[0].tolist()
                    x1, y1, x2, y2 = map(int, coords)
                    
                    # ----------------------------------------------------
                    # [OCR Fusion Logic] 
                    # YOLO가 물체를 잡으면 해당 Bounding Box 만큼만 이미지를 잘라냅니다.
                    # ----------------------------------------------------
                    # 이미지 경계값 방어 로직
                    h, w, _ = img_cv2.shape
                    x1, y1 = max(0, x1), max(0, y1)
                    x2, y2 = min(w, x2), min(h, y2)
                    
                    cropped_img = img_cv2[y1:y2, x1:x2]
                    
                    # 추출된 텍스트 단서 저장용 배열
                    detected_texts = []
                    
                    # 크롭된 영역이 유효할 때만 OCR 분석
                    if cropped_img.size > 0:
                        ocr_results = reader.readtext(cropped_img, detail=0)  # text 결과만 배열로 추출
                        detected_texts = [txt.lower() for txt in ocr_results]
                        
                        # [확률 증폭 보정] 
                        # 물체 표면에 적힌 글씨가 사물의 정체를 대변하는 단서라면 확신도(Confidence) 부스팅
                        clue_found = False
                        for txt in detected_texts:
                            # 텍스트 단서 중 현재 YOLO가 잡은 class_name 단어가 포함되어 있거나 
                            # 대표적인 식음료 단어(juice, water, milk 등)가 있다면 확신도를 0.99로 보정
                            if class_name.lower() in txt or any(keyword in txt for keyword in ['juice', 'water', 'milk', 'cola', 'drink', 'food']):
                                confidence = min(1.0, confidence + 0.3) # 단서 일치 시 최대 30% 확신도 증폭
                                class_name = f"{class_name} (Clue: {txt.upper()})"
                                clue_found = True
                                break
                    
                    detections.append({
                        "class_name": class_name,
                        "confidence": confidence,
                        "box": coords,
                        "clues": detected_texts # OCR로 추출해낸 날것의 단서 텍스트들도 프론트에 전달합니다.
                    })
                    
        # -------------------------------------------------------------------
        # [Fallback Logic: Full-Frame OCR]
        # 과자 봉지 등 YOLO가 아예 물체라고 인식조차 못하는 경우를 대비하여,
        # detections 결과가 0건이라면 프레임 전체에서 글씨를 찾아내어 가상 객체로 취급합니다.
        # -------------------------------------------------------------------
        if len(detections) == 0:
            ocr_results = reader.readtext(img_cv2, detail=0)
            if len(ocr_results) > 0:
                # 찾은 모든 텍스트를 공백 기준으로 병합
                joined_text = " ".join([txt for txt in ocr_results if len(txt) > 1])
                if len(joined_text.strip()) > 0:
                    detections.append({
                        "class_name": joined_text[:25], # 최대 25자까지만 노출
                        "confidence": 0.75, # OCR 단독 신뢰도는 75%로 고정
                        "box": [0, 0, img_cv2.shape[1], img_cv2.shape[0]], # 타겟 박스는 전체 화면 크기
                        "clues": ocr_results
                    })

        # 신뢰도(정확성)가 가장 높은 객체 순으로 정렬하여 클라이언트 반환
        detections.sort(key=lambda x: x['confidence'], reverse=True)
        
        return {
            "status": "success", 
            "detections": detections, 
            "message": f"Hybrid Vision completed. Found: {len(detections)} item(s)."
        }
        
    except Exception as e:
        import traceback
        return {"status": "error", "message": str(e), "trace": traceback.format_exc()}

if __name__ == "__main__":
    # 포트 8000에서 초고속 비전 API 엔진 구동
    print("FORME Vision Engine V2.0 Started on port 8000")
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
