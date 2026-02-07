# 사업자 휴폐업 상태 조회

사업자등록번호를 입력하면 **휴업·폐업 상태**를 확인할 수 있는 웹 페이지입니다.

- **코드**: GitHub
- **배포**: Replit 예정
- **로컬 실행**: 이 문서 참고

## 로컬에서 실행하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 서버 실행

```bash
npm start
```

브라우저에서 **http://localhost:3000** 으로 접속합니다.

### 3. API 키 (실제 조회용)

- **API 키 없음**: 로컬에서는 **목(mock) 데이터**로 동작합니다. 사업자번호 끝 두 자리에 따라 계속사업자/휴업자/폐업자 중 하나가 샘플로 표시됩니다.
- **실제 국세청 조회**: [공공데이터포털](https://www.data.go.kr/data/15081808/openapi.do)에서 **국세청_사업자등록정보 진위확인 및 상태조회** API를 활용신청한 뒤, 발급받은 키를 사용합니다.

프로젝트 루트에 `.env` 파일을 만들고 다음 내용을 넣으세요.  
**⚠️ `.env`는 Git에 올리지 마세요.** (이미 `.gitignore`에 포함되어 있습니다.) 자세한 보안 방법은 [docs/API_KEY_보안가이드.md](docs/API_KEY_보안가이드.md)를 참고하세요.

```env
DATA_GO_KR_API_KEY=발급받은_API_키
```

`server.js`의 API URL이 공공데이터포털 Swagger 명세와 다를 수 있으므로, 실제 연동 시 Swagger에서 안내하는 **상태조회** URL/방식에 맞게 수정하면 됩니다.

## 프로젝트 구조

```
blahh/
├── server.js       # Express 서버 + /api/status
├── package.json
├── .env.example    # API 키 예시
├── public/
│   ├── index.html  # 메인 페이지
│   ├── style.css   # 스타일
│   └── script.js   # 입력·조회·결과 표시
└── README.md
```

## Replit 배포

이 저장소를 Replit에 import한 뒤, Run 시 `npm start`가 실행되도록 설정하면 됩니다. Replit에서는 환경 변수에 `DATA_GO_KR_API_KEY`를 설정해 두면 실제 API 조회가 동작합니다.
