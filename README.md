# 주차장 모니터링 시스템 백엔드 API

Discord 봇과 Android 앱을 연결하는 중개 API 서버입니다.

## 🚀 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example` 파일을 `.env`로 복사하고 필요한 값을 입력합니다:

```bash
cp .env.example .env
```

### 3. Firebase 설정

1. Firebase Console에서 프로젝트 생성
2. 서비스 계정 키 다운로드 (JSON 파일)
3. `serviceAccountKey.json` 파일을 프로젝트 루트에 저장

### 4. 주차장 초기 데이터 생성

서버 첫 실행 시 주차장 데이터를 초기화합니다:

```javascript
// Node REPL 또는 별도 스크립트에서 실행
const ParkingService = require('./src/services/parkingService');
await ParkingService.initializeParkingLots();
```

### 5. 서버 실행

```bash
# 개발 모드 (nodemon)
npm run dev

# 프로덕션 모드
npm start
```

## 📡 API 엔드포인트

### Webhook (Discord 봇)

- `POST /api/webhook/parking/update` - 주차장 상태 업데이트
- `GET /api/webhook/test` - Webhook 테스트

### 주차장 정보

- `GET /api/parking/list` - 전체 주차장 목록
- `GET /api/parking/:id` - 주차장 상세 정보
- `GET /api/parking/:id/status` - 주차장 실시간 상태
- `GET /api/parking/search?query=검색어` - 주차장 검색
- `POST /api/parking/:id/favorite` - 즐겨찾기 추가 (인증 필요)
- `DELETE /api/parking/:id/favorite` - 즐겨찾기 제거 (인증 필요)

### 사용자

- `GET /api/users/me` - 현재 사용자 정보 (인증 필요)
- `GET /api/users/me/favorites` - 즐겨찾기 목록 (인증 필요)
- `POST /api/users/me/fcm-token` - FCM 토큰 등록 (인증 필요)

### 알림

- `GET /api/notifications/settings` - 알림 설정 조회 (인증 필요)
- `PUT /api/notifications/settings/:parkingLotId` - 알림 설정 업데이트 (인증 필요)
- `POST /api/notifications/test` - 테스트 알림 전송 (인증 필요)

### 히스토리 및 통계

- `GET /api/history/:parkingLotId` - 히스토리 조회
- `GET /api/history/:parkingLotId/statistics?period=week` - 통계 조회
- `GET /api/history/:parkingLotId/snapshot/:timestamp` - 특정 시점 스냅샷

## 🔐 인증

Firebase ID 토큰을 사용한 Bearer 인증:

```
Authorization: Bearer <Firebase_ID_Token>
```

## 📦 Firestore 데이터 구조

```
parkingLots/
  {parkingLotId}/
    - name: string
    - location: string
    - latitude: number
    - longitude: number
    - totalSpaces: number
    - currentStatus: object
    - lastUpdated: timestamp
    
    history/
      {historyId}/
        - imageUrl: string
        - totalSpaces: number
        - occupiedSpaces: number
        - emptySpaces: number
        - emptyRatio: number
        - statusText: string
        - analysisTime: string
        - timestamp: timestamp

users/
  {userId}/
    - fcmToken: string
    - createdAt: timestamp
    
    favorites/
      {parkingLotId}/
        - parkingLotId: number
        - addedAt: timestamp
    
    notificationSettings/
      {parkingLotId}/
        - statusConditions: array
        - timeRanges: array
        - enabled: boolean
```

## 🔧 Discord 봇 연동

Discord 봇의 `WEBHOOK_URL`을 이 서버의 주소로 설정:

```javascript
// bot.py에서
WEBHOOK_URL = "http://your-server-url:3000/api/webhook/parking/update"
```

## 📱 Android 앱 연동

Retrofit BaseURL 설정:

```kotlin
private const val BASE_URL = "http://your-server-url:3000/api/"
```

## 🛠 배포

Railway, Render, Heroku 등에 배포 가능합니다.

환경 변수 설정 필수:
- `FIREBASE_PROJECT_ID`
- `FIREBASE_PRIVATE_KEY_PATH`
- `PORT`
- `NODE_ENV=production`

## 📝 라이센스

MIT
