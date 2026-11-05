/**
 * 포털 기능 지도 — 연구개발계획서 과업(A1~D2) 전부를 화면 기능으로 펼친 것.
 *
 * 화면은 **아직 없는 기능도 자리를 만들어 둔다.** 누르면 "미구현" 팝업이 어느 과업의
 * 무엇이 왜 아직인지 알려 준다(NotReady). 그래야 포털의 전체 모습이 보이고,
 * 빠진 기능이 감춰지지 않는다. `/roadmap`이 이 목록을 그대로 보여 준다.
 *
 * status
 *   ready    실데이터·실제 백엔드에 연결됨
 *   partial  백엔드에 일부가 있거나(CLI 등) 최소선만 연결됨 — note에 무엇이 빠졌는지
 *   planned  화면만 있다. 누르면 미구현 팝업
 *
 * 근거: metadata-ingestion docs/NEXT_STEPS.md §8 로드맵 (2026-11-04 기준)
 */
export type FeatureStatus = 'ready' | 'partial' | 'planned'

export interface Feature {
  id: string
  label: string
  /** 로드맵 과업 */
  task: string
  status: FeatureStatus
  /** 어느 화면에 있는가 */
  screen: string
  /** 무엇이 되는가 / 무엇이 빠졌는가 / 무엇에 막혔는가 */
  note: string
}

export const TASKS: Record<string, string> = {
  A1: '수집 어댑터화',
  A2: 'AI 생성 메타데이터',
  A3: '정형 데이터 저장',
  B1: '데이터 특징 추출·분석',
  B2: '패턴 모델링 기반 관계 분석',
  B3: '네트워크(지식그래프) 생성',
  B4: '와이즈넛 관계 모델 결과 수용',
  C1: '검색 고도화',
  C2: '활용 목적 기반 자동 탐색·추천',
  C3: '템플릿 기반 파이프라인 구성',
  C4: '동적 변화 파이프라인 자동 구성',
  C5: '능동형 데이터 패키징',
  C6: '탐색 확장·통합 + OpenAPI',
  C7: '외부 모듈 연계 ((s)LLM)',
  D1: '플랫폼 운영 기능',
  D2: '실증·시범서비스 지원',
}

export const FEATURES: Feature[] = [
  // ── 데이터 찾기 ───────────────────────────────────────────────────────
  { id: 'search.keyword', label: '키워드검색 (조건 필터)', task: 'C1', status: 'ready', screen: '/search',
    note: '제목·설명·키워드 부분 일치 + 유형·분류·기관·등록일 필터' },
  { id: 'search.hybrid', label: '문장검색 (하이브리드 RRF)', task: 'C1', status: 'ready', screen: '/search',
    note: '벡터 + 형태소 키워드 두 채널을 RRF로 결합. 채널별 순위와 최희귀어를 함께 보여 준다' },
  { id: 'search.content', label: '콘텐츠검색 (영상·기사·글)', task: 'C1', status: 'ready', screen: '/search',
    note: '아이템 단위 하이브리드 검색 + 영상 AI 요약' },
  { id: 'search.federated', label: '외부 포털 연합 검색', task: 'C6', status: 'partial', screen: '/search',
    note: 'CKAN 1곳(캐나다 공개데이터 30건)이 같은 색인에 합류. SDMX 등 다중 포털은 목표선' },
  { id: 'search.synonym', label: '동의어·유의어 확장', task: 'C1', status: 'planned', screen: '/search',
    note: 'C1 목표선. 사전이 없다 — "전기차"로 "EV"를 찾지 못한다' },
  { id: 'search.fieldWeight', label: '필드 가중치 조절', task: 'C1', status: 'planned', screen: '/search',
    note: 'C1 목표선. 제목·설명·키워드를 같은 무게로 본다' },
  { id: 'search.structured', label: '정형 데이터 검색', task: 'A3', status: 'planned', screen: '/search',
    note: 'meta_datagokr_file 0건. 저장 형식(vec_role)·임베딩 모델 규약이 와이즈넛 협의 중(D-2)' },
  { id: 'search.autocomplete', label: '검색어 자동완성', task: 'C1', status: 'planned', screen: '/search',
    note: '계획서 명시는 없으나 포털 기본 기능. 질의 기록을 남기지 않아 근거 데이터가 없다' },
  { id: 'search.saved', label: '검색 조건 저장·알림', task: 'D1', status: 'planned', screen: '/search',
    note: '사용자 계정이 있어야 한다(인증 미구현)' },

  // ── 데이터셋 상세 ─────────────────────────────────────────────────────
  { id: 'detail.metadata', label: '21개 표준 메타데이터', task: 'C6', status: 'ready', screen: '/catalog/:id', note: 'dcat_dataset' },
  { id: 'detail.features', label: '데이터 특징 (기술통계·상위 키워드·대표 문장)', task: 'B1', status: 'ready', screen: '/catalog/:id',
    note: '아이템에서 역산한 데이터셋 특징(meta_feature)' },
  { id: 'detail.columnStats', label: '컬럼 통계·결측률·상관분석', task: 'B1', status: 'planned', screen: '/catalog/:id',
    note: 'B1 목표선. 정형 데이터가 들어와야 의미가 있다(A3)' },
  { id: 'detail.topics', label: '토픽 모델링', task: 'B1', status: 'planned', screen: '/catalog/:id', note: 'B1 목표선' },
  { id: 'detail.category', label: '공통 분류 추천', task: 'B1', status: 'ready', screen: '/catalog/:id',
    note: '추천 5개 중 골라 확정(최대 3개, 첫 값이 대표). 76개 분류표 밖 값은 거절. 소비재 분류 부재는 D-1 결정 대기' },
  { id: 'detail.aiMeta', label: 'AI 요약·키워드 (영상)', task: 'A2', status: 'ready', screen: '/catalog/:id',
    note: '추출 요약 3문장 + 키워드 10개. YouTube만' },
  { id: 'detail.aiMetaFull', label: 'AI 개체명·감성·썸네일 분석', task: 'A2', status: 'planned', screen: '/catalog/:id',
    note: 'A2 목표선(§5 전체 필드 + VLM 4종). 외부 LLM 사용 금지(ADR-013)라 로컬 모델 필요 — C7과 연동' },
  { id: 'detail.items', label: '데이터 미리보기 (아이템)', task: 'D1', status: 'ready', screen: '/catalog/:id', note: 'meta_* 상위 행' },
  { id: 'detail.relations', label: '연관 데이터셋 (관계 유형별)', task: 'B2', status: 'ready', screen: '/catalog/:id',
    note: '의미 유사·키워드 유사 2종. 전부 검토 대기(PENDING) 상태' },
  { id: 'detail.trend', label: '시계열 변화 (수집 추이)', task: 'C4', status: 'ready', screen: '/catalog/:id',
    note: '날짜별 신규 아이템·관측 스냅샷 / 선언형은 기간별 시계열. 발견형은 관측일이 짧다' },
  { id: 'detail.collection', label: '수집 정보·실행 이력', task: 'D1', status: 'ready', screen: '/catalog/:id', note: 'data_registry · dcat_provenance' },
  { id: 'detail.jsonld', label: '메타데이터 내려받기 (DCAT JSON-LD)', task: 'C6', status: 'ready', screen: '/catalog/:id',
    note: '2026-11-04 전까지 라우트·함수 두 겹으로 죽어 있던 것을 살렸다' },
  { id: 'detail.package', label: '신뢰 패키지 내려받기 (zip + SHA-256 + 서명)', task: 'C5', status: 'partial', screen: '/catalog/:id',
    note: '서명 zip(manifest + SHA-256 + HMAC) 생성 API 연결됨. 서버에 PACKAGE_SIGNING_KEY가 없어 지금은 사유와 함께 거절한다' },
  { id: 'detail.api', label: 'OpenAPI로 호출하기', task: 'C6', status: 'ready', screen: '/catalog/:id', note: '/docs' },
  { id: 'detail.bookmark', label: '관심 데이터셋 담기·구독', task: 'D1', status: 'partial', screen: '/catalog/:id', note: '관심 담기는 동작한다 — 계정이 없어 이 브라우저에만 저장(My Catalog)' },
  { id: 'detail.lineage', label: '리니지 (원본 → 가공 경로)', task: 'C5', status: 'planned', screen: '/catalog/:id', note: 'C5 목표선 — 리니지 자동 수집' },

  // ── 관계 ─────────────────────────────────────────────────────────────
  { id: 'graph.view', label: '관계 지도 (다단계)', task: 'B3', status: 'ready', screen: '/catalog/:id/graph',
    note: '기준 데이터셋에서 2단계까지. 단계 수를 거리로 그린다' },
  { id: 'graph.cluster', label: '군집 탐지·가중치 정규화', task: 'B3', status: 'planned', screen: '/catalog/:id/graph', note: 'B3 목표선' },
  { id: 'graph.join', label: '조인 가능 후보 (컬럼 기반)', task: 'B2', status: 'planned', screen: '/catalog/:id/graph',
    note: 'B2 목표선. 정형 컬럼이 있어야 한다(A3)' },

  // ── 데이터 합치기 ─────────────────────────────────────────────────────
  { id: 'bundle.purpose', label: '활용 목적 → 데이터셋 묶음', task: 'C2', status: 'ready', screen: '/bundle',
    note: '검색 씨앗 + 관계 1-hop 확장, 순위 결합. 묶인 근거를 항목마다 붙인다' },
  { id: 'bundle.package', label: '묶음을 패키지로 내려받기', task: 'C5', status: 'planned', screen: '/bundle', note: 'C5 패키징 API가 먼저 필요' },
  { id: 'bundle.history', label: '사용 이력 반영 추천', task: 'C2', status: 'planned', screen: '/bundle', note: 'C2 목표선. 클릭·조회를 기록하지 않는다' },
  { id: 'bundle.llm', label: 'LLM 목적 해석·질의 확장', task: 'C7', status: 'planned', screen: '/bundle', note: 'C7 미착수 — 로컬 sLLM 없음' },

  // ── 데이터셋 관리 ─────────────────────────────────────────────────────
  { id: 'manage.list', label: '데이터셋 목록 (전체)', task: 'D1', status: 'ready', screen: '/datasets', note: '총괄 관리자 시점' },
  { id: 'manage.registerUnstructured', label: '비정형 데이터셋 등록 (YouTube·뉴스·블로그)', task: 'D1', status: 'ready', screen: '/datasets/new',
    note: 'YouTube·뉴스·블로그. 서버가 URL·@핸들을 채널 ID로 풀고 중복 수집 조건을 경고한다. 등록 직후 pending' },
  { id: 'manage.registerDeclarative', label: '쇼핑·페르소나 인사이트 등록', task: 'D1', status: 'partial', screen: '/datasets/new', note: '쇼핑·페르소나 등록 동작. 카테고리는 ID:이름 직접 입력 — 네이버 쇼핑 카테고리 트리 조회 API 없음' },
  { id: 'manage.registerStructured', label: '정형 데이터셋 등록 (파일 업로드·반자동 매핑)', task: 'A3', status: 'planned', screen: '/datasets/new/structured',
    note: '와이즈넛 영역. 저장 구조 합의 후' },
  { id: 'manage.registerAdapter', label: '새 원천 연결 (어댑터 스펙)', task: 'A1', status: 'partial', screen: '/datasets/new',
    note: 'YAML 스펙만으로 신규 원천 수집 가능(A1). 스펙 편집 화면은 없다' },
  { id: 'manage.edit', label: '메타데이터 수정', task: 'D1', status: 'ready', screen: '/datasets/:id/edit', note: '제목·설명·키워드·수집 주기(P{n}D)·공개 범위·분류. 수집 대상은 바꾸지 않는다(새 데이터셋으로)' },
  { id: 'manage.delete', label: '데이터셋 삭제', task: 'D1', status: 'ready', screen: '/datasets/:id', note: '제목을 다시 쳐야 지워진다. DB 연쇄 삭제 + 오브젝트 스토리지 원본 정리, 수집 이력은 감사 기록으로 남김' },
  { id: 'manage.runNow', label: '지금 수집 실행', task: 'C3', status: 'ready', screen: '/datasets/:id', note: '서버가 자식 프로세스로 수집을 돌린다. 진행 로그를 화면에서 본다. 중복 실행은 막는다' },
  { id: 'manage.schedule', label: '수집 주기 설정', task: 'C4', status: 'ready', screen: '/datasets/:id', note: '수집 주기 변경(수정 화면). 실제 주기 실행은 스케줄러 등록(C4) 뒤' },
  { id: 'manage.visibility', label: '공개 범위 설정', task: 'D1', status: 'partial', screen: '/datasets/:id', note: '공개 범위 값은 바꿀 수 있다. 그 값으로 실제로 가리는 권한 체계는 케이웨어 연계' },

  // ── 현황 ─────────────────────────────────────────────────────────────
  { id: 'status.byCategory', label: '분류별 현황', task: 'D1', status: 'ready', screen: '/status', note: '대분류 7개 + 카테고리 트리맵. 분류가 확정된 데이터셋만 센다' },
  { id: 'status.byPlatform', label: '플랫폼별 연계 현황', task: 'D1', status: 'ready', screen: '/status', note: '원천(source) 기준' },
  { id: 'status.popular', label: '인기 데이터셋 (조회수)', task: 'D1', status: 'planned', screen: '/status',
    note: '조회 기록을 남기지 않는다. 지금은 아이템 많은 순으로 대신한다' },
  { id: 'status.trend', label: '수집량 추이', task: 'C4', status: 'planned', screen: '/status', note: '일자별 집계 API 없음' },

  // ── 운영 관리 ─────────────────────────────────────────────────────────
  { id: 'admin.collection', label: '수집 현황 (단계별 적체·실행 이력)', task: 'D1', status: 'ready', screen: '/admin/collection', note: '와이즈넛 화면1' },
  { id: 'admin.drift', label: '원천 스키마 변화 감지', task: 'C4', status: 'partial', screen: '/admin/collection',
    note: '감지는 동작. 기록 컬럼 마이그레이션 미적용(승인 대기)' },
  { id: 'admin.scheduler', label: '자동 주기 수집 (스케줄러)', task: 'C4', status: 'partial', screen: '/admin/collection',
    note: 'scheduler_tick 작성됨. CronJob 등록이 Docker 빌드에 막혀 있다' },
  { id: 'admin.pipelines', label: '파이프라인 (템플릿·실행)', task: 'C3', status: 'ready', screen: '/admin/pipelines',
    note: '스펙 목록 · 미리 실행(dry-run, DB 미기록) · 실제 실행 · 실행 로그' },
  { id: 'admin.review', label: '관계 검토 (승인·거부)', task: 'B2', status: 'ready', screen: '/admin/review', note: '근거(evidence)를 보고 사람이 확정' },
  { id: 'admin.categoryConfirm', label: '분류 확정', task: 'B1', status: 'partial', screen: '/admin/review', note: '데이터셋 상세에서 추천 중 골라 확정할 수 있다. 분류 체계 자체(소비재 영역 부재)는 D-1 결정 대기' },
  { id: 'admin.wisenutRelations', label: '와이즈넛 관계 모델 결과 수용', task: 'B4', status: 'planned', screen: '/admin/review',
    note: 'JSON 교환 규격 미합의' },
  { id: 'admin.labeling', label: '검색 평가 라벨링', task: 'C1', status: 'ready', screen: '/admin/labeling', note: '393건. C1 완료 판정이 여기 막혀 있다' },
  { id: 'admin.evalRun', label: '검색 성능 측정 (Recall·MRR·nDCG)', task: 'C1', status: 'ready', screen: '/admin/labeling',
    note: '평가셋으로 검색 설정별 Recall·MRR·nDCG를 서버에서 측정. 주제형 라벨이 채워질수록 의미가 생긴다' },
  { id: 'admin.federation', label: '외부 포털 연합 관리', task: 'C6', status: 'ready', screen: '/admin/integrations', note: 'CKAN 포털에서 메타데이터를 다시 받아 오기 + 실행 로그. 포털 추가 화면은 없다' },
  { id: 'admin.llm', label: '외부 모듈 연계 (sLLM 어댑터)', task: 'C7', status: 'planned', screen: '/admin/integrations', note: 'C7 미착수' },
  { id: 'admin.quality', label: '품질·거버넌스 지표', task: 'D1', status: 'planned', screen: '/admin/quality', note: 'D1 목표선' },
  { id: 'admin.deploy', label: '실증 환경 배포·모니터링', task: 'D2', status: 'planned', screen: '/admin/quality', note: 'D2. Docker 빌드 미검증' },

  // ── 참고 포털(모비젠 DATA CATALOG)에서 가져온 기능 ──────────────────────
  { id: 'search.categoryTree', label: '카테고리 트리 (검색 필터)', task: 'C1', status: 'ready', screen: '/search',
    note: '대분류 → 중분류, 건수 표시. 건수 0인 중분류는 숨김' },
  { id: 'search.treemap', label: '카테고리 트리맵', task: 'C1', status: 'ready', screen: '/search/category', note: '면적 = 데이터셋 수, 대분류에서 중분류로 내려간다' },
  { id: 'search.popular', label: '인기 검색어', task: 'C1', status: 'planned', screen: '/', note: '검색 기록을 남기지 않는다 — 지금은 실제 데이터에서 고른 예시 검색어' },
  { id: 'catalog.standard', label: '카탈로그 표준 용어', task: 'D1', status: 'planned', screen: '/search/standard',
    note: '표준 용어·도메인 사전 백엔드 없음. 정형 컬럼 표준화(와이즈넛 dcat_dataset_attr)와 함께 정한다' },
  { id: 'support.notice', label: '공지사항', task: 'D2', status: 'planned', screen: '/support/notice', note: '게시판 백엔드 없음' },
  { id: 'support.faq', label: 'FAQ', task: 'D2', status: 'planned', screen: '/support/help', note: '게시판 백엔드 없음' },
  { id: 'support.request', label: '데이터 요청 (신청·처리 상태)', task: 'D1', status: 'planned', screen: '/support/request',
    note: '요청 → 검토 → 등록 흐름과 저장소가 없다. 등록 API는 있으므로 요청 승인 시 연결할 수 있다' },
  { id: 'share.board', label: '데이터 활용 사례', task: 'D2', status: 'planned', screen: '/support/share', note: '실증(D2) 결과가 쌓이면 채운다' },
  { id: 'my.requests', label: '내 데이터 요청 내역', task: 'D1', status: 'planned', screen: '/mypage', note: '데이터 요청 기능과 계정이 먼저' },
  { id: 'my.reviews', label: '리뷰 데이터', task: 'D1', status: 'planned', screen: '/mypage', note: '리뷰 저장소·계정 없음' },
  { id: 'my.extracted', label: '데이터 추출(내려받기) 내역', task: 'C5', status: 'planned', screen: '/mypage', note: '내려받기 기록을 남기지 않는다' },

  // ── 공통 ─────────────────────────────────────────────────────────────
  { id: 'common.recent', label: '최근 본 데이터셋', task: 'D1', status: 'ready', screen: '/search', note: '이 브라우저에만 저장' },
  { id: 'common.auth', label: '로그인·권한', task: 'D1', status: 'planned', screen: '전체', note: '지금은 총괄 관리자 시점. 권한 체계는 케이웨어 연계' },
  { id: 'common.board', label: '공지사항·문의사항', task: 'D2', status: 'planned', screen: '/board', note: '공지사항·FAQ·활용 사례 — 게시판 백엔드 없음' },
  { id: 'common.mypage', label: '마이페이지 (관심·내 등록)', task: 'D1', status: 'partial', screen: '/mypage', note: 'My Catalog — 최근 본·관심 데이터는 동작(이 브라우저 저장). 요청·리뷰·추출 내역은 계정이 먼저' },
]

const BY_ID = new Map(FEATURES.map((f) => [f.id, f]))
export const feature = (id: string): Feature | undefined => BY_ID.get(id)

export const STATUS_LABEL: Record<FeatureStatus, string> = {
  ready: '구현됨',
  partial: '일부 구현',
  planned: '미구현',
}
