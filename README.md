# Third-party Data Portal

써드파티 비정형 데이터(영상·뉴스·블로그·쇼핑/페르소나 인사이트 등)와 외부 공개 포털 데이터를 한곳에서 찾고, 받고, 검증할 수 있는 데이터 포털 웹 프런트엔드입니다.
액티브 메타데이터 기반 수집·카탈로그 백엔드(FastAPI, `/v1` API)와 연동해 동작합니다.

## 주요 기능

| 구분 | 화면 | 설명 |
|---|---|---|
| 탐색 | `/search`, `/search/category`, `/search/standard`, `/search/synonym` | 통합 검색(유형별 묶음·자동완성·동의어), 분류 체계·표준 용어 탐색 |
| 데이터셋 | `/catalog/:id`, `/catalog/:id/graph` | 메타데이터(DCAT), 아이템 미리보기, 리니지, 관계 지도, 함께 본 데이터 |
| 내려받기 | 데이터셋 상세, `/bundle` | JSON-LD, 아이템 CSV, 신뢰 패키지(서명·체크섬), 묶음 패키지, 허깅페이스 형식 |
| 검증 | `/verify` | 받은 신뢰 패키지의 서명·파일 무결성 확인 |
| 등록 | `/my/register` | 수집 대상 등록(영상·뉴스·블로그·인사이트) 및 사전 확인 |
| 관리 | `/admin/*` | 수집 현황·파이프라인·오류 원인·품질·검토·외부 포털 연합(CKAN·SDMX)·활용 기록 |
| 현황 | `/status` | 데이터 보유 현황 |

## 기술 스택

- React 19, TypeScript, Vite
- Tailwind CSS, Radix UI
- TanStack Query, React Router, React Hook Form

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm ci
npm run dev                      # http://localhost:5173
```

개발 서버는 `/v1`, `/docs`, `/openapi.json` 요청을 백엔드로 넘깁니다. 기본 백엔드 주소는 `http://127.0.0.1:8000`이며, 바꾸려면 다음과 같이 실행합니다.

```bash
VITE_API_TARGET=http://<backend-host>:<port> npm run dev
```

## 빌드와 배포

```bash
npm run build                    # dist/ 생성
npm run preview                  # 빌드 결과 확인
```

- `Dockerfile`: Vite 빌드 후 nginx로 정적 파일을 제공합니다.
- `deploy/`: 쿠버네티스 배포 예시입니다. 이미지 주소의 `registry.example.com`은 사용하는 컨테이너 레지스트리 주소로 바꿔서 씁니다.
- `scripts/docker-build.sh`: 이미지 빌드·푸시 예시 스크립트입니다.

## 라이선스

[Apache License 2.0](LICENSE)

## 사사

이 저장소는 과학기술정보통신부와 정보통신기획평가원(IITP)이 지원하는 정보통신·방송 연구개발사업의 결과물입니다.
