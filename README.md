# 얼굴 인식 프로젝트 (Face Recognition Project)

이 프로젝트는 파이썬(FastAPI), Hugging Face(InsightFace), 그리고 React(Vite) 웹 대시보드를 활용하여 얼굴 인식 시스템을 구축하는 것을 목표로 합니다.

## 📄 개발 계획 (Development Plan)
상세한 개발 계획은 [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md)에서 확인할 수 있습니다.

## 🎯 주요 기능 (Key Features)
- **실시간 카메라 연동**: 웹캠을 통한 얼굴 인식
- **얼굴 등록**: 이미지와 이름을 등록 (한글 이름 지원)
- **얼굴 인식**: 등록된 사용자와 비교하여 신원 확인
- **웹 대시보드**: 직관적인 **Dark Mode** 사용자 인터페이스 제공

## 🛠️ 기술 스택 (Tech Stack)
- **Frontend**: React, Vite, TailwindCSS (v3), Axios
- **Backend**: Python, FastAPI, InsightFace (ArcFace), OpenCV
- **Database**: Local JSON Metadata + Filesystem Images

## 🚀 빠른 시작 (Quick Start)

### 1. Backend 실행
```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```
*서버는 http://localhost:8000 에서 실행됩니다.*

### 2. Frontend 실행
```bash
cd frontend
npm install
npm run dev
```
*웹 대시보드는 http://localhost:5173 에서 실행됩니다.*

## 📂 폴더 구조
- `backend/data`: 등록된 사용자 이미지 및 메타데이터 저장소
- `backend/app`: API 서버 및 AI 로직 소스 코드
- `frontend/src`: React 웹 애플리케이션 소스 코드
