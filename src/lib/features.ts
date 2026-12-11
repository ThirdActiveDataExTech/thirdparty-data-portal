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
  /** 연구계획서상 담당 기관. 비우면 모비젠 */
  org?: string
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
  // ── 모비젠이 RFP에 추가 제안한 과업 (연구계획서 〈RFP 대비 제안항목〉) ──
  //    번호는 계획서 원번호(⑥~⑧). 위·변조 방지는 추가 항목이 아니라 ③의 세부 항목이라 C5에 둔다
  M6: '분석·시각화 도구 연계 (IRIS VDAP 등)',
  M7: 'GPT 스토어·허깅페이스·sLLM 연동',
  M8: '데이터 허브 오픈 API (이종 도메인 메타 확장)',
  // ── 와이즈넛 (공동1) ──
  W1: '액티브 메타데이터 구조·카탈로그 (와이즈넛)',
  W2: 'AI 기반 데이터 관계 생성 (와이즈넛)',
  W3: '메타데이터 검증·평가 자동화 (와이즈넛)',
  // ── 케이웨어 (공동2) ──
  K1: '사용자 기반 액티브 메타데이터 (케이웨어)',
  K2: '관계 분석·자동 탐색·시각화 (케이웨어)',
  K3: '데이터 적합성 검증·공유 (케이웨어)',
  K4: '엔터프라이즈 데이터허브·운영 (케이웨어)',
  // ── 공통 ──
  ADM: '관리자 포털 (참고: 모비젠 DATA CATALOG)',
  EXP: '표준·사용성·확산 (CCCR) / 실증 (SBSi·연세의료원)',
  WEB: '웹 포털 기본 기능',
}

export const ORGS = ['모비젠', '와이즈넛', '케이웨어', 'CCCR', 'SBSi', '연세의료원'] as const

export const FEATURES: Feature[] = [
  // ── 데이터 찾기 ───────────────────────────────────────────────────────
  { id: 'search.keyword', label: '키워드검색 (조건 필터)', task: 'C1', status: 'ready', screen: '/search',
    note: '제목·설명·키워드 부분 일치로 찾고, 유형·분류·기관·등록일로 필터링할 수 있습니다' },
  { id: 'search.hybrid', label: '문장검색 (하이브리드 RRF)', task: 'C1', status: 'ready', screen: '/search',
    note: '벡터 + 형태소 키워드 두 채널을 RRF로 결합합니다. 채널별 순위와 최희귀어를 함께 보여 줍니다' },
  { id: 'search.content', label: '콘텐츠검색 (영상·기사·글)', task: 'C1', status: 'ready', screen: '/search',
    note: '아이템 단위 하이브리드 검색과 영상 AI 요약을 제공합니다' },
  { id: 'search.federated', label: '외부 포털 연합 검색 (CKAN·SDMX)', task: 'C6', status: 'partial', screen: '/admin/integrations',
    note: 'CKAN(캐나다 공개데이터)은 같은 색인에 합류했습니다. SDMX 통계표 수집·적재는 와이즈넛이 맡으며(연계 예정), 적재되면 통합 검색에 함께 나옵니다' },
  { id: 'search.synonym', label: '동의어·유의어 확장', task: 'C1', status: 'ready', screen: '/search',
    note: '동의어 사전(configs/synonyms.yaml)으로 "전기차"를 찾으면 "EV"도 키워드 검색에 더합니다. 사전 관리 화면은 아직입니다' },
  { id: 'search.fieldWeight', label: '필드 가중치 조절', task: 'C1', status: 'partial', screen: '/search',
    note: '제목 일치 가중치를 API(title_weight)로 조절할 수 있습니다. 영상 평가셋에서 순위를 떨어뜨려 기본은 끕니다' },
  { id: 'search.structured', label: '정형 데이터 검색', task: 'A3', status: 'planned', screen: '/search',
    note: 'meta_datagokr_file 0건입니다. 저장 형식(vec_role)·임베딩 모델 규약을 와이즈넛과 협의 중입니다(D-2)' },
  { id: 'search.autocomplete', label: '검색어 자동완성', task: 'C1', status: 'ready', screen: '/search',
    note: '볼 수 있는 데이터셋의 제목·키워드에서 고릅니다. 검색어를 저장하지 않으므로 검색 기록 기반 추천은 하지 않습니다' },
  { id: 'search.saved', label: '검색 조건 저장·알림', task: 'D1', status: 'planned', screen: '/search',
    note: '시제품 로그인은 있으나 검색 조건·알림을 사용자별로 저장하는 서버 기능이 없습니다. 정식 계정은 케이웨어(K4) 통합 인증과 연계합니다' },

  // ── 데이터셋 상세 ─────────────────────────────────────────────────────
  { id: 'detail.metadata', label: '21개 표준 메타데이터', task: 'C6', status: 'ready', screen: '/catalog/:id', note: 'dcat_dataset' },
  { id: 'detail.features', label: '데이터 특징 (기술통계·상위 키워드·대표 문장)', task: 'B1', status: 'ready', screen: '/catalog/:id',
    note: '아이템에서 역산한 데이터셋 특징(meta_feature)을 보여 줍니다' },
  { id: 'detail.columnStats', label: '컬럼 통계·결측률·상관분석', task: 'B1', status: 'planned', screen: '/catalog/:id',
    note: 'B1 목표선입니다. 정형 데이터가 들어와야 의미가 있습니다(A3)' },
  { id: 'detail.topics', label: '토픽 모델링', task: 'B1', status: 'planned', screen: '/catalog/:id', note: 'B1 목표선입니다' },
  { id: 'detail.category', label: '공통 분류 추천', task: 'B1', status: 'ready', screen: '/catalog/:id',
    note: '추천 5개 중에서 골라 확정합니다(최대 3개, 첫 값이 대표). 76개 분류표 밖의 값은 거절합니다. 소비재 분류 부재는 D-1 결정 대기 중입니다' },
  { id: 'detail.aiMeta', label: 'AI 요약·키워드 (영상)', task: 'A2', status: 'ready', screen: '/catalog/:id',
    note: '추출 요약 3문장과 키워드 10개를 제공합니다. YouTube만 지원합니다' },
  { id: 'detail.aiMetaFull', label: 'AI 개체명·감성·썸네일 분석', task: 'A2', status: 'planned', screen: '/catalog/:id',
    note: 'A2 목표선입니다(§5 전체 필드 + VLM 4종). 외부 LLM 사용 금지(ADR-013)로 로컬 모델이 필요하며, C7과 연동합니다' },
  { id: 'detail.items', label: '데이터 미리보기 (아이템)', task: 'D1', status: 'ready', screen: '/catalog/:id', note: 'meta_* 테이블의 상위 행을 보여 줍니다' },
  { id: 'detail.relations', label: '연관 데이터셋 (관계 유형별)', task: 'B2', status: 'ready', screen: '/catalog/:id',
    note: '의미 유사·키워드 유사 2종입니다. 모두 검토 대기(PENDING) 상태입니다' },
  { id: 'detail.trend', label: '시계열 변화 (수집 추이)', task: 'C4', status: 'ready', screen: '/catalog/:id',
    note: '발견형은 날짜별 신규 아이템·관측 스냅샷을, 선언형은 기간별 시계열을 보여 줍니다. 발견형은 아직 관측 기간이 짧습니다' },
  { id: 'detail.collection', label: '수집 정보·실행 이력', task: 'D1', status: 'ready', screen: '/catalog/:id', note: 'data_registry · dcat_provenance' },
  { id: 'detail.jsonld', label: '메타데이터 내려받기 (DCAT JSON-LD)', task: 'C6', status: 'ready', screen: '/catalog/:id',
    note: '라우트·함수 두 곳의 문제로 동작하지 않던 기능을 2026-11-04에 복구했습니다' },
  { id: 'detail.package', label: '신뢰 패키지 내려받기 (zip + SHA-256 + 서명)', task: 'C5', status: 'ready', screen: '/catalog/:id',
    note: '공개키 서명(Ed25519)·손상 복원 정보·수집 이력·데이터 점검·열별 기술통계(숫자: 최솟값·최댓값·평균·표준편차, 문자: 글자 수)를 담은 패키지를 만듭니다. 검증 화면(/verify)에서 기술통계를 볼 수 있습니다. 데이터 내용이 바뀌면 데이터 버전이 올라가고, 패키지(형식 1.2)에 직전 버전과의 연결(내용 해시)과 변경 요약이 서명과 함께 담깁니다. 상세 화면 "버전 이력" 탭에서 버전 목록과 두 버전 비교를 볼 수 있습니다(이력 테이블은 2026-12-11 운영 DB에 적용). 비밀값(비밀번호·API 키·토큰·인증 쿼리가 붙은 URL 등)으로 보이는 항목이 있으면 패키지를 만들지 않고 위치만 알립니다. 서버 서명 키(Ed25519)는 배포에 적용되어 있습니다(2026-12-11 확인). 공개키는 /v1/packaging/public-key에서 받습니다' },
  { id: 'detail.hfExport', label: '허깅페이스 형식 내려받기 (Parquet + 데이터셋 카드)', task: 'M7', status: 'ready', screen: '/catalog/:id',
    note: '전체 공개이면서 원천 라이선스가 재배포를 허용하는 데이터만 내려받을 수 있습니다(결정 7). 안 되는 데이터는 사유를 보여 줍니다. 허브 업로드는 하지 않습니다' },
  { id: 'detail.api', label: 'OpenAPI로 호출하기', task: 'C6', status: 'ready', screen: '/catalog/:id', note: '/docs' },
  { id: 'detail.bookmark', label: '관심 데이터셋 담기·구독', task: 'D1', status: 'partial', screen: '/catalog/:id', note: '관심 담기는 동작합니다. 서버 저장소가 없어 이 브라우저에만 저장됩니다(My Catalog)' },
  { id: 'detail.lineage', label: '리니지 (원본 → 가공 경로)', task: 'C5', status: 'ready', screen: '/catalog/:id', note: '수집 정보 탭에서 원천·수집·저장·가공·제공 단계와 최근 수집 실행을 보여 줍니다' },

  // ── 관계 ─────────────────────────────────────────────────────────────
  { id: 'graph.view', label: '관계 지도 (다단계)', task: 'B3', status: 'ready', screen: '/catalog/:id/graph',
    note: '기준 데이터셋에서 2단계까지 보여 줍니다. 단계 수를 거리로 그립니다' },
  { id: 'graph.cluster', label: '군집 탐지·가중치 정규화', task: 'B3', status: 'planned', screen: '/catalog/:id/graph', note: 'B3 목표선입니다' },
  { id: 'graph.join', label: '조인 가능 후보 (컬럼 기반)', task: 'B2', status: 'planned', screen: '/catalog/:id/graph',
    note: 'B2 목표선입니다. 정형 컬럼이 있어야 합니다(A3)' },

  // ── 데이터 합치기 ─────────────────────────────────────────────────────
  { id: 'bundle.purpose', label: '활용 목적 → 데이터셋 묶음', task: 'C2', status: 'ready', screen: '/bundle',
    note: '검색 씨앗과 관계 1-hop 확장 결과를 순위 결합합니다. 묶인 근거를 항목마다 붙입니다' },
  { id: 'bundle.package', label: '묶음을 패키지로 내려받기', task: 'C5', status: 'ready', screen: '/bundle', note: '묶음의 데이터셋(최대 20개)을 서명된 신뢰 패키지 하나로 내려받습니다' },
  { id: 'bundle.history', label: '사용 이력 반영 추천', task: 'C2', status: 'ready', screen: '/bundle', note: '씨앗 데이터를 본 사람들이 함께 본 데이터를 묶음에 넣고 근거를 보여 줍니다(서로 다른 사람 2명 이상일 때만). 상세 화면에도 "함께 본 데이터"가 나옵니다' },
  { id: 'bundle.llm', label: 'LLM 목적 해석·질의 확장', task: 'C7', status: 'planned', screen: '/bundle', note: 'C7 미착수입니다. 로컬 sLLM이 없습니다' },

  // ── 데이터셋 관리 ─────────────────────────────────────────────────────
  { id: 'manage.list', label: '데이터셋 목록 (전체)', task: 'D1', status: 'ready', screen: '/admin/datasets', note: '총괄 관리자 시점의 전체 목록입니다' },
  { id: 'manage.registerUnstructured', label: '비정형 데이터셋 등록 (YouTube·뉴스·블로그)', task: 'D1', status: 'ready', screen: '/admin/datasets/new',
    note: 'YouTube·뉴스·블로그를 등록합니다. 서버가 URL·@핸들을 채널 ID로 변환하고 중복 수집 조건을 경고합니다. 등록 직후 상태는 pending입니다' },
  { id: 'manage.registerDeclarative', label: '쇼핑·페르소나 인사이트 등록', task: 'D1', status: 'partial', screen: '/admin/datasets/new', note: '쇼핑·페르소나 등록은 동작합니다. 네이버 쇼핑 카테고리 트리 조회 API가 없어 카테고리는 ID:이름으로 직접 입력합니다' },
  { id: 'manage.registerStructured', label: '정형 1st party 업로드 (메타데이터 JSON + 원본 파일)', task: 'A3', status: 'ready', screen: '/admin/datasets/new/structured',
    note: '원본은 오브젝트 스토리지에, 메타데이터는 초안(dcat_dataset_draft, PENDING)으로 저장합니다. 같은 조합은 다시 업로드할 수 없습니다. 매핑 대기 중에는 취소할 수 있습니다' },
  { id: 'manage.structuredMapping', label: '정형 메타데이터 파싱·표준 매핑 → 카탈로그 등재', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/admin/datasets/new/structured',
    note: '와이즈넛 알고리즘이 PENDING 초안을 가져가 매핑합니다. 포털은 진행 상태를 보여 줍니다' },
  { id: 'manage.registerAdapter', label: '새 원천 연결 (어댑터 스펙)', task: 'A1', status: 'partial', screen: '/admin/datasets/new',
    note: 'YAML 스펙만으로 신규 원천을 수집할 수 있습니다(A1). 스펙 편집 화면은 없습니다' },
  { id: 'manage.edit', label: '메타데이터 수정', task: 'D1', status: 'ready', screen: '/admin/datasets/:id/edit', note: '제목·설명·키워드·수집 주기(P{n}D)·공개 범위·분류를 수정합니다. 수집 대상은 바꿀 수 없습니다(새 데이터셋으로 등록)' },
  { id: 'manage.delete', label: '데이터셋 삭제', task: 'D1', status: 'ready', screen: '/admin/datasets/:id', note: '제목을 다시 입력해야 삭제됩니다. DB 연쇄 삭제와 오브젝트 스토리지 원본 정리를 수행하고, 수집 이력은 감사 기록으로 남깁니다' },
  { id: 'manage.runNow', label: '지금 수집 실행', task: 'C3', status: 'ready', screen: '/admin/datasets/:id', note: '서버가 자식 프로세스로 수집을 실행합니다. 진행 로그를 화면에서 확인할 수 있습니다. 중복 실행은 막습니다' },
  { id: 'manage.schedule', label: '수집 주기 설정', task: 'C4', status: 'ready', screen: '/admin/datasets/:id', note: '수정 화면에서 수집 주기를 변경합니다. 주기 실행을 맡는 스케줄러(scheduler_tick CronJob)는 배포·시험 실행을 마쳤고, 운영 방침 결정 전까지 일시 중지 상태입니다' },
  { id: 'manage.visibility', label: '공개 범위 설정', task: 'D1', status: 'partial', screen: '/admin/datasets/:id', note: '공개 범위(PUBLIC/ORG/PRIVATE) 값 변경과 목록·검색·상세의 실제 노출 제한이 시제품 로그인 기준으로 동작합니다. 정식 권한 체계는 케이웨어(K4) 연계로 제공합니다' },

  // ── 현황 ─────────────────────────────────────────────────────────────
  { id: 'status.byCategory', label: '분류별 현황', task: 'D1', status: 'ready', screen: '/status', note: '대분류 7개와 카테고리 트리맵을 보여 줍니다. 분류가 확정된 데이터셋만 집계합니다' },
  { id: 'status.byPlatform', label: '플랫폼별 연계 현황', task: 'D1', status: 'ready', screen: '/status', note: '원천(source) 기준으로 집계합니다' },
  { id: 'status.popular', label: '인기 데이터셋 (조회수)', task: 'D1', status: 'planned', screen: '/status',
    note: '활용 기록(조회)을 바탕으로 홈의 \'많이 본 데이터\'에 먼저 보여 줍니다. 현황 화면에는 아직 연결하지 않았습니다' },
  { id: 'status.trend', label: '수집량 추이', task: 'C4', status: 'planned', screen: '/status', note: '일자별 집계 API가 없습니다' },

  // ── 운영 관리 ─────────────────────────────────────────────────────────
  { id: 'admin.errors', label: '수집 오류 — 전 기관 실패·지연·업로드 실패', task: 'D1', status: 'ready', screen: '/admin/errors',
    note: '기관·원천 구분 없이 보여 줍니다. 정형(와이즈넛)도 같은 운영 테이블을 쓰므로 함께 표시됩니다' },
  { id: 'admin.collection', label: '수집 현황 (단계별 적체·실행 이력)', task: 'D1', status: 'ready', screen: '/admin/collection', note: '와이즈넛 화면1에 해당합니다' },
  { id: 'admin.drift', label: '원천 스키마 변화 감지', task: 'C4', status: 'partial', screen: '/admin/collection',
    note: '감지는 동작합니다. 선언형 파이프라인은 식별자·충돌 키·필수 컬럼의 원천 경로가 깨지면 그 회차를 적재하지 않습니다. 기록 컬럼 마이그레이션은 아직 적용하지 않았습니다(승인 대기)' },
  { id: 'admin.scheduler', label: '자동 주기 수집 (스케줄러)', task: 'C4', status: 'partial', screen: '/admin/collection',
    note: 'scheduler_tick CronJob을 배포하고 시험 실행까지 마쳤습니다. 운영 방침 결정 전까지 일시 중지 상태입니다' },
  { id: 'admin.pipelines', label: '파이프라인 (템플릿·실행)', task: 'C3', status: 'ready', screen: '/admin/pipelines',
    note: '스펙 목록, 미리 실행(dry-run, DB 미기록), 실제 실행, 실행 로그를 제공합니다' },
  { id: 'admin.review', label: '관계 검토 (승인·거부)', task: 'B2', status: 'ready', screen: '/admin/review', note: '근거(evidence)를 보고 사람이 확정합니다' },
  { id: 'admin.categoryConfirm', label: '분류 확정', task: 'B1', status: 'partial', screen: '/admin/review', note: '데이터셋 상세에서 추천 분류 중 골라 확정할 수 있습니다. 분류 체계 자체(소비재 영역 부재)는 D-1 결정 대기 중입니다' },
  { id: 'admin.wisenutRelations', label: '와이즈넛 관계 모델 결과 수용', task: 'B4', status: 'planned', screen: '/admin/review',
    note: 'JSON 교환 규격이 아직 합의되지 않았습니다' },
  { id: 'admin.labeling', label: '검색 평가 라벨링', task: 'C1', status: 'ready', screen: '/admin/labeling', note: '393건입니다. 라벨링이 끝나야 C1 완료를 판정할 수 있습니다' },
  { id: 'admin.evalRun', label: '검색 성능 측정 (Recall·MRR·nDCG)', task: 'C1', status: 'ready', screen: '/admin/labeling',
    note: '평가셋으로 검색 설정별 Recall·MRR·nDCG를 서버에서 측정합니다. 주제형 라벨이 채워질수록 측정 결과의 의미가 커집니다' },
  { id: 'admin.federation', label: '외부 포털 연합 관리', task: 'C6', status: 'ready', screen: '/admin/integrations', note: 'CKAN 포털에서 메타데이터를 다시 받아 오고 실행 로그를 확인합니다. 포털 추가 화면은 없습니다' },
  { id: 'admin.quality', label: '품질·거버넌스 지표', task: 'D1', status: 'planned', screen: '/admin/quality', note: 'D1 목표선입니다' },
  { id: 'admin.deploy', label: '실증 환경 배포·모니터링', task: 'D2', status: 'planned', screen: '/admin/quality', note: 'D2 과업입니다. 수집 CronJob용 이미지 빌드와 배포는 확인했습니다. 실증 환경 모니터링은 아직 없습니다' },

  // ── 참고 포털(모비젠 DATA CATALOG)에서 가져온 기능 ──────────────────────
  { id: 'search.categoryTree', label: '카테고리 트리 (검색 필터)', task: 'C1', status: 'ready', screen: '/search',
    note: '대분류 → 중분류 순으로 건수를 함께 표시합니다. 건수가 0인 중분류는 숨깁니다' },
  { id: 'search.treemap', label: '카테고리 트리맵', task: 'C1', status: 'ready', screen: '/search/category', note: '면적은 데이터셋 수를 나타내며, 대분류에서 중분류로 내려갈 수 있습니다' },
  { id: 'search.popular', label: '인기 검색어', task: 'C1', status: 'planned', screen: '/', note: '개인정보 안내에 따라 검색어를 저장하지 않아 만들지 않았습니다. 지금은 실제 데이터에서 고른 예시 검색어를 보여 줍니다' },
  { id: 'catalog.standard', label: '카탈로그 표준 용어', task: 'D1', status: 'planned', screen: '/search/standard',
    note: '표준 용어·도메인 사전 백엔드가 없습니다. 정형 컬럼 표준화(와이즈넛 dcat_dataset_attr)와 함께 정합니다' },
  { id: 'support.notice', label: '공지사항', task: 'D2', status: 'planned', screen: '/support/notice', note: '게시판 백엔드가 없습니다' },
  { id: 'support.faq', label: 'FAQ', task: 'D2', status: 'planned', screen: '/support/help', note: '게시판 백엔드가 없습니다' },
  { id: 'support.request', label: '데이터 요청 (신청·처리 상태)', task: 'D1', status: 'planned', screen: '/support/request',
    note: '요청 → 검토 → 등록 흐름과 저장소가 없습니다. 등록 API는 있으므로 요청 승인 시 연결할 수 있습니다' },
  { id: 'share.board', label: '데이터 활용 사례', task: 'D2', status: 'planned', screen: '/support/share', note: '실증(D2) 결과가 쌓이면 채웁니다' },
  { id: 'my.requests', label: '내 데이터 요청 내역', task: 'D1', status: 'planned', screen: '/mypage', note: '데이터 요청 기능과 사용자별 요청 저장소가 먼저 필요합니다' },
  { id: 'my.reviews', label: '리뷰 데이터', task: 'D1', status: 'planned', screen: '/mypage', note: '리뷰 저장소가 없습니다' },
  { id: 'my.extracted', label: '데이터 추출(내려받기) 내역', task: 'C5', status: 'ready', screen: '/mypage', note: '마이페이지 내려받기 내역 탭에서 최근 90일 내려받은 데이터를 봅니다(로그인 계정 기준)' },


  // ════ 연구계획서 기준 재검토에서 추가 (2026-11-05) ════════════════════════════
  // ── 모비젠 RFP 추가 제안 ──
  { id: 'm5.tamper', label: '위·변조·임의 변경 방지 (무결성 검증)', task: 'C5', status: 'partial', screen: '/catalog/:id',
    note: '계획서 ③의 세부 항목입니다. 패키지 공개키 서명·체크섬·손상 블록 복원·암호화와 포털 검증 화면(/verify)이 있습니다. 원본·메타데이터 변경 감시는 없습니다' },
  { id: 'm6.vdap', label: 'IRIS VDAP 등 분석·시각화 도구로 보내기', task: 'M6', status: 'planned', screen: '/catalog/:id',
    note: 'RFP 추가 제안 ⑥입니다. 연계 규격이 정해지지 않았습니다' },
  { id: 'm7.hub', label: 'GPT 스토어·허깅페이스 연동', task: 'M7', status: 'partial', screen: '/admin/integrations', note: 'RFP 추가 제안 ⑦입니다. 허깅페이스 형식 내려받기(반출 판정 포함)는 구현했고, 허브 업로드와 GPT 스토어 연동은 아직입니다' },
  { id: 'm7.sllm', label: 'sLLM 연동 (요약·질의 해석)', task: 'C7', status: 'partial', screen: '/admin/integrations',
    note: '외부 모듈 어댑터(OpenAI 호환·기존 시스템 HTTP·내장 추출 요약)와 관리 화면이 있습니다. 사내 sLLM 서버가 아직 없어 내장 추출 요약으로 대신합니다(ADR-013)' },
  { id: 'm8.datahub', label: '데이터 허브 오픈 API (이종 도메인 메타 확장)', task: 'M8', status: 'partial', screen: '/docs',
    note: 'RFP 추가 제안 ⑧입니다. 카탈로그·검색 OpenAPI는 있습니다. 인증·쿼터·사용 통계는 없습니다' },
  { id: 'a1.agent', label: '데이터 수집 에이전트 모듈', task: 'A1', status: 'partial', screen: '/admin/pipelines',
    note: '격리된 현장에서 파일·API를 수집해 서명된 번들로 만들고, 포털이 서명을 확인해 반입합니다(연계 관리 화면). 저작권 등록용 모듈은 별도 저장소에 있습니다' },
  { id: 'a2.video9', label: '영상 메타데이터 추출 9필드 (언어·객체·자막·음악 등)', task: 'A2', status: 'partial', screen: '/catalog/:id',
    note: '성능평가 ③에서 9/9 통과했습니다(평균 0.955). 파이프라인·포털에는 아직 연결되지 않았습니다' },

  // ── 와이즈넛 ──
  { id: 'w1.catalog', label: '정형 데이터 카탈로그 (data.go.kr·KOSIS)', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/search',
    note: 'meta_datagokr_file 0건입니다. 저장 구조·임베딩 규약을 협의 중입니다(D-2)' },
  { id: 'w1.mapping', label: '등재 검토 — 반자동 매핑 확인·중복 판정·병합', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/admin/review',
    note: '와이즈넛 설계 초안 화면2입니다. dcat_dataset_draft와 외부 식별자로 판정합니다' },
  { id: 'w1.attr', label: '데이터셋 현황 메타데이터 17종 필터 (dcat_dataset_attr)', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/search',
    note: '정형 고유 항목(통계명·집계 단위 등)으로, 검색 필터의 원본이 됩니다' },
  { id: 'w1.fileTime', label: '파일 시점 선택·시점 간 비교', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/catalog/:id',
    note: '와이즈넛 화면4입니다. 연도별 분할 파일(TIMESERIES_SUCCESSOR)을 다룹니다' },
  { id: 'w1.groupResults', label: '검색 결과를 관계로 묶어 제시 (동종 판본 접기·취합본 우선)', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/search',
    note: '와이즈넛 화면3입니다. SAME_KIND 관계가 있어야 합니다' },
  { id: 'w2.lmRelation', label: '언어모델·GNN 기반 관계 생성', task: 'W2', org: '와이즈넛', status: 'planned', screen: '/admin/review',
    note: '결과 수용 규격(B4)이 아직 합의되지 않았습니다' },
  { id: 'w2.typedRelations', label: '정형 관계 6종 (속성 보완·집계 맥락·인접·동종·시계열·컬럼명 유사)', task: 'W2', org: '와이즈넛', status: 'planned', screen: '/catalog/:id/graph',
    note: 'relation_type_registry에 정의만 있습니다. 정형 데이터가 먼저 필요합니다' },
  { id: 'w3.verify', label: '액티브 메타데이터 검증·평가 자동화', task: 'W3', org: '와이즈넛', status: 'planned', screen: '/admin/quality', note: '4차년도 과업입니다' },
  { id: 'w1.mlCatalog', label: '머신러닝 기반 데이터 카탈로그 고도화', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/search', note: '4차년도 과업입니다' },
  { id: 'w1.docExtract', label: '문서(PDF) 메타데이터 자동 추출 — 9종 항목', task: 'W1', org: '와이즈넛', status: 'planned', screen: '/admin/datasets/new',
    note: '정형 등록의 메타데이터 파일 업로드와 연결됩니다' },

  // ── 케이웨어 ──
  { id: 'k1.userMeta', label: '사용자 확장 메타데이터 — 주석·활용 사례·관련 문서·라벨', task: 'K1', org: '케이웨어', status: 'planned', screen: '/catalog/:id',
    note: '2~4차년도 과업입니다. 사용자가 탐색한 데이터에 직접 메타데이터를 더합니다. 정식 계정·권한은 케이웨어(K4) 통합 인증과 함께 갖춥니다' },
  { id: 'k1.history', label: '메타데이터 편집·변경 이력', task: 'K1', org: '케이웨어', status: 'partial', screen: '/catalog/:id',
    note: '1차년도 SW "메타데이터 변경이력 관리 모듈"입니다. 수집 이력(provenance)과 원천 스키마 변화는 기록합니다. 사람이 수정한 이력은 남기지 않습니다' },
  { id: 'k1.policy', label: '사용자 정책 기반 메타데이터 속성 분류 (연관성·접근성·보안)', task: 'K1', org: '케이웨어', status: 'planned', screen: '/admin/quality', note: '' },
  { id: 'k2.recommend', label: '개인화된 데이터 관계 추천', task: 'K2', org: '케이웨어', status: 'planned', screen: '/catalog/:id', note: '사용 이력이 필요합니다(C2 목표선과 같은 전제)' },
  { id: 'k2.userGraph', label: '사용자별 지식그래프 구성·공유', task: 'K2', org: '케이웨어', status: 'planned', screen: '/catalog/:id/graph',
    note: '2차년도 SW "사용자 기반 지식그래프 시각화 모듈"입니다' },
  { id: 'k2.dashboard', label: '특징·관계 분석 고급 시각화 대시보드', task: 'K2', org: '케이웨어', status: 'partial', screen: '/status',
    note: '현황·트리맵·관계 지도·특징 탭이 기본형입니다. ECharts/D3 대시보드는 목표선입니다' },
  { id: 'k3.suitability', label: '데이터 적합성 검증 — 평가 매트릭스 점수·결과 저장', task: 'K3', org: '케이웨어', status: 'planned', screen: '/catalog/:id',
    note: '3차년도 "메타데이터 적합성 평가 매트릭스 스코어 시각화"입니다' },
  { id: 'k3.feedback', label: '사용자 품질 피드백 (리뷰·추천 → 적합성 점수 반영)', task: 'K3', org: '케이웨어', status: 'planned', screen: '/catalog/:id',
    note: '4차년도 과업입니다. 참고 포털의 사용자 리뷰·추천과 같은 자리입니다' },
  { id: 'k3.share', label: '데이터 공유 (기관·사용자 간)', task: 'K3', org: '케이웨어', status: 'planned', screen: '/catalog/:id', note: '' },
  { id: 'k4.virtual', label: '데이터 가상화 — 원본 위치와 무관한 통합 조회', task: 'K4', org: '케이웨어', status: 'planned', screen: '/catalog/:id',
    note: '사용자별·목적별 능동형 패키징 조회 실증과 연결됩니다' },
  { id: 'k4.auth', label: 'OAuth2 접근 권한 인증', task: 'K4', org: '케이웨어', status: 'planned', screen: '전체', note: '3~4차년도 과업입니다. 현재의 시제품 로그인을 대체합니다' },
  { id: 'k4.monitor', label: '하이브리드 클라우드 운영·모니터링 (클러스터·로그·오토스케일)', task: 'K4', org: '케이웨어', status: 'planned', screen: '/admin/system', note: 'Prometheus 로그·HPA 기반으로 구성합니다' },
  { id: 'k4.legacy', label: '기관 레거시·외부 시스템 연계', task: 'K4', org: '케이웨어', status: 'planned', screen: '/admin/integrations', note: '4차년도 실증 과업입니다' },

  // ── 관리자 포털 (참고: 모비젠 DATA CATALOG) ──
  { id: 'adm.usage', label: '데이터 활용 현황 — 접속자·조회·추출·요청 집계', task: 'ADM', status: 'partial', screen: '/admin/usage',
    note: '조회·내려받기 수, 로그인·비로그인 방문 수, 일별 추이, 많이 활용된 데이터셋을 기간(7·30·90일)별로 보여 줍니다. 기록 테이블 마이그레이션은 승인 대기입니다. 요청 집계는 데이터 요청 기능이 먼저 필요합니다' },
  { id: 'adm.logs', label: '이력 조회 — 로그인·상세조회·다운로드·요청', task: 'ADM', status: 'partial', screen: '/admin/usage', note: '내려받기는 건별 내역(시각·데이터셋·형식·누가)을 관리자 활용 현황에서 봅니다. 로그인·요청 이력은 기록하지 않습니다' },
  { id: 'usage.record', label: '활용 기록 — 상세 조회·내려받기 이벤트 기록', task: 'D1', status: 'partial', screen: '/catalog/:id',
    note: '상세 화면을 열면 조회를, 패키지·JSON-LD를 받으면 서버가 내려받기를 기록합니다. 같은 사람의 30분 내 반복은 한 번으로 셉니다. IP·브라우저 정보·검색어는 남기지 않습니다. 누구인지 모르는 API 직접 호출은 따로 셉니다' },
  { id: 'usage.detailCount', label: '데이터셋별 활용 수 (최근 30일 조회·내려받기)', task: 'D1', status: 'partial', screen: '/catalog/:id',
    note: '상세 화면 머리에 표시합니다. 기록이 없거나 기록 기능이 준비되지 않으면 표시하지 않습니다' },
  { id: 'usage.popular', label: '많이 본 데이터 (최근 30일 조회 순)', task: 'D1', status: 'partial', screen: '/',
    note: '홈 화면에 표시합니다. 볼 수 있는 데이터셋만 나오며, 기록이 없거나 기록 기능이 준비되지 않으면 구역을 숨깁니다' },
  { id: 'adm.users', label: '사용자·권한·메뉴 권한 관리', task: 'ADM', status: 'planned', screen: '/admin/system', note: '지금은 시제품 임시 계정(관리자 1명, 2개 기관 사용자)만 있습니다. 사용자·권한 관리는 케이웨어(K4) 통합 인증과 함께 갖춥니다' },
  { id: 'adm.dataPerm', label: '데이터 권한 조회 (공개 범위 적용)', task: 'ADM', status: 'partial', screen: '/admin/system',
    note: '공개 범위(PUBLIC/ORG/PRIVATE)는 시제품 로그인 기준으로 목록·검색·상세에 적용됩니다. 관리자용 권한 조회 화면은 없으며, 정식 권한 체계는 케이웨어(K4) 연계로 제공합니다' },
  { id: 'adm.mail', label: '메일 템플릿 (요청 처리·알림)', task: 'ADM', status: 'planned', screen: '/admin/system', note: '' },
  { id: 'adm.fusion', label: '데이터 융합 관리', task: 'ADM', status: 'planned', screen: '/admin/quality', note: '참고 포털 기능입니다. 데이터 합치기(C2) 결과를 저장·관리하는 자리입니다' },
  { id: 'adm.synonymReq', label: '동의어 삭제 요청 승인·반려', task: 'ADM', status: 'planned', screen: '/search/synonym', note: '동의어 사전이 먼저 필요합니다' },
  { id: 'adm.board', label: '공지·FAQ·데이터 요청·활용 사례 관리', task: 'ADM', status: 'planned', screen: '/support/notice', note: '게시판 백엔드가 없습니다' },
  { id: 'search.advFilter', label: '상세 필터 — 조건 그룹(AND/OR)·추가 속성 필터', task: 'C1', status: 'planned', screen: '/search',
    note: '참고 포털 기능입니다. 지금은 단일 조건 필터만 지원합니다' },
  { id: 'detail.extract', label: '데이터 추출 — 파일·API로 내려받기', task: 'C5', status: 'ready', screen: '/catalog/:id',
    note: 'JSON-LD·신뢰 패키지·아이템 CSV·묶음 패키지·OpenAPI로 내려받습니다. 내려받기 내역은 마이페이지와 관리자 활용 현황에서 봅니다' },


  // ── 표준·확산·실증 ──
  { id: 'exp.standard', label: '메타데이터 표준·사용성 테스트', task: 'EXP', org: 'CCCR', status: 'planned', screen: '/search/standard', note: '' },
  { id: 'exp.pilot', label: '실증 서비스 (의료·방송 등)', task: 'EXP', org: 'SBSi·연세의료원', status: 'planned', screen: '/support/share',
    note: '연세의료원 임상시험 환자 선정 테스트베드입니다(4차년도)' },


  // ── 웹 포털 기본 기능 ──
  { id: 'web.mobileNav', label: '모바일 메뉴 (반응형 내비게이션)', task: 'WEB', status: 'ready', screen: '전체', note: '좁은 화면에서 햄버거 메뉴를 제공합니다' },
  { id: 'web.sitemap', label: '사이트맵', task: 'WEB', status: 'ready', screen: '/sitemap', note: '메뉴 구조에서 자동 생성합니다' },
  { id: 'web.title', label: '페이지별 브라우저 탭 제목', task: 'WEB', status: 'ready', screen: '전체', note: '' },
  { id: 'web.share', label: '링크 복사·공유', task: 'WEB', status: 'ready', screen: '/catalog/:id', note: '검색 조건도 URL에 담겨 그대로 공유됩니다' },
  { id: 'web.top', label: '맨 위로 이동', task: 'WEB', status: 'ready', screen: '전체', note: '' },
  { id: 'web.notFound', label: '없는 페이지 안내 (404)', task: 'WEB', status: 'ready', screen: '전체', note: '' },
  { id: 'web.terms', label: '이용약관', task: 'WEB', status: 'partial', screen: '/policy/terms',
    note: '시제품 안내만 게시했습니다. 확정 문안은 법무 검토를 거쳐 정식 오픈 전에 게시하며, 임의로 작성하지 않습니다' },
  { id: 'web.privacy', label: '개인정보처리방침', task: 'WEB', status: 'partial', screen: '/policy/privacy',
    note: '시제품 안내만 게시했습니다. 2026-11-11 활용 기록(조회·내려받기) 안내를 추가했습니다. 확정 문안은 법무 검토가 필요하며, 회원가입·1:1 문의로 개인정보를 받기 전에 게시해야 합니다. 공공 포털은 게시가 필수입니다' },
  { id: 'web.dataPolicy', label: '데이터 이용 정책·저작권 안내 (원천 약관)', task: 'WEB', status: 'partial', screen: '/policy/data',
    note: '데이터셋마다 라이선스·이용 제한(rights)을 표시합니다. 포털 전체 이용 정책 문안은 없습니다' },
  { id: 'web.signup', label: '회원가입·비밀번호 찾기', task: 'WEB', status: 'planned', screen: '/login', note: '지금은 시제품 임시 계정만 있습니다. 회원가입·비밀번호 찾기는 케이웨어(K4 OAuth2) 통합 인증과 함께 갖춥니다' },
  { id: 'web.inquiry', label: '1:1 문의 (Q&A)', task: 'WEB', status: 'planned', screen: '/support/inquiry', note: '게시판 백엔드와 정식 계정(K4 연계)이 필요합니다' },
  { id: 'web.apiKey', label: 'API 키 발급·개발자 센터', task: 'WEB', status: 'planned', screen: '/developer', note: 'OpenAPI 문서는 있습니다. 키 발급·쿼터는 C6 목표선입니다' },
  { id: 'web.notify', label: '알림 (요청 처리·데이터 갱신)', task: 'WEB', status: 'planned', screen: '전체', note: '연락처를 갖춘 정식 계정(K4 연계)과 메일 템플릿이 필요합니다' },
  { id: 'web.exportList', label: '목록 내려받기 (CSV)', task: 'WEB', status: 'ready', screen: '/admin/datasets', note: '데이터셋 관리 목록을 CSV로 내려받습니다' },
  { id: 'web.a11y', label: '웹 접근성 (본문 바로가기·키보드 이동)', task: 'WEB', status: 'partial', screen: '전체',
    note: '본문 바로가기를 적용했습니다. 공공 포털이라면 KWCAG 2.2 인증 심사가 별도로 필요합니다' },
  { id: 'web.i18n', label: '다국어 (영문)', task: 'WEB', status: 'planned', screen: '전체', note: '외부 포털 연합분은 영문 데이터입니다' },
  { id: 'web.contact', label: '기관 정보·연락처', task: 'WEB', status: 'planned', screen: '전체', note: '푸터에 넣을 대표 연락처·주소 확정이 필요합니다' },

  // ── 공통 ─────────────────────────────────────────────────────────────
  { id: 'common.recent', label: '최근 본 데이터셋', task: 'D1', status: 'ready', screen: '/search', note: '서버 저장 없이 이 브라우저에만 저장됩니다' },
  { id: 'common.auth', label: '로그인·권한', task: 'D1', status: 'partial', screen: '전체', note: '시제품 로그인(임시 계정: 관리자 1명, 2개 기관 사용자)이 동작하며, 공개 범위에 따른 노출 제한을 적용합니다. 정식 계정·권한은 케이웨어(K4) 통합 인증으로 대체합니다' },
  { id: 'common.mypage', label: '마이페이지 (관심·내 등록)', task: 'D1', status: 'partial', screen: '/mypage', note: 'My Catalog의 최근 본·관심 데이터는 동작합니다(서버 저장 없이 이 브라우저에만 저장). 요청·리뷰·추출 내역은 해당 기능의 서버 저장소가 먼저 필요합니다' },
]

const BY_ID = new Map(FEATURES.map((f) => [f.id, f]))
export const feature = (id: string): Feature | undefined => BY_ID.get(id)

export const STATUS_LABEL: Record<FeatureStatus, string> = {
  ready: '구현됨',
  partial: '일부 구현',
  planned: '미구현',
}
