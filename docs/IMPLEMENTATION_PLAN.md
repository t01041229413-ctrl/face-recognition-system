# 얼굴 인식 시스템 개발 계획 (Development Plan)

[PRD.md]를 기반으로 한 웹 기반 얼굴 인식 대시보드 구축 계획입니다.

## 1. 개요 (Overview)
- **목표**: 실시간 웹캠을 활용한 얼굴 인식 및 등록 시스템
- **핵심 기술**: React (Vite), FastAPI, InsightFace
- **데이터베이스**: 로컬 파일 시스템 (이미지) + JSON/SQLite (메타데이터)

## 2. 기술 스택 (Tech Stack)

### Frontend
- **Framework**: React (Vite)
- **Styling**: Tailwind CSS (유연한 디자인)
- **State Management**: React Context 또는 Zustand (필요시)
- **HTTP Client**: Axios

### Backend
- **Framework**: FastAPI (Python)
- **AI Model**: InsightFace (ArcFace/Buffalo_L)
- **Server**: Uvicorn
- **Image Processing**: OpenCV, NumPy, Pillow

## 3. 단계별 개발 계획 (Phased Development Plan)

### Phase 1: 프로젝트 초기화 (Project Setup)
- [x] **디렉토리 구조**: Monorepo 구조 (`/backend`, `/frontend`) 설정
- [x] **Backend 설정**: 가상환경(`venv`) 생성 및 `requirements.txt` 작성
- [x] **Frontend 설정**: Vite로 React 프로젝트 초기화
- [x] **Git 설정**: `.gitignore` 업데이트 (Frontend/Backend 공통)

### Phase 2: 핵심 기능 구현 (Backend Core)
- [x] **API 서버 구축**: FastAPI 기본 구조 및 CORS 설정
- [x] **AI 모델 연동**: InsightFace 모델 다운로드 및 추론(Inference) 로직 구현
- [x] **이미지 처리**: Base64 이미지 디코딩 및 전처리 (API 레벨)
- [x] **데이터 관리**:
    - **등록**: 사용자 이름(한글 지원), 사진(2장 이상) 저장 로직
    - **조회**: 등록된 사용자 목록 API
    - **인식**: 입력 이미지와 등록된 얼굴 간의 유사도(Cosine Similarity) 비교 로직

### Phase 3: UI/UX 개발 (Frontend Dashboard)
- [x] **레이아웃**: 대시보드 형태의 반응형 UI 구성
- [x] **카메라 연동**: `react-webcam` 활용한 웹캠 피드 컴포넌트
- [x] **얼굴 등록 화면**:
    - 실시간 캡처 및 이미지 업로드 UI
    - 사용자 이름 입력
- [x] **얼굴 인식 화면**:
    - 실시간/스냅샷 기반 얼굴 인식 요청 및 결과 표시

### Phase 4: 통합 및 최적화 (Integration & Polish)
- [ ] **API 연동**: Frontend(Axios) <-> Backend(FastAPI) 통신
- [ ] **성능 튜닝**: 이미지 리사이징, 비동기 처리를 통한 Latency 감소
- [ ] **예외 처리**: 얼굴 미검출, 다중 얼굴 인식 시 처리 로직
- [ ] **UI 개선**: 로딩 상태, 에러 메시지, 인식 성공 시각적 피드백(Bounding Box 등)

### Phase 5: 문서화 및 배포 (Documentation)
- [ ] **README.md 업데이트**: 설치 및 실행 방법 상세 기술
- [ ] **이슈 관리**: GitHub Issues를 통한 진행 상황 추적 (가상)

## 4. 폴더 구조 (Proposed Structure)
```
/root
  /backend
    /app
      main.py           # FastAPI 진입점
      api/              # API 라우터
      services/         # 비즈니스 로직 (AI 추론 등)
      models/           # 데이터 모델 (Pydantic)
    /data               # 사용자 이미지 및 DB 저장소
    requirements.txt
  /frontend
    /src
      /components       # 재사용 가능한 UI 컴포넌트
      /pages            # 페이지 단위 컴포넌트
      /api              # API 호출 함수
    package.json
  README.md
  .gitignore
```
