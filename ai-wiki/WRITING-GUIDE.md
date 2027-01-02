# AI Wiki 작성 가이드 (시행착오 기록)

페이지를 새로 쓰거나 워커에게 맡길 때 이 문서를 먼저 읽는다. 새로 겪은 함정은 여기에 바로 추가한다.

## 1. 페이지 형식

- **CSP 탭**의 길잡이는 `/csp/`입니다. `src/csp.json`의 주제 순서와 각 제공자 폴더의 `sidebar.order`를 맞춥니다. 공통 비교는 `csp/common`에 두고, 같은 주제의 글은 네 회사 모두 같은 슬러그를 써서 `CspPeers.astro`로 연결합니다. 쿠버네티스 명령어와 클라우드 기초는 기존 `/cli/k8s/`와 `/cloud/`의 개별 글로 연결합니다.
- CSP 글에는 공식 문서와 조건을 명시한 계산 예시를 넣습니다. 모바일에서 세 갈래로 나뉜 그림은 노드의 최소 폭 때문에 글자가 작아질 수 있습니다. 줄바꿈과 Mermaid의 `flowchart.minNodeWidth`를 해당 그림에서 조정하고, 360px 화면에서 그림과 비교 위젯을 확인합니다.

- **DB 탭**의 `/db/` 길잡이와 사이드바는 `src/db-groups.json`의 단원 순서를 공유합니다. `id`는 길잡이 앵커(`#db-model`)에, `dir`은 `src/content/docs` 아래의 실제 폴더에 씁니다. `db`, `sql`, `duckdb`, `sqlite`, `sqlalchemy` 글은 DB 탭에만 두고 IT 탭에 다시 넣지 않습니다. 두 탭에 함께 넣으면 빌드 오류 없이 앞선 IT 탭으로 열립니다.
- `db/` 바로 아래의 기초 글은 `pages`에도 슬러그를 적습니다. 폴더를 autogenerate로 읽으면 길잡이와 하위 단원까지 들어오기 때문입니다. 나머지 단원은 폴더에 글을 추가하면 됩니다. 단원마다 `sidebar.order`를 1부터 매기며, 순서가 어긋나거나 단원에서 빠진 글이 있으면 `DbCatalogue.astro`가 빌드를 멈춥니다. 편수를 바꿀 때 홈과 길잡이도 고칩니다.
- SQL 실습과 `db/` 하위 단원의 SQL은 글마다 빈 SQLite 메모리 DB에서 실행하고 마지막 조회 결과를 글의 결과와 대조합니다. DuckDB, 파이썬 SQLite, SQLAlchemy 실습은 각 묶음의 첫 글에 적힌 버전으로 파이썬 코드를 실행해 확인합니다.

- **네트워크 탭**은 `/net/` 길잡이에서 시작한다. 기존 IT 탭의 `/network/` 경로는 그대로 둔다. `src/network-groups.json`의 단원마다 10편씩 세 그룹을 둔다. 그룹마다 `sidebar.order`를 1부터 매기고, 새 단원은 뒤에 추가해 기존 번호를 유지한다. 길잡이와 사이드바는 이 순서를 공유한다. 새 단원을 추가하면 홈과 길잡이의 편수도 갱신한다.

- 위치: `src/content/docs/<그룹>/<슬러그>.mdx`. 그룹은 `ai`, `cli/cmd`, `cli/common`, `cli/bash`, `cli/aws`, `cli/k8s`, `cloud`(클라우드 개념), `network`(네트워크·웹), `db`(데이터베이스), `sql`(SQL 실습), `duckdb`(DuckDB 분석 실습), `sqlite`(파이썬 SQLite 실습), `sqlalchemy`(SQLAlchemy ORM 실습), `devops`(배포·운영), `server`(리눅스 서버 운영), `quality`(테스트·코드 품질), `pytest`(pytest 테스트 실습), `security`(웹 보안), `cs`(컴퓨터 기초), `algorithms`(알고리즘 실습), `frontend`(프런트엔드), `jinja`(Jinja HTML 실습), `bs4`(Beautiful Soup HTML 읽기 실습), `xml`(파이썬 XML 실습), `design`(API·시스템 설계), `fastapi`(FastAPI 실습), `pydantic`(Pydantic 데이터 검증 실습), `httpx`(HTTPX 호출 실습), `data`(데이터 분석·파이프라인), `javascript`(자바스크립트·타입스크립트), `python`(파이썬 기초), `json`(JSON 문서 처리 실습), `dataclasses`(데이터 클래스 실습), `decimal`(Decimal 소수 계산 실습), `csv`(CSV 파일 처리 실습), `bisect`(정렬 목록 탐색 실습), `statistics`(파이썬 통계 요약 실습), `toml`(TOML 설정 읽기 실습), `graphlib`(작업 의존 관계 실습), `heapq`(파이썬 힙 실습), `zipfile`(ZIP 파일 실습), `unicode`(유니코드 문자열 실습), `difflib`(텍스트 비교 실습), `enum`(파이썬 열거형 실습), `functools`(파이썬 함수 도구 실습), `logging`(파이썬 로그 실습), `ipaddress`(파이썬 IP 주소 실습), `struct`(파이썬 바이트 구조 실습), `socket`(파이썬 소켓 실습), `random`(파이썬 난수 실습), `fractions`(파이썬 분수 실습), `hashlib`(파이썬 해시 실습), `contextlib`(파이썬 자원 정리 실습), `subprocess`(파이썬 외부 명령 실습), `threads`(파이썬 스레드 실습), `pathlib`(파이썬 경로 실습), `urllib`(파이썬 주소 다루기 실습), `textformat`(파이썬 글자 서식 실습), `argparse`(파이썬 명령줄 옵션 실습), `configparser`(파이썬 INI 설정 실습), `mock`(파이썬 모의 객체 실습), `io`(파이썬 입출력 스트림 실습), `gzip`(파이썬 gzip 압축 실습), `tempfile`(파이썬 임시 파일 실습), `fnmatch`(파이썬 파일명 패턴 실습), `shutil`(파이썬 파일 복사 실습), `tarfile`(파이썬 TAR 묶음 실습), `array`(파이썬 숫자 배열 실습), `pymath`(파이썬 수치 계산 실습), `wave`(파이썬 WAV 파일 실습), `datetime`(파이썬 날짜·시간 실습), `itertools`(파이썬 반복 도구 실습), `collections`(파이썬 collections 실습), `regex`(파이썬 정규식 실습), `asyncio`(파이썬 비동기 실습), `automation`(파이썬 파일 자동화), `click`(Click 명령줄 실습), `email`(파이썬 이메일 문서 실습), `excel`(엑셀 파일 자동화), `numpy`(NumPy 배열 계산), `pandas`(pandas 표 분석), `matplotlib`(Matplotlib 시각화), `team`(협업·개발 문화), `biz/sales`, `biz/growth`, `biz/finance`, `biz/company`, `biz/cases`(업종별 사례)이고 사이드바는 그룹마다 autogenerate다.
- 사이트는 `starlight-sidebar-topics`로 **IT 탭**(ai·cli·cloud·network·devops·server·quality·pytest·security·cs·algorithms·frontend·jinja·bs4·xml·design·fastapi·pydantic·httpx·data·javascript·python·json·dataclasses·decimal·csv·bisect·statistics·toml·graphlib·heapq·zipfile·unicode·difflib·enum·functools·logging·ipaddress·struct·socket·random·fractions·hashlib·contextlib·subprocess·threads·pathlib·urllib·textformat·argparse·configparser·mock·io·gzip·tempfile·fnmatch·shutil·tarfile·array·pymath·wave·datetime·itertools·collections·regex·asyncio·automation·click·email·excel·numpy·pandas·matplotlib·team)과 **비즈니스 탭**(biz)으로 나뉜다(2026-12-18). db·sql·duckdb·sqlite·sqlalchemy는 2027-01-02에 **DB 탭**으로 옮겼다. 새 그룹 폴더를 만들면 `astro.config.mjs`에서 어느 탭의 `items`에 넣을지 정해야 한다. 어느 탭에도 없는 페이지는 빌드가 실패한다(`Failed to find the topic`). 탭이 없는 페이지는 `exclude`에 넣는다(지금은 `/` 첫 화면만).
- **MSP 과정 탭(`msp`, 2026-12-24):** pofol-lab의 메가존클라우드 MSP 과정 노트 270쪽을 스크립트로 옮긴 것이라 이 문서의 페이지 형식을 따르지 않는다(`.md`, 원문 유지). 사이드바는 autogenerate가 아니라 `src/msp-sidebar.json`이고 순서·이름·주소는 2026-12-24에 새로 짠 목차를 따른다(주제 1~17, 주제마다 1번부터 오름차순 연번, 딸린 페이지는 `2-1`). 페이지를 더하거나 지우면 이 파일도 고친다. 그림·첨부는 `public/msp-assets/`에 있다. 수강생 명단, 실제 AWS 계정 ID, 수업용 드라이브 링크는 일부러 뺐으니 되살리지 않는다. 목차 카드·목록 모양은 `src/styles/msp.css`에 있다.
- 순서: frontmatter `sidebar.order`. 새 페이지는 관련 페이지 바로 옆에 오도록 넣고, 같은 그룹의 뒤쪽 번호를 하나씩 민다.
- 한국어, "~합니다" 체.
- **AI 개념 페이지:** 한 문장 정의 → `## 그림으로 보기`(Mermaid) → `## 쉬운 비유` → 비교 표 → `## 깊게 보기`와 `Aside` → `## 관련 개념` LinkCard.
  참고: `ai/rag.mdx`, `ai/quantization.mdx`.
- **CLI 페이지:** `## 한 줄 요약` → `## 그림으로 보기` → `## 셸별 대응`(Tabs) → `## 자주 쓰는 옵션` 표 → `## 예시` → `Aside`(주의·팁) → `## 관련 명령어`.
  참고: `cli/cmd/robocopy.mdx`, `cli/common/jq.mdx`, `cli/bash/sed.mdx`.
- **비즈니스 페이지:** 대상은 IT만 해 온 독자다. 한 문장 정의 → `## 그림으로 보기`(전체 흐름 Mermaid) → `## 단계별로 보기` 표(단계 · 누가 · 무엇을 · 나오는 문서) → `## 용어 풀이` 표 → `## 개발로 치면`(비유 + 실제와 다른 점 한 문장) → `## 실무에서 자주 생기는 일`(`Aside`) → `## 관련 흐름` LinkCard.
  - 법·세금·회계처럼 나라마다 다른 내용은 **한국 기준**으로 쓰고 그렇다고 밝힌다. 법조문 번호, 금액 기준, 기간처럼 바뀔 수 있는 숫자는 확인한 것만 쓰고 "(2026년 기준, 바뀔 수 있음)"을 붙인다. 확인이 안 되면 숫자를 빼고 "기준 금액이 있다"처럼 쓴다.
  - 법적 효력이나 세무 판단을 단정하지 않는다. "보통", "대개"로 일반적인 경우임을 밝히고, 페이지 끝 `Aside`에 "실제 계약·세무는 전문가 확인"을 넣는다.
  - 참고: `biz/index.mdx`.
- 셸 탭은 `<Tabs syncKey="shell">`을 쓰고 라벨은 `cmd`, `PowerShell`, `bash`만 쓴다. 라벨이 같아야 페이지 사이에서 탭 선택이 동기화된다.
- 링크는 사이트 절대 경로(`/cli/common/pipe/`)로 쓰고, 실제로 있는 페이지만 링크한다.
- **굵은 글씨 함정:** 닫는 `**` 바로 앞이 문장부호(`)` `]` `"` 등)이고 바로 뒤가 한글이면 굵게 되지 않고 `**`가 그대로 보인다(`**용어(English)**는` ✗). `%`, `」`, `)` 같은 기호로 끝나도 마찬가지다(`**15%**로`, `**「SW사업 대가산정 가이드」**와`, `**"문장"**는` ✗, biz2·biz4에서 발견). 따옴표는 굵은 글씨 바깥으로 뺀다(`"**문장**"`). 작은따옴표(`**K-IFRS 제1038호 '무형자산'**은`)도 같다. 괄호를 밖으로 뺀다(`**용어**(English)는`). 굵은 부분이 인라인 코드로 시작·끝나거나 빼면 어색할 때는 `<strong>…</strong>`을 쓴다. 배치 13에서 이미 배포된 40페이지(78군데)에서 발견해 고쳤다.

### VLM 탭

- VLM 단원별 순서와 질문은 `src/vlm-series.json`에 둔다. 길잡이의 `VlmCatalogue.astro`와 `astro.config.mjs`가 같은 목록을 읽는다. 새 30편은 각각 열 편짜리 그룹 셋으로 구성하고, JSON 안의 슬러그 순서와 MDX의 `sidebar.order`(1부터)가 일치해야 한다. 빌드 단계에서 누락, 중복, 순서 오류를 확인한다. 기존 글 주소와 단원명 앵커를 유지한다.
- `vlm/index.mdx`의 설명에 전체 편수를 반영한다. 길잡이는 단원 선택과 질문·제목 검색을 함께 지원한다. 숫자만 입력하면 글 번호로 찾는다. 좁은 화면에서도 초기화, 결과 없음, 단원 펼치기, 해당 글로 이동, 이전·다음 링크를 점검한다.

- `vlm/index.mdx`는 시각 언어 모델 길잡이다. 01–06은 `start`(사진으로 시작하기), 07–12는 `vision`(이미지와 토큰), 13–18은 `training`(모델과 학습), 19–24는 `practice`(문서·사진·영상), 25–30은 `evaluation`(평가와 운영)에 둔다. 폴더마다 `sidebar.order`를 1부터 매기고, 짧은 `sidebar.label`과 길잡이의 질문을 함께 확인한다.
- AI 개념 형식에 사진이나 문서에서 확인할 수 있는 예, `VlmCheck.astro` 확인 문제, 근거 자료를 더한다. 각 선택지의 설명을 확인하고 정답 번호는 0부터 센다. 실제 모델의 측정값과 연습용 수치는 구분한다.
- `Compare.astro`와 확인 문제를 함께 쓰면 라디오 그룹 이름과 설명의 ID가 겹치지 않아야 한다. 그래프를 바꾼 다음 문제를 풀어도 앞선 선택이 유지되는지 확인한다. 선택하기 전 숨겨진 해설이 검색 미리보기에 나오지 않도록 확인 문제에는 `data-pagefind-ignore`를 둔다.
- `VlmTray.astro`의 쟁반과 `VlmReceipt.astro`의 영수증은 같은 A17 주문이다. 그림에서 보이는 정보와 영수증을 읽어야 알 수 있는 정보를 구별한다. 그림을 바꾸면 `practice/grounding`의 520 × 252 좌표와 대체 설명도 함께 확인한다.
- `VlmPatchGrid.astro`에서 224 × 224는 패치 256개, 2 × 2 병합 후 64개, 시작과 끝을 더하면 66개다. `VlmFrames.astro`에서는 1초 간격을 유지하고 시작점만 0.5초로 바꾸면 짧은 사건이 잡힌다.
- `VlmTextScore.astro`는 정답 8500과 비교해 8600에 0.75, 85000에 0.8, 거리 비율이 정확히 0.5인 9600에 0을 준다. `VlmOverlap.astro`는 상자가 같을 때 1, 오른쪽과 아래로 20픽셀씩 이동하면 약 0.429, 더 이상 겹치지 않으면 0이다.

### GPU 데이터센터 탭

- `gpu-dc/index.mdx`의 1~30번은 `basics`(기초), `power`(전력), `cooling`(냉각), `compute`(GPU와 클러스터)에 둔다. 31~60번은 `servers`(서버), `rack`(랙 설계), `fabric`(고속 네트워크), `communication`(GPU 통신)에 둔다. 61~90번은 `storage`(스토리지와 데이터 공급), `training`(분산 학습), `inference`(추론 서비스), `operations`(운영과 장애 대응)에 둔다. 91~120번은 `site`(입지와 수용 규모), `thermal`(열 관리), `resources`(에너지와 물), `commissioning`(시운전과 운영 인수)에 둔다. 121~150번은 `sharing`(GPU 분할과 공유), `slurm`(Slurm 작업 배치), `kubernetes`(쿠버네티스 GPU 운영), `recovery`(장애 대응과 복구)에 둔다. 151~180번은 `provisioning`(GPU 서버 구축), `performance`(GPU 성능 분석), `serving`(추론 요청 처리), `economics`(GPU 비용 관리)에 둔다. 181~210번은 `memory`(학습 메모리), `diagnostics`(네트워크 진단), `benchmark`(성능 시험), `reliability`(서비스 신뢰성)에 둔다. 211~240번은 `protection`(저장 데이터 보호), `transfer`(대규모 데이터 이동), `telemetry`(운영 관측), `continuity`(재해 복구)에 둔다. 241~270번은 `host`(호스트 자원), `movement`(GPU 데이터 이동), `engines`(추론 엔진 빌드), `triton`(Triton 추론 요청 처리)에 둔다. 271~300번은 `security`(GPU 서버 보안), `quantization`(모델 양자화), `planning`(용량 계획), `lifecycle`(장비 수명 관리)에 둔다. 301~330번은 `electrical`(전력 품질과 보호), `safety`(시설 안전), `netops`(네트워크 구축과 운영), `incident`(장애 지휘와 회고)에 둔다. 331~360번은 `procurement`(장비 도입과 계약), `modelfiles`(모델 파일과 배포), `experiments`(학습 실험 운영), `access`(계정과 접근 권한)에 둔다. 361~390번은 `applications`(AI 서비스별 GPU 부하), `service`(GPU 서비스 제공), `automation`(인프라 자동화), `fleet`(여러 세대 GPU 운영)에 둔다. 391~420번은 `corpus`(학습 데이터 준비), `cloud`(클라우드 GPU 확보), `diskio`(SSD와 파일 입출력), `workflow`(GPU 작업 흐름)에 둔다. 421~450번은 `liquid`(수랭 회로 운영), `kernels`(CUDA 커널 실행), `ragops`(검색 증강 생성 운영), `pods`(GPU 파드 수명 주기)에 둔다. 451~480번은 `filefeed`(학습 파일 읽기), `sync`(분산 학습 동기화), `streaming`(추론 응답 전송), `efficiency`(GPU 전력 효율)에 둔다. 481~510번은 `moe`(MoE 전문가 배치와 부하), `checkpoints`(분산 체크포인트 저장과 복원), `generation`(답변 생성과 GPU 자원), `redfish`(Redfish와 서버 상태 점검)에 둔다. 511~540번은 `compile`(PyTorch 모델 컴파일), `vision`(이미지와 영상 입력 처리), `packets`(GPU 서버의 패킷 처리), `metrics`(모니터링 지표 저장과 조회)에 둔다. 541~570번은 `audio`(음성 입력과 GPU 추론), `posttrain`(언어 모델 후속 학습), `volumes`(쿠버네티스 저장소 연결), `jobs`(쿠버네티스 배치 작업)에 둔다. 571~600번은 `attention`(어텐션과 긴 문맥), `layout`(텐서 배치와 복사 비용), `registry`(컨테이너 이미지 전송과 저장), `hostmem`(리눅스 메모리 사용량 읽기)에 둔다. 601~630번은 `diffusion`(확산 모델과 이미지 추론), `dataload`(학습 데이터 로더의 작업 분배), `endpoints`(쿠버네티스 추론 서비스 연결), `logflow`(컨테이너 로그 수집과 보관)에 둔다. 631~660번은 `numerics`(GPU 숫자 표현과 계산 오차), `optimstep`(가중치 갱신과 학습률), `raywork`(Ray로 나누는 GPU 작업), `objectread`(학습용 객체 저장소 읽기)에 둔다. 661~690번은 `evalset`(GPU 모델 평가와 결과 집계), `groupops`(분산 통신의 배열과 순서), `cephdata`(Ceph에 학습 데이터 저장하기), `roomtemp`(전산실 온도 기록 읽기)에 둔다. 691~720번은 `recsys`(추천 모델과 임베딩 표), `tokeninput`(문장 입력과 토큰의 경계), `profiler`(PyTorch 실행 기록 해석), `devicecheck`(GPU 장치 상태와 진단 결과)에 둔다. 721~750번은 `convops`(합성곱 층과 GPU 연산량), `sparsemat`(희소 행렬의 저장과 계산), `slurmclock`(Slurm 작업 시간과 실행 기록), `cpustat`(GPU 서버에서 CPU 시간 읽기)에 둔다. 751~780번은 `graphlearn`(그래프 신경망의 학습 입력), `autograd`(자동 미분과 역전파 메모리), `eventfeed`(Kafka와 GPU 추론 대기열), `hpaplan`(쿠버네티스 복제본 수 계산)에 둔다. 781~810번은 `forecast`(시계열 예측의 입력과 평가), `linalg`(GPU 행렬 곱과 선형 방정식), `placement`(쿠버네티스 노드 선택과 분산 배치), `filehandles`(GPU 작업의 파일과 파이프)에 둔다. 811~840번은 `detectbox`(물체 검출과 후보 상자 계산), `layerops`(신경망 층의 값과 메모리), `nfsread`(NFS로 학습 데이터 읽기), `latencybins`(추론 지연 시간의 분포 읽기)에 둔다. 841~870번은 `simlearn`(강화학습과 병렬 시뮬레이션), `adapterfit`(LoRA 미세 조정과 가중치 갱신), `tritonstats`(Triton 추론 서버의 실행 기록), `airbalance`(전산실에 오가는 공기의 온도)에 둔다. 871~900번은 `pixelmask`(이미지 분할과 픽셀 평가), `recurrent`(순환 신경망과 길이가 다른 입력), `onnxrun`(ONNX Runtime 추론 실행), `blockstat`(리눅스 블록 장치 통계)에 둔다. 901~930번은 `augviews`(이미지 증강과 학습 입력), `trainloss`(손실 함수와 평균의 기준), `sparkfeed`(Spark로 학습 자료 준비하기), `alertrules`(Prometheus 경보의 판정 시각)에 둔다. 931~960번은 `rankeval`(추천과 검색의 순위 평가), `moduledata`(PyTorch 모델 안에 등록되는 값), `tfinput`(TensorFlow 입력 흐름과 대기 시간), `nodebudget`(쿠버네티스 노드의 자원 예산)에 둔다. 961~990번은 `clustervec`(특징 벡터와 군집화), `realfft`(실수 신호의 주파수 분석), `responsecache`(추론 응답과 Redis 캐시), `timebase`(서버 시계와 경과 시간)에 둔다. 991~1020번은 `calibrate`(예측 확률과 보정), `distill`(교사 모델과 지식 증류), `rollout`(추론 파드의 배포와 교체), `lifetable`(장비 관찰 기록과 첫 고장)에 둔다. 1021~1050번은 `ctcalign`(음성 인식의 CTC 학습과 평가), `lrpolicy`(가중치 갱신과 학습률 일정), `sqldata`(SQL로 만드는 학습 표본), `serviceunit`(리눅스 추론 서비스의 시작과 복구)에 둔다. 1051~1080번은 `pcafeat`(특징 벡터의 주성분과 차원 축소), `tensorindex`(텐서에서 번호로 값을 모으고 보내기), `h5read`(HDF5로 학습 배열 읽기), `statepods`(번호를 유지하는 추론 파드)에 둔다. 1081~1110번은 `treefit`(GPU로 뽑은 특징과 결정 트리), `pairlearn`(비슷한 표본을 학습하는 쌍과 거리), `frameprep`(학습 표의 행 이름과 열 변환), `nodeagent`(GPU 노드마다 실행하는 데몬셋)에 둔다. 1111~1140번은 `binarycurve`(두 종류를 가르는 점수와 평가 곡선), `jaxflow`(JAX 함수 변환과 GPU 실행), `elasticrun`(훈련 프로세스의 합류와 재시작), `netdevice`(GPU 서버의 통신 장치 통계)에 둔다. 1141~1170번은 `seqtag`(단어에 붙이는 표시와 구간 평가), `initweight`(신경망 가중치의 초기값), `arrayblocks`(Dask로 나눈 학습 배열), `cronqueue`(정해진 시각에 돌리는 평가 작업)에 둔다. 1171~1200번은 `foldtest`(교차 검증과 훈련 횟수), `avgmodel`(여러 시점의 가중치로 만든 모델), `dalifeed`(DALI로 준비하는 GPU 입력), `speedratio`(GPU로 줄이는 시간과 전체 속도)에 둔다. 1201~1230번은 `wordcounts`(문서에서 뽑는 단어 특징), `tensorstats`(텐서의 축과 요약 통계), `arrowlayout`(Arrow 배열의 버퍼와 행 경계), `fsusage`(학습 파일의 길이와 할당 공간)에 둔다. 1231~1260번은 `nearvote`(가까운 이웃으로 예측하기), `samplegrid`(좌표로 영상에서 값 읽기), `parquetpage`(Parquet 파일의 행 묶음과 페이지), `procio`(학습 프로세스의 입출력 기록)에 둔다. 1261~1290번은 `logitfit`(선형 점수와 이진 분류), `allocstats`(GPU 메모리 할당 기록), `npyfiles`(학습 배열을 담은 NumPy 파일), `slurmarray`(Slurm 배열 작업과 평가 표본)에 둔다. 1291~1320번은 `drawsample`(훈련 표본을 뽑는 확률), `warpaccess`(워프의 전역 메모리 읽기), `asyncqueue`(비동기 추론 요청의 대기열), `quotausage`(쿠버네티스 할당량과 파드 승인)에 둔다. 1321~1350번은 `boosttree`(나무를 더해 예측을 보정하는 방법), `tokenpos`(토큰의 순서를 나타내는 방법), `protowire`(추론 요청의 프로토콜 버퍼 크기), `spanpath`(추론 요청의 구간 기록 읽기)에 둔다. 1351~1380번은 `hiddenpath`(관측에서 숨은 상태 찾기), `imagevalue`(사진 파일의 색과 방향 읽기), `jaxmesh`(JAX 배열을 여러 장치에 나누기), `numapages`(서버의 메모리 페이지 위치)에 둔다. 1381~1410번은 `rateshift`(신호의 표본 간격 바꾸기), `autocasting`(PyTorch 혼합 정밀도 적용 범위), `namedarray`(이름과 좌표가 붙은 학습 배열), `podpriority`(쿠버네티스의 우선순위와 선점)에 둔다. 1411~1440번은 `matchjobs`(작업과 GPU를 짝짓는 비용 표), `prunemask`(신경망 가중치를 골라 영으로 만들기), `rpcstream`(gRPC로 주고받는 추론 메시지), `runticks`(전처리 스레드의 실행과 대기 기록)에 둔다. 1441~1470번은 `predictband`(GPU 작업 시간의 예측 구간 평가), `replayact`(학습 중간값을 다시 계산하는 구간), `zarrstore`(Zarr 학습 배열과 저장 단위), `nvmehealth`(NVMe 상태 기록과 학습 입출력)에 둔다. 1471~1500번은 `bootbench`(GPU 성능 시험을 다시 뽑아 비교하기), `stagepipe`(학습 파이프라인의 시간표), `eventtime`(추론 결과를 발생 시각으로 묶기), `powertrace`(GPU 전력 표본에서 작업 에너지까지)에 둔다. 각 폴더의 `sidebar.order`는 1부터 시작한다. 글을 추가할 때는 길잡이에도 질문별 링크를 추가한다.
- `src/components/KvCacheEstimate.astro`는 일반적인 전 구간 어텐션에서 모델 전체의 K와 V 원소가 차지하는 크기를 계산한다. 쿼리 헤드와 KV 헤드 수를 구분한다. GiB 단위와 토큰당 크기, 요청 수에 따른 합계를 예시와 대조한다. 블록 단위 할당과 접두사 공유는 별개다.
- `src/components/RackCapacity.astro`는 같은 구역의 남은 랙 자리와 IT 전력·냉각 여유를 각각 랙 대수로 환산한 뒤 가장 작은 정수를 택한다. 냉각 용량은 열을 제거하는 능력이다. PUE와 예비분을 이중으로 차감하지 않는다. 한계가 여럿이거나 추가 가능한 대수가 0인 경우도 점검한다.
- `src/components/GpuPlacement.astro`는 네 노드에 남은 GPU 총량과 노드별 요청을 충족하는 대수를 따로 계산한다. 남은 GPU가 많은 노드부터 필요한 대수만큼 골라 각 노드의 부족분을 합한다. 총량이 같은 두 예에서 배치 가능 여부가 바뀌는지 확인한다. 실제 대기 순서나 시작 시각은 예측하지 않는다.
- `src/components/Roofline.astro`는 같은 정밀도의 연산 성능과 HBM 대역폭으로 성능 상한과 실행 시간 하한을 구한다. 전송량은 HBM 읽기와 쓰기를 합산한 십진 GB다. 나머지 입력을 기본값으로 두고 전송량을 8 GB, 4 GB, 2 GB로 바꿔 대역폭 제한, 균형점, 연산 제한이 차례로 나타나는지 확인한다. 실제 실행 시간과 구별한다.
- `src/components/TrainingMemory.astro`는 가중치와 기울기 각 2 B, 마스터 가중치 4 B, Adam 두 모멘트 합계 8 B를 두는 예다. 70억 개를 기준으로 분할 없이 112 GB, 4장에 모든 상태를 균등 분할하면 장당 28 GB다. 활성값과 통신 버퍼를 더한 피크와 구분한다.
- `src/components/ErrorBudget.astro`는 집계가 끝난 유효 요청 수에 허용 실패율을 곱하고 정수로 내림한다. 100만 건과 99.9% 목표에서 실패 600건, 1,000건, 1,001건을 비교한다. 허용량이 0인 경우와 소수점 경계도 확인한다.
- `src/components/GpuPlan.astro`와 `gpuPlans.ts`는 정적 예시와 사용자 입력에 같은 계산식을 쓴다. `kind="capacity"`는 원본 용량에 (k + m) / k를 곱하고, 운영 여유를 뺀 물리 용량과 비교한다. 120 TB를 6+2로 나누면 160 TB가 필요하다. 200 TB에서 여유 20%를 뺀 한도와 정확히 같다. 랙 배치와 실제 부가 비용은 별도로 확인한다.
- `kind="transfer"`는 동시에 진행되는 읽기, 전송, 쓰기의 지속 속도 중 최솟값을 쓴다. 100 TB, 40 Gbit/s, 80%, 읽기 6 GB/s에서 쓰기를 3에서 5 GB/s로 바꾸면 병목이 쓰기에서 회선으로 바뀐다. 단위와 동률, 기한과 같은 경계를 점검한다.
- `kind="recovery"`는 서비스 중단 기준으로 복원 가능한 시점이 얼마나 앞서는지와 서비스 복구까지 얼마나 걸렸는지를 각각 RPO와 RTO에 대조한다. 한쪽만 초과하거나 목표와 일치할 때, 0분일 때도 확인한다.
- `src/components/gpuSchedulingPlans.ts`의 세 계산기도 `GpuPlan.astro`를 쓴다. `kind="quota"`는 주기당 CPU 시간 예산과 동시에 실행할 수 있는 스레드 수를 바탕으로 실행 구간과 대기 구간을 나눈다. 100 ms마다 200 ms를 쓰는 예에서 동시 실행 수를 2개에서 8개로 바꾸면 대기가 0 ms에서 75 ms가 된다.
- `kind="overlap"`은 첫 배치의 복사와 연산 시간을 더한 뒤 느린 단계의 시간을 남은 배치 수만큼 더한다. 4 ms 복사와 6 ms 연산으로 10개를 처리하면 100 ms에서 64 ms로 줄지만 한 배치만 처리하면 두 방식 모두 10 ms다.
- `kind="batching"`은 첫 요청부터 최대 크기가 되거나 대기 기한이 끝날 때까지 도착한 요청을 센다. 도착과 기한이 겹치면 도착을 먼저 센다. 최대 8건에 2 ms 간격으로 오면 11 ms 기한에는 6건을 모아 평균 6 ms를 기다린다. 15 ms 기한에는 14 ms 만에 8건이 찬다.
- `src/components/gpuPlanningPlans.ts`의 세 계산기도 `GpuPlan.astro`를 쓴다. `kind="quantize"`는 부호 없는 정수와 영점 하나로 바꾼 값과 복원 오차를 구한다. 범위 -1~3에서 1.25를 8비트로 바꾸면 144, 4비트로 바꾸면 9다. 범위 밖의 값은 끝값으로 잘린다.
- `kind="queue"`는 포아송 도착과 지수 분포 실행 시간을 가정한 얼랑 C 식으로 평균 대기를 구한다. 슬롯 4개에 30분 작업이 시간당 6건이면 15.28분, 7.2건이면 59.08분이다. 처리 능력과 같거나 넘으면 평균 대기를 표시하지 않는다.
- `kind="spares"`는 보충 기간의 고장 수를 포아송 분포로 보고 목표 확률을 채우는 최소 수량을 찾는다. GPU 1,000장, 연 4%, 30일, 95%에서는 7장이다. 6장은 94.98%라서 모자란다.
- `src/components/gpuFacilityPlans.ts`의 세 계산기도 `GpuPlan.astro`를 쓴다. `kind="current"`는 평형 3상의 선전류와 연속 사용 한도까지의 여유를 구한다. 40 kW, 380 V, 역률 0.95, 100 A 차단기의 80%에서는 63.97 A와 16.03 A다.
- `kind="subnet"`은 네트워크 주소와 브로드캐스트 주소를 뺀 IPv4 서브넷의 최소 크기를 찾는다. 서버 120대, 주소 2개씩, 여유 20%, 예약 3개면 291개가 필요해 /23이다.
- `kind="impact"`는 감지, 대응 시작, 완화 시간을 더하고 영향받은 요청 비율을 곱한다. 12분, 5분, 28분, 40%면 전체 45분, 전체 중단 환산 18분이다.
- `src/components/gpuRunPlans.ts`의 세 계산기도 `GpuPlan.astro`를 쓴다. `kind="depreciation"`은 정액법 월 비용을 실제로 쓴 GPU 시간으로 나눈다. 4억 원, 잔존 4천만 원, 48개월, 8장, 60%면 월 750만 원, 시간당 2,140원이다.
- `kind="loading"`은 파일 읽기, GPU 복사, 준비 시간을 더한다. 140 GB, 2 GB/s, 노드 1대, 20 GB/s, 30초면 107초이고 읽기 비중은 65.42%다.
- `kind="training"`은 6 × 파라미터 수 × 토큰 수로 연산량을 어림한다. 70억 개, 토큰 1조 개, GPU 256장, 1,000 TFLOPS, 효율 40%면 4.75일, 29,167 GPU 시간이다.
- `src/components/gpuServicePlans.ts`의 세 계산기도 `GpuPlan.astro`를 쓴다. `kind="vectors"`는 GPU 메모리의 90%까지 채운다. 1억 개, 1,024차원, 4바이트, 부가 공간 50%, 80 GB면 614.4 GB, 9장이다.
- `kind="credit"`은 1단계 기준과 99.0% 기준을 분 단위로 견준다. 월 1,000만 원, 30일, 중단 90분, 99.9%, 10%면 99.792%, 100만 원이다.
- `kind="rolling"`은 묶음 수에 비우기와 업데이트 시간을 곱한다. 128대, 4대씩, 10분, 35분이면 24시간, 남는 용량 96.88%다.
- `src/components/gpuWorkflowPlans.ts`의 계산기 네 개도 `GpuPlan.astro`를 쓴다. `kind="corpus"`는 정제 후 바이트를 표본의 토큰당 바이트로 나눈다. 1,000 GB에서 80%를 남기고 4바이트당 토큰 한 개라면 2,000억 개다.
- `kind="egress"`는 월 무료 전송량을 한 번만 뺀다. 500 GB씩 12회, 무료 100 GB, GB당 90원이라면 531,000원이다. 무료분이 전체 전송량보다 많아도 음수가 되지 않는다.
- `kind="endurance"`는 SSD 용량에 DWPD와 기준 일수를 곱한다. 3.84 TB, 1 DWPD, 5년은 7,008 TB이고 하루 6 TB면 1,168일에 총량에 닿는다. 고장일을 예측하지 않는다.
- `kind="workflow"`는 준비와 비교 사이에 독립된 두 작업을 둔다. 20분 준비, 90분 학습과 60분 평가, 10분 비교라면 동시에 실행할 때 120분, 차례로 실행할 때 180분이다.
- `src/components/gpuOperationsPlans.ts`의 계산기 네 개도 `GpuPlan.astro`를 쓴다. `kind="heatSplit"`은 랙 전체 발열을 물로 회수한 열과 공기로 식힐 열로 나눈다. 120 kW 랙 8대에 회수율이 85%라면 144 kW가 공랭 몫이고 가용 용량이 120 kW면 24 kW 부족하다.
- `kind="graphCost"`는 그래프 추가 준비 시간을 한 번만 더한다. 회당 80 μs와 50 μs, 준비 6 ms라면 200회에서 총시간이 같고 201회부터 그래프가 빠르다.
- `kind="chunks"`는 마지막 토큰을 포함하면 분할을 멈춘다. 2,048토큰 문서 10만 건을 512토큰씩 128토큰 겹쳐 자르면 50만 조각에 2억 5,600만 토큰이다.
- `kind="podBudget"`은 희망 복제본 수에 `minAvailable` 비율을 곱한 값을 올림한다. 7개에 75%면 최소 6개가 정상이어야 한다. 7개가 정상일 때는 1개를 더 내보낼 수 있다.
- `src/components/gpuInputOutputPlans.ts`의 계산기 네 개는 `GpuPlan.astro`를 쓴다. `kind="decompress"`는 압축본 읽기와 해제를 순서대로 더한다. 원본 120 GB, 압축본 60 GB, 읽기 3 GB/s에서 해제 속도가 원본 기준 6 GB/s이면 두 방식 모두 40초다.
- `kind="samplerTail"`은 균등 분배와 마지막 배치 처리에 따른 중복과 누락을 네 조합으로 보여 준다. 표본 95개, 프로세스 4개, 배치 8개에서 로더만 나머지를 버리면 96회, 둘 다 버리면 64회 쓴다.
- `kind="flushInterval"`은 묶음이 차거나 생성이 끝나면 즉시 보낸다. 첫 토큰 300 ms, 이후 40 ms 간격인 10개를 4개씩 보내면 첫 전송은 420 ms, 마지막은 660 ms다.
- `kind="tokenEnergy"`는 서버 전체 전력량을 성공한 응답의 출력 토큰 수로 나눈다. 2,400 W로 120초 동안 96,000토큰을 보내면 0.08 kWh를 쓰고 토큰당 3 J다.
- `src/components/gpuWorkloadPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="expertCapacity"`는 전문가별 배정 횟수의 평균에 계수를 곱해 올림한다. 700회, 500회, 450회, 350회에 120%라면 각 600칸이다. 100회가 넘치고 고정 크기로 채울 때 500칸이 빈다. 초과한 배정 수와 탈락한 토큰 수는 다를 수 있다.
- `kind="asyncSave"`는 한 번에 저장 하나만 허용하고, 다음 복사 전에 직전 쓰기가 끝날 때까지 기다린다. 720 GB를 6 GB/s로 쓰면서 100초 동안 학습하면 다음 대기는 20초다. 복사 시간 4초를 더한 한 주기의 학습 중단은 24초다.
- `kind="scoreMemory"`는 매 생성 단계에 입력 수와 빔 수, 어휘 크기를 곱한 개수만큼 FP32 점수를 보관한다. 입력 8개, 빔 4개, 어휘 128,000개, 128단계라면 2,000 MiB다. 최종 답변 수를 빔 수 자리에 넣지 않는다.
- `kind="pollInterval"`은 전체 관제 처리량과 한 바퀴의 조회량을 비교한다. 서버 240대를 6건씩, 초당 30건으로 조회하면 48초가 걸린다. 60초 주기라면 12초가 남고 30초 주기라면 매번 540건이 밀린다.
- `src/components/gpuPipelinePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="compilePayback"`은 총시간이 처음으로 더 짧아지는 정수 횟수를 표시한다. 준비 12초, 32 ms와 20 ms라면 1,000회에서 동률이고 1,001회부터 이득이다. 매회 절약 시간이 0 이하인 경우도 확인한다.
- `kind="visionTokens"`는 이미 크기를 조정한 정지 이미지에 14픽셀 패치와 가로세로 두 칸씩의 병합을 가정한다. 1,008 × 672픽셀 두 장은 1,728토큰이다. 원본의 크기 조정과 이미지 구분용 토큰은 따로 센다.
- `kind="frameRate"`의 프레임 크기에는 FCS가 들어간다. 앞부분과 프레임 사이 간격에 20바이트 시간을 더한다. 100 Gb/s에서 64바이트 프레임을 초당 1,000만 개 처리하면 회선 이용률은 6.72%다.
- `kind="sampleStorage"`는 구간 시작을 포함하고 끝을 제외한다. 날짜별 올림을 하지 않는다. 시계열 5만 개를 15초 간격으로 15일 동안 수집해 표본당 2바이트로 보관하면 8.64 GB다. 부가 저장 공간은 제외한다.
- `src/components/gpuBatchPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="stftFrames"`는 16 kHz에서 변환 길이와 창 길이를 같은 짝수로 둔다. 10초에 창 400개, 이동 160개라면 양 끝을 채우지 않을 때 998칸, 중앙 정렬에서는 1,001칸이다.
- `kind="pairTokens"`는 질문을 두 답에 각각 한 번씩 넣는다. 질문 512토큰에 두 답이 128토큰과 384토큰이라면 32쌍은 공백을 빼고 49,152토큰이다. 이 중 두 번째 질문 몫은 16,384토큰이다.
- `kind="attachLimit"`는 실험마다 GPU 한 장을 쓴다. 드라이버 한도가 10개이고 3개를 쓰는 노드에 새 볼륨을 두 개씩 요구하면 노드별로 최대 세 실험을 더 받는다. 노드별로 내림하고 공용 볼륨은 중복해서 세지 않는다.
- `kind="retryClock"`은 첫 시도를 따로 센다. 연속 실패 대기는 10초부터 두 배씩 늘고 600초에서 멈춘다. 70초짜리 네 시도는 합계 350초가 걸린다. 마감과 종료가 같은 경우는 횟수에 넣고 지연 가능성을 알린다.
- `src/components/gpuFootprintPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="windowPairs"`에서 창 안에 자기 위치를 포함한다. 입력 4,096개와 창 512개에서 유효한 쌍은 1,966,336개다.
- `kind="concatGrowth"`에서 첫 조각도 새로 쓰는 경우다. 4 MiB 조각 64개를 누적해서 쓰면 8,320 MiB, 한 번만 쓰면 256 MiB다.
- `kind="layerShare"`에서 노드마다 공통 계층을 한 번만 받고 고유분은 이미지별로 더한다. 공통분이 0일 때와 이미지 한 종류일 때도 확인한다.
- `kind="pssShare"`에서 전용 메모리와 모든 프로세스가 함께 쓰는 영역을 구분한다. 프로세스별 표시값을 반올림하기 전에 합산한다.
- `src/components/gpuFlowPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="latentGrid"`에서 가로와 세로를 각각 8로 나누고 채널 수를 따로 적용한다. 원소당 2바이트인 한 장의 RGB 배열 4,608 KiB와 잠재 배열 96 KiB를 비교한다.
- `kind="workerTail"`에서 반복형 데이터의 표본을 고르게 나눈 다음 각 프로세스가 마지막 불완전한 묶음을 버린다. 1,024건을 세 곳에 나눠 64건씩 묶으면 960건을 쓴다.
- `kind="localTraffic"`에서 노드 내부로만 보내는 새 연결 시도에서 같은 노드에 후보가 있는 경우와 없는 경우를 나눈다. 실제 연결이나 응답 성공을 뜻하지 않는다.
- `kind="rotateWindow"`에서 현재 쓰는 파일을 총개수에 포함한다. 12 MiB 파일 다섯 개를 초당 256 KiB로 채울 때 회전 직전 240초와 직후 192초를 구분한다.
- `src/components/gpuPrecisionPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="floatGap"`에서 기준값에 작은 정수를 더한 뒤 FP16과 BF16에 각각 한 번만 저장한다. 두 후보가 같은 거리이면 남길 마지막 비트가 0인 쪽을 고른다.
- `kind="warmupCount"`에서 회차가 끝날 때 남은 기울기도 그 회차에서 반영한다. 미니배치 1,000개를 8개씩 모아 250번 갱신하면 2,000개가 필요하다.
- `kind="fractionalGpu"`에서 논리적인 신청량과 메모리 제한을 한 장마다 계산한다. 남는 몫은 다른 장과 합치지 않는다.
- `kind="rangeMerge"`에서 직렬 요청 두 번과 그 사이 바이트까지 포함한 연속 요청 한 번을 비교한다. 초당 100 MiB에서 지연이 40밀리초이면 빈틈 4 MiB에서 두 시간이 같다.
- `src/components/gpuMeasurePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="shardScore"`에서 정답과 오답을 먼저 합산한 전체 정확도를 장치별 정확도의 단순 평균과 비교한다. 빈 장치의 비율을 0으로 채우지 않는다.
- `kind="gatherBuffer"`에서 한 장에 입력과 결과를 따로 둔다. 8장이 2 MiB씩 모으면 결과는 한 장에 16 MiB, 모두 합쳐 128 MiB다.
- `kind="osdHeadroom"`에서 장치마다 9 TiB의 가상 계획선을 둔다. 모든 장치에 같은 양을 더할 때 제일 먼저 닿는 곳을 찾는다.
- `kind="rackProfile"`에서 같은 시각에 측정한 랙 하단과 중단, 상단 온도의 산술평균과 최고 온도를 비교한다. 운전 권고나 안전 판정에는 쓰지 않는다.
- `src/components/gpuProfilePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="poolVectors"`에서 번호와 통신 헤더를 제외하고 같은 너비의 상품 벡터를 사용자별로 합치기 전과 후의 전송량을 계산한다. 이력 20개를 가진 128명의 예시는 320 KiB와 16 KiB다.
- `kind="pairBudget"`에서 질문과 서식 토큰을 보존하고 남은 자리에 본문을 앞부터 채운다. 질문과 서식만으로 길이 한도를 넘으면 입력이 성립하지 않는다.
- `kind="captureCycle"`에서 PyTorch의 초기 건너뛰기와 대기, 준비, 수집 주기를 구분한다. 수집하도록 지정한 단계 수를 세며 파일로 저장된 개수를 뜻하지 않는다.
- `kind="diagCoverage"`에서 확정된 결과를 기준으로 한 통과율과 적용 대상 중 결과가 확정된 비율을 구분한다. 적용 대상이 없으면 검사 범위를, 확정 결과가 없으면 통과율을 ‘계산 불가’로 표시한다.
- `src/components/gpuMatrixPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="convGrid"`에서 한 변 양쪽에 여백을 더한 뒤 필터가 실제로 덮는 폭을 뺀다. 이동 폭으로 나눈 몫에 첫 위치를 더하며, 필터가 들어가지 않으면 출력을 계산할 수 없다.
- `kind="csrBytes"`에서 값과 열 번호 한 쌍에 8바이트, 행 경계 하나에 4바이트를 쓴다. 행 수보다 경계가 하나 더 필요하다. 같은 좌표를 두 번 저장하지 않는 예다.
- `kind="wallSteps"`에서 할당된 실행 시간에서 준비와 마지막 저장, 여유를 먼저 뺀다. 고정 시간부터 모자라는 경우와 한 단계를 더 넣을 수 없는 경우를 구분한다.
- `kind="cpuTicks"`에서 사용자 시간과 커널 시간의 증가량을 더한 뒤 한 개의 논리 CPU와 전체 CPU를 각각 기준으로 삼는다. 한 개 기준으로는 100%를 넘을 수 있다.
- `src/components/gpuGraphPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="neighborFanout"`에서 시작점에서 한 번 따라간 점과 두 번 따라간 점을 따로 센다. 이웃이 겹치지 않는다고 가정한 상한이며 점당 특징 한 벌의 크기도 계산한다.
- `kind="jacobianSize"`에서 각 출력의 편미분을 모두 남길 때와 출력에 가중치를 한 번 주고 더한 값의 기울기만 남길 때를 비교한다. 두 결과가 주는 정보는 다르다.
- `kind="drainLag"`에서 초당 처리할 수 있는 건수에서 유입량을 먼저 뺀다. 이미 대기하는 일이 있고 유입량이 처리 능력 이상이면 대기열이 비워지지 않는다.
- `kind="replicaRatio"`에서 목표와 관측한 평균의 비율로 복제본 수를 계산한 뒤 10%의 허용 오차를 적용한다. 이후의 조정 정책과 장치 여력은 따로 고려한다.
- `src/components/gpuForecastPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="windowCount"`에서 과거 입력과 정답이 모두 있는 창만 센다. 마지막으로 완성한 창의 끝에서부터 남은 기록을 따로 세며 창이 없으면 기록이 모두 남는다.
- `kind="productOrder"`에서 두 번 곱할 때 곱셈 횟수를 더하고 첫 곱의 중간 결과를 4바이트 값으로 비교한다. 동일한 계산에서도 두 지표가 각각 다른 순서를 가리킬 수 있다.
- `kind="domainSkew"`에서 배치하기 전 세 구역에서 가장 작은 파드 수를 찾는다. 각 구역에 한 개를 더 놓는 경우를 따로 살펴 허용 차이 이내인 곳을 구한다.
- `kind="fdBudget"`에서 한 프로세스에서 한도 안의 번호 중 사용 중인 번호와 예비를 뺀다. 요청당 번호 수로 나눈 몫이 동시 처리 상한이고 나머지는 예비 외의 여유다.
- `src/components/gpuVisionOpsPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="boxOverlap"`에서 같은 크기의 두 직사각형에서 가로와 세로가 각각 얼마나 겹치는지 재고 겹친 넓이를 합집합의 넓이로 나눈다.
- `kind="expandHidden"`에서 문장 수와 패딩을 포함한 자리 수가 정해지면 두 배열에서 마지막 차원의 너비만 달라진다. 각 값을 2바이트로 두고 입력과 중간 배열 한 벌씩을 더한다.
- `kind="sessionSlots"`에서 여러 요청이 동시에 읽는 데이터양을 슬롯을 차지한 평균 시간으로 나눈다. 전송 한도와 비교해 더 낮은 쪽을 상한으로 본다.
- `kind="sloFraction"`에서 같은 기간에 완료된 요청을 기준으로 300밀리초 이하의 비율과 목표 달성에 필요한 최소 건수를 계산한다. 건수가 없을 때는 판정을 보류한다.
- `src/components/gpuSimPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="parallelRollout"`에서 유효한 행동 기록에 환경 수를 곱해 새로 모은 양을 구한다. 같은 기록으로 학습을 반복하면 학습 묶음 수가 늘어도 새 경험 수는 그대로다.
- `kind="adapterRank"`에서 층에 붙이는 두 행렬의 크기를 더한 뒤 해당하는 층 수를 곱한다. 랭크가 같아도 입력과 출력 너비가 다르면 값의 개수가 달라진다.
- `kind="countUnits"`에서 성공한 요청 수와 모델 실행 수로 각각 입력 사진 수를 나눈다. 한 요청에 여러 장이 들어갈 수도 있고 여러 요청을 한꺼번에 실행할 수도 있다.
- `kind="bypassMix"`에서 서버 배기와 섞인 뒤의 온도 차이를 배기와 찬 공기의 온도 차이로 나눈다. 두 흐름만 섞이고 비열이 같다는 가정에서 찬 공기의 질량 비율을 구한다.
- `src/components/gpuSequencePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="pixelOverlap"`에서 한 종류의 교집합을 합집합으로 나눈다. 정답과 예측이 모두 비면 점수를 보류한다.
- `kind="packedSteps"`에서 네 길이의 합을 가장 긴 길이의 네 배와 비교한다. 빈칸의 비율은 제거할 수 있는 입력 칸을 나타낸다.
- `kind="ioBinding"`에서 매번 CPU 입력을 보내는 조건에서 GPU 출력 전체를 되가져오는 경우와 장치 안에서 소비하는 경우의 총 전송량을 비교한다.
- `kind="sectorRate"`에서 통계의 섹터 증가분에 512바이트를 곱한다. 측정 시간으로 나누면 전송률, 완료 건수로 나누면 평균 요청 크기다.
- `src/components/gpuLearningPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="cutmixArea"`에서 사진과 붙이는 사각형이 겹치는 칸을 세고 전체 넓이로 나눠 새 사진 쪽의 정답 비율을 구한다.
- `kind="classWeight"`에서 종류 번호로 정답을 준 교차 엔트로피의 가중 손실 합을 각 표본에 적용한 가중치의 합으로 나눈다. 분모가 0이면 평균을 보류한다.
- `kind="taskWaves"`에서 파티션마다 작업 하나를 실행한다고 본다. 같은 길이의 작업이 몇 차례 필요한지와 마지막 차례에 남는 자리를 센다.
- `kind="pendingClock"`에서 조건이 처음 확인된 평가 시각부터 유지 시간을 센다. 그 시간을 채운 뒤 처음 도달한 평가 시각에 경보가 확정된다.
- `src/components/gpuRankingPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="discountedGain"`에서 네 문서의 관련도를 각 순위에 1을 더한 수의 밑이 2인 로그로 나눠 더한다. 관련도가 높은 문서부터 놓았을 때의 합을 기준으로 삼는다. 네 점수가 모두 0이면 비율은 보류한다.
- `kind="sharedLayer"`에서 편향을 포함한 정사각형 선형 층을 여러 번 호출할 때 한 개의 모듈을 공유하는 경우와 호출마다 새 모듈을 쓰는 경우의 매개변수 수와 FP32 저장량을 구한다.
- `kind="prefetchBuffer"`에서 미리 읽기 버퍼가 꽉 찼을 때 원소가 사진 한 장인 경우와 묶음 하나인 경우의 표본 수와 논리 용량을 구한다.
- `kind="podFit"`에서 CPU와 메모리, GPU마다 노드의 여유분을 파드 한 개의 유효 요청량으로 나눈 몫을 구한다. 그중 가장 작은 몫이 세 자원으로 정한 추가 배치 상한이다.
- `src/components/gpuClusterPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="distanceBlock"`에서 표본마다 모든 중심까지의 거리를 FP32로 저장할 때 전체와 한 묶음의 거리 표 크기를 구한다. 표를 한 벌만 쓰며 마지막 묶음이 작아도 한 번으로 센다.
- `kind="oneSided"`에서 실수 한 줄의 길이를 2로 나눈 몫에 1을 더해 한쪽 주파수 배열의 칸 수를 구한다. 입력은 칸당 4바이트, 출력은 복소수 한 칸당 8바이트로 센다.
- `kind="reuseRate"`에서 캐시를 조회하는 비율과 조회한 요청 중 적중하는 비율을 따로 적용한다. 전체에서 재사용한 몫을 빼고 평균 추론 요청량을 초당 처리량과 비교한다.
- `kind="deadlineLeft"`에서 전체 기한에서 처음 시도한 시간과 대기 시간을 빼고 남은 시간과 두 번째 한도 중 작은 쪽을 택한다. 기한이 지났다면 다음 호출을 시작하지 않는다.
- `src/components/gpuConfidencePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="calibrationGap"`은 각 구간의 평균 최고 확률과 정답률의 차이를 구한다. 구간별 차이의 절댓값을 표본 비율로 가중한 값과 전체를 한 구간으로 합쳐 얻은 절대 차이를 비교한다. 기본 예시는 각각 8%p와 0%p다.
- `kind="teacherStorage"`에서 사진마다 4바이트 정답 번호 하나를 보관하는 경우와 변환한 사진마다 모든 종류의 교사 점수를 2바이트씩 보관하는 경우의 크기를 비교한다. 기본 예시는 각각 256 KiB와 128 MiB다.
- `kind="surgeWindow"`에서 희망 파드 수에 추가 비율을 곱해 올림하고 중단 허용 비율을 곱해 내림한다. 두 값으로 배포 중 복제본 수의 상한과 가용 하한 목표를 구한다. 종료 중인 파드는 별도로 센다. 기본 예시는 복제본 수 상한 9개와 가용 하한 목표 6개다.
- `kind="survivalStep"`에서 보드의 첫 고장을 두 시점에 나누어 센다. 각 시점 직전까지 관찰하던 보드 중 고장 없이 남은 비율을 곱한다. 중간에 관찰을 마친 보드는 두 번째 분모에서 뺀다. 기본 예시에서 100일 생존율은 약 83.33%, 200일 생존율은 62.5%다.
- `src/components/gpuAlignmentPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="ctcMinimum"`에서 정답 길이에 바로 앞과 같은 글자가 나오는 횟수를 더해 CTC 최소 길이를 구한다. 두 번째 입력이 첫 번째 이상이면 고치도록 알린다.
- `kind="stepDecay"`에서 첫 회차부터 세며 StepLR을 매 회차 끝에 한 번 부른다. 입력한 회차에서 쓰는 값과 그 직후의 값을 계산한다. 표시할 때 소수점 아래 여덟 자리에서 반올림 오차가 생기지 않도록 정수 비율로 구한다.
- `kind="joinProduct"`에서 사진별 자막 수와 영역 수의 곱을 더해 내부 결합 행 수를 구한다. 모든 사진을 섞은 조합 수와 비교한다.
- `kind="restartDelay"`에서 실패 감지부터 후처리와 대기, 모델 읽기, 시험 추론에 걸리는 시간을 더한다. 프로세스가 다시 시작된 뒤 준비하는 시간은 뒤의 두 구간만 더한다.
- `src/components/gpuProjectionPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="projectionBytes"`에서 표본 수에 특징 폭과 4바이트를 곱한 원본과 좌표, 변환 행렬, 평균을 합한 저장량을 비교한다. 보관할 자료와 학습한 자료를 구분한다.
- `kind="reduceOrigin"`에서 한 곳에 모이는 두 수의 평균과 원래 값까지 넣어 구한 세 수의 평균을 비교한다. 입력을 받지 않은 칸의 값은 남는다.
- `kind="chunkTouch"`에서 0번 행부터 8행씩 청크를 만든다. 처음과 마지막으로 읽을 행의 청크 번호로 압축을 풀 범위를 구한다. 디스크 전송량은 별도로 잰다.
- `kind="updatePartition"`에서 파드 번호가 0부터 시작할 때 경계 이상인 번호만 교체 대상에 넣는다. 이미 교체한 파드가 없는 경우를 계산한다.
- `src/components/gpuFeaturePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="giniSplit"`에서 두 종류의 사진을 나눈 뒤 불순도를 각 가지의 표본 수로 가중한다. 나누기 전후의 값을 모두 100배 눈금으로 비교한다.
- `kind="orderedTriples"`에서 상품마다 사진 수가 같다고 보고 기준 사진과 같은 상품 사진, 다른 상품 사진을 구분해 고르는 경우의 수를 센다.
- `kind="wideGrid"`에서 사진과 특징이 이루는 표의 전체 칸을 구한 뒤 서로 다른 쌍의 관측값 수를 뺀다. 0점은 빈칸에 넣지 않는다.
- `kind="daemonRequests"`에서 기존 수집기와 새 수집기가 잠시 겹친 노드 수만큼 새 요청을 더한다. 전체와 노드 한 대의 메모리 요청량을 구분한다.
- `src/components/gpuCurvePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="aucPairs"`에서 양성 하나와 음성 하나를 고르는 모든 쌍을 비교한다. 양성 점수가 높으면 한 쌍, 동점이면 반 쌍으로 세고 전체 쌍 수로 나눈다.
- `kind="sampleGradient"`에서 평균 손실의 기울기 한 벌과 표본마다 따로 반환한 기울기들의 배열 크기를 비교한다. 원소당 4바이트로 계산한다.
- `kind="elasticBatch"`에서 서버 수와 서버당 프로세스 수, 한 번에 받은 표본 수와 누적 횟수로 한 번의 갱신에 쓸 표본 수를 구한다.
- `kind="interfaceRate"`에서 같은 장치에서 기록한 누적 수신량 차이를 경과 시간으로 나눈다. 십진 단위로 환산하고 값이 작아진 구간은 보류한다.
- `src/components/gpuTagPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="exactSpan"`에서 종류와 구간 양끝이 모두 맞은 이름만 한 번씩 세어 정밀도와 재현율, F1을 구한다. 정답과 예측이 각각 한 곳 이상 있는 경우를 다룬다.
- `kind="xavierRange"`에서 입력 수와 출력 수의 합으로 이득값이 1인 Xavier 균등 분포의 반폭과 전체 길이를 계산한다.
- `kind="blockHalo"`에서 같은 높이의 가로 띠를 세로로 쌓아 내부 경계 양쪽에서 빌리는 화소 수를 센다. 맨 위와 아래는 추가로 채우지 않는다.
- `kind="jobHistory"`에서 성공과 실패에 각각 보관 한도를 적용하고 실행 중인 작업은 별도로 센다. 경과 시간에 따른 삭제는 제외한다.
- `src/components/gpuFoldPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="gridFits"`에서 두 설정의 후보 조합 수에 검증 묶음 수를 곱한다. 전체 훈련 자료로 선택한 설정을 다시 학습하는 한 번을 별도로 더한다.
- `kind="emaRetain"`에서 처음 복사한 값이 100이고 그 뒤에는 20만 들어올 때, 매번 이전 값을 남기는 비율과 갱신 횟수에 따라 처음 값의 몫과 지수 이동 평균을 구한다.
- `kind="cropOutput"`에서 한 변이 256칸인 RGB 사진에서 원소당 1바이트인 원본과 지정한 크기로 잘라 원소당 4바이트로 바꾼 결과 배열의 용량을 비교한다.
- `kind="targetTime"`에서 차례로 진행하는 두 구간 중 준비 시간을 제외한 예산을 구한다. 계산 시간을 이 안에 맞추는 최소 정수 배속과 유한한 배속으로는 불가능한 경우를 구분한다.
- `src/components/gpuWordPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="smoothIdf"`에서 단어가 나온 문서 수와 나오지 않은 문서 수를 더한다. 전체 문서 수와 등장 문서 수에 각각 1을 더한 비의 자연로그에 1을 더해 평활화한 역문서 빈도를 구한다.
- `kind="reduceAxis"`에서 녹음 수, 시간 칸 수와 특징 수를 곱한다. 시간축을 합산한 뒤에는 녹음 수에 특징 수만 곱한다.
- `kind="stringOffsets"`에서 Arrow의 일반 문자열 열에서 행 수보다 하나 많은 경계에 4바이트씩 배정한다. 여기에 문자 데이터를 더한다. 유효 비트맵과 패딩은 제외한다.
- `kind="freeAvailable"`에서 남은 블록과 일반 사용자가 쓸 수 있는 블록의 차이를 구한다. 단위 크기는 4 KiB로 둔다. 일반 사용자 몫이 남은 블록 수보다 크면 입력 확인을 안내한다.
- `src/components/gpuNeighborPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="distanceVote"`에서 가 한 표와 같은 거리에 있는 나 여러 표를 비교한다. 양의 거리에 한해 단순 득표율과 거리 역수를 적용한 득표율을 구한다.
- `kind="fourPixels"`에서 위쪽 두 화소와 아래쪽 두 화소의 밝기를 각각 가로로 보간하고 두 결과를 세로 위치에 맞게 섞는다.
- `kind="rowGroup"`에서 한 파일에 마지막 묶음만 짧을 수 있도록 행을 채운다. 전체 행 수를 묶음 크기로 나누어 올림하고 낱개 값이 든 열 수를 곱한다.
- `kind="syscallSize"`에서 같은 관측 구간의 rchar 증가량을 syscr 증가량으로 나눠 호출당 평균을 구한다. 호출이 없으면 평균을 정의하지 않는다.
- `src/components/gpuLogitPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="linearScore"`에서 두 특징에 각각 2와 음수 1을 곱해 합친 뒤 2를 뺀다. 이 점수에 시그모이드 함수를 적용해 양성 확률을 구한다.
- `kind="requestedBytes"`에서 한 건에 요청한 바이트와 배정한 블록의 바이트에 각각 같은 건수를 곱한다. 한 건당 배정량이 요청량보다 작으면 입력을 다시 확인한다.
- `kind="dtypeWidth"`에서 원소 하나에 쓰는 바이트 수와 배열의 행과 열 수를 곱한다. 파일 시작부터 첫 숫자 직전까지가 128바이트인 경우의 총길이를 구한다.
- `kind="arrayThrottle"`에서 동시 작업 수는 배열 크기와 실행 상한 중 작은 값이다. 작업당 GPU 수로 동시 필요량을 구하고 같은 시간씩 걸리는 작업을 묶어서 실행하는 차례를 센다.
- `src/components/gpuSamplePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="classMass"`에서 종류별 사진 수에 한 장의 가중치를 곱한다. 불량 쪽 합을 전체 가중치 합으로 나누면 다음 한 장이 불량일 확률이다.
- `kind="offsetWarp"`에서 32바이트 구간 경계를 기준으로 4바이트씩 읽는 연속 스레드의 첫 원소와 마지막 원소가 걸친 구간 수를 센다.
- `kind="queueBound"`에서 대기열 한도에서 기다리는 건수를 빼면 빈칸 수가 나온다. 기다리는 건수와 이미 꺼내서 처리 중인 건수를 더하면 아직 끝나지 않은 건수다.
- `kind="quotaFit"`에서 자원별로 남은 할당량을 한 파드의 요청량으로 나눠 내린다. 두 수 중 작은 쪽이 추가로 승인할 수 있는 파드 수다.
- `src/components/gpuBoostPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="boostRate"`에서 같은 잎에 들어간 두 작업의 시간 평균을 구하고 현재 예측과의 차이에 보정 비율을 곱해 더한다.
- `kind="rotateTable"`에서 위치 수와 회전 쌍 수에 사인과 코사인 두 값의 바이트 수를 곱한다. 두 자리로 각각 복제하면 원본 표의 두 배다.
- `kind="packedFloat"`에서 4바이트 실수마다 붙는 표식과, 표식 하나에 길이를 적고 실수를 한꺼번에 넣는 방식을 비교한다.
- `kind="childOverlap"`에서 두 구간의 길이를 더한 뒤 겹친 시간을 한 번 뺀다. 상위 구간에서 그 값을 빼면 어느 자식에도 포함되지 않은 시간이 남는다.
- `src/components/gpuStatePathPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="evidenceState"`에서 혼잡과 한산으로 나누어 긴 응답이 나올 확률을 합한다. 그중 혼잡하면서 응답이 긴 경우의 몫을 구한다.
- `kind="alphaMix"`에서 알파 값을 255로 나눈 비율만큼 앞 색을 반영하고 나머지는 배경색으로 채운다. 8비트 성분 하나의 코드값을 정수로 반올림한다.
- `kind="replicaAxis"`에서 전체 크기를 분할 축의 크기로 나누면 한 장치가 맡는 양이다. 전체에서 모든 조각을 몇 벌씩 갖는지 따로 센다.
- `kind="numaCounts"`에서 각 노드에서 센 쪽수에 4 KiB를 곱해 미비바이트로 바꾼다. 이 예의 쪽 크기는 한 영역에 적용한 가정이다.
- `src/components/gpuResamplePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="rateLength"`에서 입력 표본 수에 출력 표본율을 곱하고 입력 표본율로 나눈 뒤 올린다. 처음부터 끝을 제외한 구간까지 출력할 표본 수다.
- `kind="lossScale"`에서 배율을 곱해 구한 기울기를 그때 쓴 배율로 나눈다. 입력은 확대된 기울기의 양수 성분 하나와 기록한 배율이다.
- `kind="matchCoords"`에서 시작 분과 길이를 알면 두 구간이 겹치는 시각의 개수를 구할 수 있다. 두 길이의 합에서 공통 개수를 한 번 빼면 합집합 크기가 된다.
- `kind="lowerPods"`에서 현재 노드의 빈 GPU 수와 더 낮은 순위의 파드가 요청한 GPU 수를 더한다. 이 상한을 넘는 요청에는 부족한 수를 표시한다.
- `src/components/gpuMatchingPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="assignTotal"`에서 두 작업이 각자 한 장씩 쓴다. 첫 배정의 GPU 사용 시간 합계와 두 장비를 맞바꾼 경우의 합계를 GPU분으로 비교한다.
- `kind="repeatPrune"`에서 처음에는 전체 칸 수, 다음에는 남은 칸 수에 가릴 비율을 곱한다. 가장 가까운 정수로 반올림하되 정확히 중간이면 짝수 쪽으로 맞춘다.
- `kind="messagePrefix"`에서 압축하지 않은 gRPC 메시지 한 개에 길이와 압축 표시가 5바이트 붙는다. 직렬화된 본문 길이에 이 값을 더하고 메시지 수만큼 곱한다.
- `kind="taskSlice"`에서 스케줄러 누적 기록에서 실행 시간 증가분을 마이크로초로 바꿔 실행 횟수 증가분으로 나눈다. 횟수가 늘지 않았으면 평균을 내지 않는다.
- `src/components/gpuBandPlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="residualRank"`에서 표본 수에 목표 비율을 곱해 올린 순번과 표본 수에 1을 더한 뒤 같은 방식으로 구한 보정 순번을 비교한다. 표본 수를 넘으면 해당 순번의 오차가 없다.
- `kind="replayLayers"`에서 재진입 방식으로 순차 모델을 나눈다. 앞쪽 구간에 고르게 들어가는 층 수에 마지막을 제외한 구간 수를 곱한다.
- `kind="indexBytes"`에서 샤드 안의 두 방향 자리 수를 곱하고 한 자리마다 위치와 길이에 8바이트씩 쓴다. 색인 전체에 검사값 4바이트를 한 번 더한다.
- `kind="unitInterval"`에서 두 양의 누적값이 각각 나타내는 512바이트 단위의 범위를 구한다. 누적값이 줄지 않는 범위에서 구간의 최솟값과 최댓값을 구한다.
- `src/components/gpuBenchTimePlans.ts`의 네 계산기는 `GpuPlan.astro`를 쓴다. `kind="meanDraw"`에서 같은 번호를 여러 번 골라도 되는 복원 추출로 원래 세 기록과 다시 뽑은 세 기록의 평균을 비교한다.
- `kind="pipeFill"`에서 단계마다 시간이 같은 순전파에서 묶음 수와 단계 수를 더하고 1을 빼면 전체 시간 칸 수다. 이 값에서 묶음 수를 빼면 GPU 한 장의 빈칸 수다.
- `kind="windowCopies"`에서 시작은 포함하고 끝은 제외한다. 0분부터 같은 간격으로 시작하는 구간 중 한 결과가 들어가는 첫 시작 시각과 구간 수를 구한다.
- `kind="powerArea"`에서 처음 전력을 유지한 경우와 두 순간 전력을 직선으로 이은 경우의 에너지를 줄 단위로 비교한다. 두 번째 방법은 두 전력의 평균에 경과 시간을 곱한다.
- `src/components/FabricCapacity.astro`는 리프 스위치 하나의 단방향 명목 대역폭을 비교한다. 하향 합계를 상향 합계로 나누며, 상향 링크가 하나만 있을 때 그 링크를 잃으면 연결이 끊긴다. 표시 단위와 본문 예시를 함께 검산한다.
- 개념을 그림과 쉬운 비유로 설명하고, 실제로 어떤 판단에 쓰이는지 수치 예제를 넣는다. 가정값, 제품 사양, 표준의 정의를 구분하고 공식 자료와 확인일을 남긴다. 전기 설비의 실제 작업 절차는 다루지 않는다.
- `src/components/RackEstimate.astro`는 서버만 IT 부하로 가정한 교육용 예시다. 기본값을 바꿀 때는 정적 표시와 길잡이의 계산 과정도 맞춘다. 마지막 랙이 덜 찬 경우와 전체 서버가 한 랙보다 적은 경우도 확인한다.

## 2. Mermaid 함정 (실제로 겪은 것)

| 증상 | 원인 | 해결 |
|---|---|---|
| `ai-wiki\notes`가 줄바꿈으로 깨짐 | 노드 글자 안의 `\n` `\t`가 이스케이프로 처리됨 | 그림 안에서는 `\n` `\t`로 시작하는 백슬래시 조합을 쓰지 않는다. 다른 폴더 이름을 쓰거나 `/`로 쓴다 |
| 구문 오류 | 노드 글자에 `> \| & ( ) "`가 들어감 | 노드 글자를 큰따옴표로 감싼다: `A["ls -l > out.txt"]` |
| 그림이 가로로 납작하고 글자가 작음 | `LR`로 노드 5개 이상이 한 줄로 이어짐 | `flowchart TB`로 세로 배치한다 (ipconfig·ping, venv 단계 그림) |
| 그림이 세로로 너무 김 | `TB` 안에 subgraph가 여러 개 쌓임 | `LR`로 바꾸거나 subgraph를 뺀다 (embedding, vector-db) |
| subgraph의 `direction`이 무시됨 | subgraph 안 노드가 바깥과 연결되어 있음 | subgraph 방향 지정에 기대지 않는다. 전체 방향으로 조정한다 |
| 나란히 놓으려던 두 묶음이 위아래로 쌓임 | 둘 사이에 `-.-x` 같은 연결선을 그음 | 연결선을 빼고 관계는 그림 아래 문장으로 설명한다 (python-venv) |
| 연결 없는 subgraph 두 개가 소스와 반대 순서로 쌓임 | 나중에 정의한 subgraph가 위에 그려짐 | 위에 보여야 할 것을 소스에서 나중에 정의한다 (mixture-of-experts) |
| 노드 글자 안의 명령 예시를 작은따옴표로 바꿔 씀 | 큰따옴표가 노드 경계와 겹침 | 실제 명령과 다르게 보이면 안 된다. `#quot;`로 큰따옴표를 쓴다 (netstat의 `tasklist /fi #quot;pid eq 1234#quot;`) |
| 노드 글자가 단어 중간에서 끊기고(`계/산`, `파/일`) TB 그림이 600~900px로 길어짐 | Mermaid 12의 `flowchart.wrappingWidth` 기본값이 120px라 한글 7~8자마다 줄바꿈됨. 한글은 아무 글자에서나 줄이 바뀐다 | 배치 9에서 `astro.config.mjs`에 `mermaidConfig: { flowchart: { wrappingWidth: 240 } }`을 넣었다(전체 그림의 끊긴 노드 392개 → 63개). 그래도 노드마다 `<br/>` 기준 2줄 이하, 한 줄은 한글 12자 안팎(약 240px 안)으로 쓴다. 자세한 설명은 그림 아래 문장으로 옮긴다 (kv-cache, rlhf, diff, llm-serving) |
| 상자 폭이 넓어진 뒤 LR 그림이 본문 폭(688px)보다 넓어져 글자가 작게 축소됨 | LR로 긴 노드 4~5개를 한 줄로 이음 | 그림 폭은 688px 안에 들게 한다. 넘으면 TB로 바꾸거나 노드를 줄인다. 4절의 측정 스크립트에서 축소 비율 0.75 미만이면 고친다 |
| 판단 마름모(`{...}`)가 들어간 그림이 900px 넘게 길어짐 | 마름모는 글자를 담으려고 크게 그려지고, 2줄이면 더 커짐 | 마름모 글자는 1줄, 짧은 질문("통과?")으로 쓰고 검사 항목은 옆 상자나 본문으로 뺀다 (guardrails) |
| 마름모 글자가 3자여도 그림이 길어짐 | 마름모는 글자 길이와 상관없이 높이가 약 174px | TB 한 줄기에 마름모는 하나만 둔다. 건너뛰는 단계는 마름모 대신 점선 화살표(`-. 필요 없으면 생략 .->`)로 그린다. 그래도 800px을 넘으면 그림을 단계 기준으로 둘로 나눈다 (partnership-mou) |
| 비즈니스 흐름 그림(단계 8~9개)이 880~910px | `<br/>` 2줄 노드를 TB로 8~9개 이음 | 노드를 `단계 · 짧은 설명` 1줄로 쓴다(740~770px로 줄어듦). 자세한 설명은 단계별 표로 옮긴다 (order-to-cash, government-grants) |
| 구조 설명 그림이 오히려 헷갈림 | 추상적인 상자만 나열함 | 실제 예시(`s/8080/9090/g`)를 부분별로 풀어 주는 그림으로 그린다 (sed) |

| 본문의 `31~60일, 61~90일`이 취소선(<del>)으로 보임 | 한 문단에 `~`가 두 개 있으면 GFM이 그 사이를 취소선으로 바꿈 | 범위 표시 물결표는 `\~`로 쓴다. 빌드한 `dist` 본문에 `<del>`이 0개여야 한다 (order-to-cash, decision-authority, biz3에서 발견) |
| 이미 없어진 기관 이름을 씀 | 옛 법령의 기관(예: 소프트웨어사업분쟁조정위원회, 2009년 폐지)을 그대로 인용 | 기관·위원회 이름은 현행 법령으로 있는지 확인한다 (biz5) |
| 바뀐 소관 부처 이름 | 2025년 10월 방송통신위원회 → 방송미디어통신위원회, 2025년 10월 통계청 → 국가데이터처, 한국기업데이터 → 한국평가데이터(KoDATA), 2026년 계약예규 소관 기획재정부 → 재정경제부처럼 부처 이름이 바뀜. 예규는 부처명 없이 `계약예규 「용역계약일반조건」`처럼 쓴다 | 소관 부처 이름도 law.go.kr 현행 기준으로 확인한다 (biz5) |
| 1~2년 전 지식으로 쓴 제도·정책이 이미 바뀜 | 간이지급명세서 매월 제출 유예(2026년 지급분까지 반기), 크롬 서드파티 쿠키 폐지 철회처럼 최근에 바뀐 제도 | 세무·4대보험·플랫폼 정책은 작성 시점에 최신 자료로 다시 확인한다 (biz8) |
| `$$...$$` 수식이 그대로 보임 | remark-math·KaTeX를 쓰지 않음 | 공식은 인라인 코드나 불릿으로 쓴다 (biz4) |

자동 검사 — Mermaid 블록 안의 `\n` `\t` `\r` 백슬래시 조합 찾기 (출력이 없어야 한다. 단 `copy.mdx`의 `\r`은 문제없이 그려지는 것을 확인했다):

```
python -c "import re,glob;[print(f,b) for f in glob.glob('src/content/docs/**/*.mdx',recursive=True) for m in re.finditer(r'```mermaid\n(.*?)```',open(f,encoding='utf-8').read(),re.S) for b in re.findall(r'\\\\[ntr]',m.group(1))]"
```

## 3. 내용 정확성 (검토에서 실제로 고친 것)

- **이스케이프 설명은 누가 무엇을 받는지까지 정확히 쓴다.** find의 `\;`: `;`는 find에게 넘기는 `-exec`의 끝 표시이고, 백슬래시는 bash가 `;`를 명령 구분자로 먹지 않게 막는다.
- **예시 코드의 주석은 명령이 실제로 하는 일과 일치해야 한다.** 워커 원고에서 "빈 폴더", "상태 확인 결과"처럼 명령과 다른 주석이 나왔다. 주석은 옵션 하나하나와 대조한다.
- 확실하지 않은 옵션이나 동작은 쓰지 않는다. GNU와 macOS(BSD)가 다른 옵션은 차이를 밝힌다 (`sed -i`).
- 배치 5 검토에서 고친 것(같은 실수를 반복하지 않도록):
  - 주석이 "한 번에 이름까지 확인"이라는데 명령은 PID만 보여 줌, "공백 없는 파일 목록"이라는데 실제로는 공백 있는 이름을 안전하게 넘기는 명령 → 주석은 실제 출력 기준으로 쓴다.
  - `ss -tlnp`의 `-l`을 주석에서 빠뜨림, netstat `-b`를 "PID 대신"이라고 씀 → 옵션 글자 하나하나를 주석과 대조한다.
  - MoE 전문가를 "코드·논리 담당"처럼 사람의 주제로 표시 → 실제 전문가는 학습으로 역할이 정해지고 주제별로 뚜렷이 나뉘지 않는다. 비유를 쓰면 실제와 다른 점을 한 문장으로 밝힌다.
  - 그림 속 예시 숫자(어텐션 비중 0.2/0.8)가 실제 값처럼 보임 → "예시 숫자"라고 밝힌다.
  - "마스킹하면 점수가 0" → 정확히는 소프트맥스 전에 점수를 음의 무한대로 만들어 비중이 0이 된다. 수식 단계가 있는 설명은 어느 단계의 값인지 정확히 쓴다.
- 배치 6: 지시서에 "주석은 실제 출력 기준, 옵션 글자 전부 설명, 가능한 명령은 직접 실행"을 넣자 주석 오류가 1건(type-more bash 탭 주석에 없는 명령 설명)으로 줄었다. 이 규칙은 CLI 지시서에 계속 넣는다.
- 배치 7 검토에서 고친 것:
  - `Restart-Computer -Delay`를 "재시작 전 대기"로 설명 → 실제로는 `-Wait`와 함께 쓰는 확인 간격. 이름만 보고 옵션 뜻을 짐작하지 말고 도움말(`Get-Help -Parameter`)로 확인한다.
  - 심볼릭 링크 그림이 하드 링크처럼 데이터를 바로 가리킴 → 그림과 본문 설명이 같은 말을 하는지 대조한다.
  - 메모리 표의 "32GB면 70B급"이 본문 어림 공식(70 × 0.5 = 35GB + 여유)과 모순 → 표 숫자는 본문 공식으로 다시 계산해 본다.
  - "프롬프트 캐싱(KV 캐시)"처럼 다른 페이지에서 구분한 개념을 한데 묶음 → 이미 있는 페이지의 정의와 맞춘다.
- 배치 8: 배치 7에서 가이드에 적은 "프롬프트 캐싱(KV 캐시)" 묶음 실수가 다른 워커 원고에 그대로 다시 나왔다. 가이드를 읽게 하는 것만으로는 부족하다. 지시서 완료 증거에 "3절 항목을 원고와 하나씩 대조한 결과"를 넣는다. CLI 쪽은 옵션을 도움말로 확인하게 하자 내용 오류가 0건이었다.
- 배치 9 검토에서 고친 것:
  - nslookup 예시 출력에서 `Non-authoritative answer:`를 `Server:`/`Address:`보다 위에 씀 → 실제 출력의 **줄 순서와 형식**까지 맞춘다. 같은 예시 값(IP)은 그림·표·예시에서 하나로 통일하고, 바뀔 수 있는 값은 "예:"를 붙인다.
  - `nohup · disown` 화살표가 "로그 파일로 저장" 노드로 감 → 한 화살표에 여러 명령을 묶으면 도착 노드 글자가 그 명령 모두에 맞는지 확인한다(disown은 로그를 남기지 않는다).
  - AI 4쪽은 내용 오류 0건. 지시서의 "3절 자기 점검"을 계속 넣는다.
- 배치 10 검토에서 고친 것:
  - `watch -e`를 "오류면 종료"로 씀 → 실제로는 화면 갱신을 멈추고 키를 누르면 종료. 옵션 설명은 도움말 문구를 그대로 옮긴다.
  - cmd 변수 확장을 "줄을 읽는 순간 값이 바뀐다"처럼 모호하게 씀 → 무엇이 언제 무엇으로 바뀌는지(줄 실행 전에 `%errorlevel%`를 그 시점 값으로 바꿔 넣음) 정확히 쓴다.
  - AI 4쪽, CLI 6쪽 모두 큰 내용 오류 없음. Claude 워커는 그림 측정(폭·줄바꿈)까지 스스로 해서 보고했다.
- 배치 11: AI 4쪽·CLI 6쪽 모두 내용 오류 0건. 지시서에 "시스템을 바꾸는 명령은 실행하지 말고 도움말·조회만, 권한 변경은 임시 폴더에서만, 출력의 사용자·PC 이름은 예시 값으로"를 넣자 워커가 실행한 것과 못 한 것을 페이지에 "미확인"으로 정확히 나눠 적었다. 예전 그림의 줄바꿈 노드 63개를 모두 정리해 전체 227개 그림에서 줄바꿈 0, 높이 800px 초과 0이 됐다.
- 배치 12: AI·CLI 모두 내용 오류 0건, 전체 그림 254개가 줄바꿈·높이 초과·0.85배 미만 축소 모두 0. CLI 워커가 실수로 `systemctl start cron`을 sudo 없이 한 번 실행했다(상태 변화 없음, 팀장이 `ActiveEnterTimestamp`로 확인). 지시서의 "바꾸는 명령 금지"에 **sudo 없이도 실행하지 않는다**를 명시한다. 두 워커가 같은 임시 폴더(`~/ego/b12`)를 써서 측정 스크립트를 덮어쓴 일도 있었다 → 지시서에 워커별 임시 폴더 이름(`batchN-ai`, `batchN-cli`)을 정해 준다.
- 위험한 옵션은 `Aside type="caution"`으로 경고한다 (`robocopy /mir`는 대상 쪽 파일을 지움, `del /s`, `rm -rf`).
- 비즈니스 배치 biz1(12-18, Claude 워커 2명, 11쪽): 내용 오류 0건. 확인 못 한 금액·비율(수의계약 기준 금액, 자부담 비율, 마켓플레이스 수수료 등)은 워커가 스스로 빼고 목록으로 보고했다. 남긴 숫자는 출처 확인한 협상적격자 85% 하나뿐이다.
- 비즈니스 배치 biz2(12-19, Antigravity 워커 2명, 10쪽): 내용 오류 0건. 재무 3표(손익·재무상태·현금흐름)를 같은 가상 회사로 이어 쓰게 하자 검산이 쉬워졌다. 출처 확인 못 한 단가·요율·세율은 워커가 빼고 보고했다. SW 대가 산정의 FP 단가 구성은 팀장이 KOSA 원문과 대조하지 못했다.
- 비즈니스 배치 biz3·biz4(12-19, Antigravity 4명, 20쪽): 팀장이 외부감사 대상 기준(시행령 제5조, 4개 중 2개 이상)을 틀렸다고 돌려보냈으나 워커가 law.go.kr 원문으로 확인한 결과 원고가 맞았다. 팀장 기억으로 법령을 고치라고 지시하지 말고, 의심되면 원문 확인을 요청한다.
- 비즈니스 배치 biz5~8(12-19, Antigravity 워커 8명, 40쪽): 내용 오류 0건. 워커가 초안의 굵은 글씨 깨짐을 배치마다 8~16군데씩 스스로 잡았다. dist 검사(2-1)가 없으면 그대로 배포됐을 것이다. 비즈니스 탭은 82쪽.
- 비즈니스 배치 biz9(12-23, Antigravity 워커 5명, 10쪽, `biz/cases` 그룹 신설): 큰 오류는 없었지만 **올해 하반기에 바뀐 제도**가 초안에서 여러 건 빠졌다(PG 정산자금 외부관리 2026-12-17 시행, 게임산업법 2026-10-20 공포, 인적용역 원천징수 3.3% → 2.2% 2027-01-01 지급분부터). 법·세금이 나오는 쪽은 지시서에 "올해 하반기 시행분과 내년 시행 예정분을 검색해 넣는다"를 적고, 병합 전에 팀장이 한 번 더 검색한다. 공포일·법률 번호는 law.go.kr에서 본 것만 쓴다. 사례형 쪽은 본문 이야기의 숫자(고객 수, 금액)가 표와 맞는지 따로 대조한다.
- 비즈니스 배치 biz10(12-23, Antigravity 워커 5명, 10쪽): 팀장이 병합 때 고친 것 5곳. 대부분 **한 쪽 안에서 앞뒤가 안 맞는 것**이었다(텀시트 1번 조항의 조건과 2번 조항의 발행가, 폐업 사례의 D−일과 M개월 표시, "추가 주식 8배"를 "전환 주식 8배"로 씀, 고정비를 못 메운 구간을 "보낼수록 적자"로 씀, 옛 명칭 "근로자의 날"(2025-11 노동절로 변경)). 검산은 식 하나하나보다 조항·표·본문 사이를 대조할 때 걸린다. 연결선 라벨이 길면 줄이 바뀌어 그림 높이가 800px을 넘는다(카페 896px → 라벨을 줄여 672px). PowerShell에서 `bash`는 WSL로 실행되어 `C:/...` 경로를 못 찾으니 `C:\Program Files\Git\bin\bash.exe`를 쓴다. `astro preview`는 이미 떠 있는 서버가 있으면 새로 뜨지 않으므로 `python -m http.server <포트> --bind ::1 -d dist`로 띄워 잰다. 비즈니스 탭은 102쪽.
- 비즈니스 배치 biz11(12-23, Antigravity 워커 5명, 10쪽): 중간에 활성 계정이 무료 계정으로 바뀌어 워커가 모두 `modelUnavailable`로 멈췄다. 무료 계정에는 Neon 모델이 없으므로 메시지로 재개하지 말고 `--model gemini-helium-high`로 새 워커를 띄워 이어받게 한다(초안과 커밋 안 된 파일이 워크트리에 남아 있어 그대로 이어 갔다). 인라인 코드 안의 `\~`는 역슬래시가 화면에 그대로 보인다 → 인라인 코드 안에서는 `~`를 그냥 쓰거나 문장으로 푼다(`check.py`는 못 잡는다). 돈 계산 검산은 `float`이 아니라 `Decimal`로 한다(절사·반올림 1원 차이). `measure.py --shot`은 파일을 저장하지 않으므로 스크린샷은 ego-browser로 따로 찍는다. 시행일이 여러 개인 개정법은 조문마다 부칙을 확인한다(전자상거래법 제21312호: 본칙 2026-07-21, 국내대리인 제20조의5는 2027-01-21).
- 비즈니스 배치 biz12(12-24, 10쪽): Antigravity 한도가 모두 차서 팀장(Claude)이 워커 없이 직접 썼다. 머리말 `description:`을 큰따옴표로 시작하면(`"비싸다", ...`) YAML 오류로 빌드가 멈춘다 → 따옴표 없이 시작한다. 법령은 국가법령정보에서 현행 본문을 받아 확인했고, 최근 바뀐 것은 광고성 정보 전송 위반 과징금(정보통신망법 제50조의9, 2026-10 시행), 은행 대출금리 산정 제한(은행법 제30조의3, 2026-07-01 시행), 예금자보호 한도 1억 원(2025-09-01)이다. 비즈니스 탭은 목차 포함 122쪽.
- 비즈니스 배치 biz13(12-24, Antigravity 워커 5명, 10쪽): 법령은 검색 요약이 아니라 국가법령정보 원문으로 확인한다. 검색 요약에는 아직 통과하지 않은 개정안(공정거래법 과징금 비율)이나 옛 규정(연구소 변경신고 14일, 현행은 30일)이 섞여 나온다. 확인 도구는 `~/ego/biz13/law.py`(`python -I law.py "<법령명>" <저장할 파일>`)이고, 원고 자체 검사는 `~/ego/biz13/lint.py`다. 알아둘 점: ① 법령 이름의 가운뎃점은 `ㆍ`(U+318D)라서 `·`로 찾으면 안 나온다. ② 시행일이 여러 개인 개정법은 미래 시행본이 먼저 열릴 수 있어 화면의 현행 시행일(`frm_efYd`)을 확인한다. ③ 받은 본문에는 별표 금액표가 빠져 있으므로 별표 첨부파일을 따로 본다. ④ 의무와 면제 기준이 법과 시행령에 나뉘어 있을 수 있다(외부감사법 제8조는 1천억 원, 시행령 제9조는 5천억 원). 워커는 링크할 쪽의 제목을 짐작해 쓰는 일이 많으므로, 병합 때 링크 글자를 실제 제목과 대조한다(이번에 10쪽 중 7쪽에서 고침). 비즈니스 탭은 목차 포함 132쪽.
- 비즈니스 배치 biz15(12-24, Antigravity 워커 5명, 10쪽): 인용한 법령은 팀장이 원문과 대조했고 조문 오류는 없었다. 병합 때 고친 것은 대부분 **쪽과 쪽 사이의 어긋남**이다. 같은 가상 회사를 여러 워커가 나눠 쓰면 지점 수(10곳·8곳)나 줄거리(한쪽은 사업 중단, 다른 쪽은 운영 중)가 갈린다 → 지시서에 회사 이름뿐 아니라 지점 수·사업 상태 같은 기본 설정도 정해 준다. 근거 없는 수치 표현("절반 이하로 떨어짐", "5~8명이면 반복")과 한계를 넘은 숫자를 "딱 감당할 만하다"고 쓴 문장도 고쳤다. `law.py`에 없는 시행일을 넣으면 `Error` 7바이트만 저장하고 정상 종료하므로 파일 길이를 확인한다. 별표는 PDF를 받아 `pdftotext -layout`으로 읽는다. 비즈니스 탭은 목차 포함 152쪽.
- 비즈니스 배치 biz16(12-24, Antigravity 워커 10명, 30쪽): 회사 기본 설정(직원 수·지점 수·사업 상태·마감 시각)을 지시서에 적어 두니 쪽 사이 어긋남이 크게 줄었다. 그래도 같은 회사의 단가는 쪽마다 달라질 수 있으므로(부가세 포함 여부, 배달 방식) 서로 링크하는 쪽에는 가정이 다르다는 문장을 넣는다. 내용 오류 1건: 퇴직금 쪽이 육아기 근로시간 단축으로 퇴직금이 줄어든다고 썼는데, 「남녀고용평등법」 제19조의3 제4항은 그 기간을 평균임금 산정기간에서 뺀다 → **인용한 조문이 맞아도 그 옆의 예시가 다른 법과 부딪치지 않는지** 본다. 나머지는 "가장·급격히·큰 이유" 같은 단정과, 그림과 본문의 판정 기준이 다른 곳이었다. 워커가 찾은 함정: ① JSX 속성(`title`·`description`) 안의 `~`는 `\~`로 쓰지 않는다(역슬래시가 그대로 보인다). ② `㎡`·`%`처럼 기호로 끝나는 굵은 글씨 뒤에 조사가 붙으면 깨지므로 조사까지 굵게 쓴다. ③ 본칙만 보지 말고 부칙의 특례를 같이 읽는다(중소기업퇴직연금기금 100명 미만은 2027년부터). ④ 공포됐지만 시행 전인 조문은 현행 본문에 없으므로 개정문(`lsRvsDocInfoR.do`)으로 확인한다. ⑤ 산식·표가 이미지인 조문은 내려받은 글자에 빠져 있고, 별표는 PDF로 받는다. ⑥ `lint.py`는 문제가 있어도 0으로 끝나므로 출력의 "문제 0"을 본다. 비즈니스 탭은 목차 포함 182쪽.
- 비즈니스 배치 biz17(12-24, 팀장이 직접 작성, 30쪽, 182→212쪽): 글을 4~5천 자로 줄이고 그림을 2~3개 넣었다. 본문 계산은 인라인 코드에 `식 = 결과` 꼴로 적어 스크립트로 모두 다시 계산했다. 식 안에는 만·원 같은 단위를 넣지 않고 결과 뒤 코드 밖에 적어야 자동 검산이 된다. 나눗셈 마름모에서 갈래가 셋 이상이면 연결선 라벨 대신 노드에 조건을 적는 편이 폭이 좁다.
- 비즈니스 배치 biz18(12-24, 팀장이 직접 작성, 30쪽, 212→242쪽): biz17과 같은 형식. 표를 만든 가정(매출, 비율)이 본문에 없으면 독자가 따라 계산할 수 없으므로 가정도 함께 적는다. 목차 `biz/index.mdx`에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz19(12-24, 팀장이 직접 작성, 30쪽, 242→272쪽): biz18과 같은 형식. 링크 대상이 실제로 있는 글인지 원고 단계에서 한 번에 확인한다. 법 조문은 원문을 확인한 것만 적는다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz20(12-24, 팀장이 직접 작성, 30쪽, 272→302쪽): biz19와 같은 형식. 가로 그림(LR)은 네 칸까지만 쓰고, 다섯 칸부터는 세로로 그린다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz21(12-25, 팀장이 직접 작성, 30쪽, 302→332쪽): biz20과 같은 형식. "왼쪽·셋째 칸"처럼 그림을 가리키는 문장은 빌드한 화면을 보고 맞춘다. 표의 합계와 손익은 원고와 따로 다시 계산해 확인한다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz22(12-25, 팀장이 직접 작성, 30쪽, 332→362쪽): biz21과 같은 형식. 노쇼 위약금처럼 법이 아닌 권고 기준은 "권고 기준"이라고 밝힌다. 조문 표가 그림으로만 실린 숫자(안전보건 교육 시간 등)는 확인하지 못하면 적지 않는다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz23(12-25, 팀장이 직접 작성, 30쪽, 362→392쪽): biz22와 같은 형식. 아직 국회를 통과하지 않은 법안(정년 연장)은 "통과되지 않았다"와 확인한 달을 함께 적는다. 끝나는 날이 있는 제도(유류세 할인)는 끝나는 날을 적는다. 반올림한 금액은 검산 스크립트로 한 번 더 맞춘다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz24(12-25, Antigravity 워커 5명이 원고 작성, 팀장이 검토, 30쪽, 392→422쪽): 워커는 축약 원고(`~/ego/biz24/src`)와 검산 파일(`chk`)만 쓰고 `one.py`로 스스로 검사한다. 계산은 거의 다 맞았지만 까닭을 설명하는 문장과 전후 비교의 기준이 틀린 곳이 있었다(재발을 뺀 수와 안 뺀 수를 비교, 함께 결근하면 결근한 날이 더 잦아진다는 말 등). 본문의 "때문입니다"와 앞뒤 비교를 특히 대조한다. 목차에 읽기 표 하나와 구성 목록을 더했다.
- 비즈니스 배치 biz25(12-25, Antigravity 워커 10명이 3쪽씩 작성하고 다른 모델의 워커 10명이 바꿔 읽음, 30쪽, 422→452쪽): 원고(`~/ego/biz25/src`)를 다른 모델이 읽고 `rev/*.md`에 OLD·NEW·WHY로 적으면 팀장이 골라 `rcheck.py --apply`로 넣는다. 검산을 통과한 원고에서 70곳 넘게 나왔다. 숫자는 맞아도 견주는 기준이 다른 곳(열 명 전체와 한 명당, 할인한 둘째 해와 정가), 조건이 빠진 결론, 그림 노드의 이익·손해가 뒤바뀐 곳이 많았다.
- 비즈니스 배치 biz26(12-25, 작성·교차 검토 방식은 biz25와 같음, 30쪽, 452→482쪽): 제미나이 한도가 비면 팀장이 직접 쓰고(12쪽), 남은 한도는 교차 검토에 먼저 쓴다(25곳 고침). 한도로 멈춘 워커는 `worker-stop`으로 닫아야 며칠 뒤 저절로 이어서 원고를 다시 건드리지 않는다.
- 비즈니스 배치 biz27(12-26, 30쪽, 482→512쪽): 원고는 Gemini Helium 워커 10명, 교차 검토는 Claude/GPT 주간 한도가 84%라 Gemini Neon 워커 10명이 맡았다(114곳 고침, 팀장 20곳). 검토가 자주 찾은 것: 고정비와 변동비를 섞음, 한 번 드는 돈과 해마다 드는 돈을 맞댐, 안 팔린 물건에 포장·배송비까지 넣음, 그림의 원인과 결과 화살표가 뒤바뀜. 점검에서 놓칠 뻔한 것 두 가지: 화면 점검 목록(`review.mjs`)이 옛 배치 그대로여도 "통과"가 나왔다(이제 `mk.py`가 만들고 `ship.sh`가 `pages.txt`와 맞춰 본다). 한 줄에 `**가**`와 `(**나**)`가 함께 있으면 변환기가 짝을 잘못 묶어 굵은 글씨가 번졌다(`gen.py`를 고치고 `ship.sh`에 검사를 넣음).
- 비즈니스 배치 biz28(12-26, 30쪽, 512→542쪽): 원고는 Gemini Helium 워커 10명, 교차 검토는 Gemini Neon 워커 10명이 맡았다(97곳 고침, 팀장 10곳). 검토가 자주 찾은 것: 그림에서 까닭과 결과의 위아래가 바뀜, 본문이 가리키는 왼쪽·오른쪽이 그림과 어긋남, 나란히 놓은 두 값의 기준이 다름(액면가와 실제 비용), 한 번 드는 돈과 달마다 드는 돈을 섞음. 팀장이 찾은 큰 것 하나: 표는 60:40이 낫다고 보여 주는데 셈을 끝까지 해 보면 다른 길이 더 나았다. 견주는 표에는 "남는 몫을 어떻게 썼는지"까지 밝힌다.
- 비즈니스 배치 biz29(12-26, 30쪽, 542→572쪽): 원고는 Gemini Helium 워커 10명, 교차 검토는 Gemini Neon 워커 10명이 맡았다(138곳 고침, 팀장 12곳). 검토가 자주 찾은 것: 그림의 갈래마다 기준이 다름(왼쪽은 한쪽 몫, 오른쪽은 전체 합계), 한쪽에는 모든 비용을 넣고 다른 쪽에는 일부만 넣음, 이미 든 보험료를 손해에 다시 넣음, 공통 판 1개를 빼고 셈(10개가 아니라 11개), 장면의 대사와 본문 표의 기간·금액이 다름. 검토가 확인 없이 적어 넣은 실제 수수료 범위는 팀장이 뺐다. 예시 숫자 옆에는 "가게마다 다르다"고만 적고, 현실의 수치는 원문을 확인했을 때만 쓴다.
- 비즈니스 배치 biz30(12-26, 30쪽, 572→602쪽): 원고는 Gemini Helium 워커 10명, 교차 검토는 Gemini Neon 워커 10명이 맡았다(84곳 고침, 팀장 14곳). 검토가 자주 찾은 것: 비율의 기준이 빠짐(매출 80%와 손님 80%), 본전 계산에서 사람 수나 기간 조건이 빠짐(1명 기준 800건, 1년 안에 두 번), 여러 선택 가운데 둘만 견주고 가장 낫다고 말함(석 달 교대는 고정보다 나을 뿐 한 해 교대보다는 비쌈), 비유의 성공 확률과 실패 확률이 뒤바뀜, 그림 칸이 원인과 결과로 이어지지 않음. 결론과 어긋나는 예시표(한 해 교대가 싸다면서 분기 순서표)는 표를 결론에 맞춘다. 검토가 법의 계산 기준(시간 수 등)을 적어 넣으면 원문을 확인하지 않은 한 빼고 "정해진 셈법이 따로 있다"고만 쓴다.
- 비즈니스 배치 biz31(12-26, 30쪽, 602→632쪽). 예상 계약 건수를 구할 때 장비의 최대 대여 횟수와 실제 신청 수 중 작은 수를 쓴다. 대여 120회가 가능해도 신청이 80곳이면 성사율 25%에서 기대 계약은 20건이다. 월 4주로 계산한 비용을 12배 하면 48주이므로, 연간 비교에서는 실제 이동 주 수가 달라질 때도 결론이 유지되는지 확인한다.
- 비즈니스 배치 biz32(12-26, 30쪽, 632→662쪽). Gemini Helium이 원고를 쓰고 Gemini Neon이 교차 검토했다. 같은 2건 계약도 문의 10건 기준과 유료 진단 5건 기준을 구별한다. 볼링 요금은 팀당인지 1인당인지 그림에 표시하고, 사전 예약의 예상 매출은 출고 가능한 수량까지만 잡는다. 한쪽에만 인력을 더 쓰는 비교에는 같은 인력으로 다른 일을 하는 선택지도 넣는다. 넓은 표는 시간표와 손익표처럼 나누되 어느 행끼리 대응하는지 첫 열에 표시한다.
- 비즈니스 배치 biz33(12-27, 30쪽, 662→692쪽). Gemini Helium이 원고를 쓰고 Gemini Neon이 교차 검토했다. 교대 때 두 사람이 15분 동안 이야기하면 함께 쓰는 시간은 30분이고 추가 급여는 근무를 연장한 한 사람의 15분 몫이다. 회의실을 자동으로 비울 때는 새 팀이 쓸 시간과 원래 팀이 잃는 시간을 함께 적는다. 이미 출발한 물량은 입고 수량과 분리하고 재주문 때 한 번만 뺀다. 비용을 한 번만 내는지, 갱신할 때마다 내는지도 같은 기간에 맞춰 비교한다.
- 비즈니스 배치 biz34(12-28, 30쪽, 692→722쪽). Gemini Helium이 작성하고 Gemini Neon이 교차 검토했다. 두 선택을 비교할 때는 문의 수와 예약 시간처럼 결과를 바꾸는 조건을 먼저 맞춘다. 한 팀만 옮겨도 되는지, 남은 30분에 주문 한 건을 더 넣을 수 있는지 따져 본다. 최소 판매가는 지출을 회수하는 첫 정수로 올림하고 그보다 1원 낮을 때도 검산한다. 그림과 표, 계산기에서 같은 비용과 기간을 쓰는지 확인한다.
- 비즈니스 배치 biz35(12-28, 30쪽, 722→752쪽). Gemini Helium과 Neon이 22쪽의 초안을 썼고 팀장이 나머지 8쪽을 써서 전체를 검산했다. 같은 주문을 여러 번 호출했을 때는 쇼핑몰의 원래 주문 번호와 공급사에 보낸 번호를 따로 센다. 주문을 취소한 사람이 원래 반품하려던 사람인지는 집계표만 보고 알 수 없다. 장비와 작업 시간을 셀 때는 마지막 정리와 검수까지 넣는다. 새 글의 계산은 `src/components/businessDecisions.ts`에 둔다. `comparison`의 두 입력값을 눌러 동점과 그 다음 수량에서 결과가 어떻게 달라지는지 해설과 맞춰 본다. 기존 계산기에 비교 문제가 없으면 입력과 초기화만 그대로 보여 준다.
- 비즈니스 배치 biz36(12-29, 30쪽, 752→782쪽). 저장료처럼 측정 시점에 따라 돈이 바뀌는 글은 같은 기록을 두 방식으로 계산해 그림 끝에 같은 단위로 적는다. 시간대별 최고치와 시간대별 합계의 최고치를 구분한다. `businessTradeoffs.ts`에 둔 30개 계산기는 두 비교 버튼과 전체 입력 범위를 본문에 맞춰 검산한다. 작은 화면에서 표가 밀리면 금액의 단위를 머리글로 옮기고, 그림이 너무 작으면 갈래 이름을 줄인다. 320px, 390px, 1440px에서 밝은 화면과 어두운 화면을 확인한다. `pre.mermaid`는 Pagefind 색인에서 빼고 그림 아래에 검색 가능한 한국어 설명을 둔다.
- 배치 13: 내용 오류 0건. 대신 사이트 전체에서 굵은 글씨가 깨진 곳(1절 함정)이 AI 30·CLI 10페이지에 있었다 → 검증 절차 2-1 추가. Claude 워커 두 명이 5시간 사용 한도에 걸려 밤새 멈췄다가 Orca가 한도 해제 시각에 알아서 이어 갔다(다시 시작할 필요 없음).
- 배치 14(12-19, Antigravity 워커 2명, IT 10쪽): 내용 오류 0건. 비즈니스 세션과 동시에 진행했다(폴더·미리보기 포트를 나눔, 병합 전 `git fetch`로 원격 main 확인). 전체 그림 측정에서 목록 맨 앞 페이지(`ai/agent`) 그림 하나가 broken으로 나왔지만 그 페이지만 대기 시간을 늘려 다시 재니 정상이었다(첫 페이지 로딩 지연). broken이 나오면 그 페이지만 다시 재 보고 판단한다.
- 배치 15(12-19, Antigravity 워커 2명, IT 10쪽): 내용 오류 0건. `astro preview`는 띄운 뒤 새로 빌드한 페이지를 404로 돌려주므로 빌드 뒤 다시 띄운다. 그림 측정에 페이지별 기대 개수(원본의 ```` ```mermaid ```` 수)를 넣고 그림이 다 그려질 때까지 기다리게 했다 — 기대 개수 없이 재면 덜 그려진 페이지가 0개나 broken으로 잡혀 놓친다(첫 측정 367개 중 226개만 잡힘).
- 배치 16(12-23, Antigravity 워커 5명, IT 10쪽): 내용 오류 0건, 팀장이 병합 때 고친 것 3곳(`Set-Alias` 주석, 출력 예에 남은 실제 디스크 일련번호, 지시서 말투 "실행 금지"). 워커는 새 파일만 만들고 `order` 재정렬과 기존 페이지 링크는 팀장이 병합 뒤 한 번에 했다(충돌 0건). 메모리 때문에 `npm install`·`build`는 PC 전체에서 동시에 2개까지만, 온 순서대로 돌린다(순서를 안 지키면 한 워커가 14분 밀렸다). 그림 전체 측정은 여러 작업 공간으로 나눠 약 1분에 끝난다(이전 10분 이상: 화면 밖 그림은 그려지지 않는데 스크롤 전에 기다린 탓). 도구: `C:/Users/omen_yuann/ego/batch16/`의 `slot.sh`·`check.py`·`measure.py`·`reorder.py`. 커밋 메시지 파일을 PowerShell `Set-Content -Encoding UTF8`로 쓰면 제목 앞에 BOM이 붙으니 Git Bash나 Write 도구로 쓴다.
- 배치 17(12-23, Antigravity 워커 5명, IT 10쪽): 내용 오류 0건, 팀장이 병합 때 고친 것 6곳. 반복해서 나온 것은 **공개 페이지에 이 PC 사정이 새는 문구**다("이 PC에는 실제 운영 중인 터널이 있어", `ps` 출력에 남은 실제 서비스 실행 경로, 임시 폴더 경로). 사용자·PC 이름만 바꾸지 말고 `ps`·`tasklist`·서비스 목록 출력의 프로그램 경로와 포트도 지어낸 값으로 바꾼다. 중괄호가 든 인수(`HEAD@{1}`, `stash@{0}`)는 PowerShell에서 따옴표가 필요하다고 꼭 적는다. 용어는 "사전학습"으로 붙여 쓴다(위키 전체 통일). main이 먼저 나간 상태에서 바뀐 파일을 볼 때는 `git diff --name-only main...HEAD`(점 세 개)를 쓴다. 다른 세션이 main을 쓰는 중이면 워커 워크트리 하나에서 17차 전체를 미리 합쳐 빌드·검사한 뒤 main에는 결과만 넣는다.
- 배치 18(12-23, Antigravity 워커 5명, 모두 Orchestrator (Neon), IT 10쪽): 내용 오류 0건, 병합 때 고친 것은 문구 2곳뿐이다. 층이 많은 신경망 그림은 `flowchart LR`이면 900px로 넓어져 0.76배로 줄어드므로 `TB`로 그린다. `**` + 인라인 코드 + `**` + 조사(예: `처럼`) 조합은 이번에도 초안에서 깨졌고 `check.py`가 잡았다 → 처음부터 `<strong>`으로 쓴다. 여러 세션이 한 Antigravity 계정에 워커 10명을 몰면 Pro의 5시간 한도가 30분에 약 60% 줄어든다. 새 워커를 시작하기 전에 남은 한도를 본다.
- 배치 19(12-23, Antigravity 워커 5명, IT 10쪽): 내용 오류 1건(sc 쪽의 Windows 빌드 번호를 확인 없이 적음) → PC 버전·빌드 번호는 `ver`로 확인하거나 아예 쓰지 않는다. 지어낸 예시에 "설명만, 미확인"을 붙이지 않는다(이 표시는 실행하지 못한 명령에만 쓴다). 중간에 활성 계정이 바뀌어 새 계정에 없는 모델을 쓰던 워커가 `modelUnavailable`로 멈췄다 → 이어 보내기로는 풀리지 않으니 워커를 멈추고 같은 폴더에서 그 계정에 있는 모델로 새 워커를 띄운다. `measure.py`를 다른 빌드 2개와 함께 돌리면 멀쩡한 그림도 시간 초과로 broken이 나온다 → 전체 측정은 `slot.sh`로 감싸 돌리고, 실패하면 같은 `dist`로 한 번 더 재서 부하 탓인지 가린다.
- 배치 20(12-24, 팀장이 직접 작성, IT 10쪽): Antigravity 계정 6개의 한도가 모두 차서 워커 없이 썼다. 예시를 먼저 임시 폴더에서 한꺼번에 실행해 출력을 모은 뒤 쓰면 다시 고칠 일이 적다. 그래도 **실행해 보지 않고 쓴 설명 1곳이 틀렸다**: `git bisect run`에서 스크립트가 없으면 "고장으로 잘못 판정된다"고 썼는데, 시험하니 `bash`(127)는 git이 알아채고 멈추고 `python`(2)만 엉뚱한 커밋을 범인으로 지목했다 → "이러면 이렇게 된다"는 주의 문구도 예시처럼 실행해 본다. 새 주제를 정할 때는 제목만 보지 말고 본문을 검색한다(`git blame`은 이미 `git-log`에 있어 뺐다). Git Bash에서 띄운 cmd는 `timeout`이 GNU 것으로 잡히고, `NoDefaultCurrentDirectoryInExePath`가 있으면 현재 폴더의 `.bat`을 못 찾는다. 다른 세션의 커밋 안 된 변경이 메인 폴더에 있으면 그 폴더를 건드리지 말고 워크트리에서 `git push origin <커밋>:main`으로 올린다.
- AWS·쿠버네티스 1차(12-23, Claude 팀장이 직접 작성, IT 10쪽): 클라우드 명령은 실제 계정 대신 WSL Docker에 띄운 모의 AWS 서버(`motoserver/moto`)와 kind 임시 클러스터에서 실행해 출력을 얻고, 끝나면 지웠다. `AWS_CONFIG_FILE`·`AWS_SHARED_CREDENTIALS_FILE`을 임시 폴더로 돌려 실제 계정 정보를 읽지 않게 한다. 셸마다 다른 함정: Git Bash는 `/aws/lambda/hello` 같은 인수를 Windows 경로로 바꾸고(`MSYS_NO_PATHCONV=1`), PowerShell은 따옴표 없는 `{ }`를 스크립트 블록으로 읽고, cmd는 작은따옴표를 따옴표로 보지 않는다. `--query`·`jsonpath`는 바깥을 큰따옴표로 쓰면 세 셸에서 모두 된다.
- AWS·쿠버네티스 2차 + 클라우드 개념·네트워크 1차(12-23, IT 30쪽): AWS·쿠버네티스 10쪽은 1차와 같은 방식으로, `cloud` 10쪽과 `network` 10쪽은 **다른 PC 두 대**의 Claude 워커가 썼다. 다른 PC에서 작업할 때 알아둘 점: ① 그 PC에는 GitHub 로그인이 없으므로 커밋을 `git bundle`로 묶어 `tailscale file cp`로 보내고, 받은 쪽에서 SHA-256을 대조한 뒤 병합한다. ② Visual C++ 재배포 패키지가 없는 PC에서는 Astro 빌드가 실패한다(`vcruntime140.dll`). 이때는 원본 검사만 맡기고 빌드와 그림 확인은 합치는 쪽에서 한다. ③ 새 그룹을 동시에 만들면 `astro.config.mjs`의 같은 자리에서 충돌하므로 양쪽 줄을 모두 남긴다. ④ `check.py`는 `/ai`·`/cli`·`/biz` 링크만 보므로 `/cloud/`·`/network/` 링크는 따로 확인한다.
- AWS·쿠버네티스 3차 + 데이터베이스·배포 운영 1차(12-24, IT 30쪽): `db`·`devops`는 cctv의 Claude 워커가 이어서 썼다. 내용 오류 0건. **슬러그를 `index`로 정하면 주소가 `/db/`가 되므로** `indexing`으로 바꿨다. 예시를 실제로 돌려 찾은 함정: DynamoDB의 `Total`은 예약어라 별명이 필요하고, `kubectl auth can-i get pods/log`는 "log라는 이름의 Pod"로 해석되어 `--subresource=log`로 물어야 한다. Git Bash에서 `MSYS_NO_PATHCONV=1`을 켜면 `curl -o /dev/null`이 실패하므로 대기 루프의 성공 판단에 쓰지 않는다.
- 리눅스 서버 운영·테스트 품질·웹 보안 1차(12-24, IT 30쪽): `server`는 팀장, `quality`·`security`는 원격 PC의 Claude 워커가 썼다. 내용 오류 0건. 서버 쪽은 임시 Ubuntu 컨테이너에서 실제로 돌려 함정을 찾았다: `sshd_config.d`는 **먼저 읽은 값이 이긴다**(`50-`이 `99-`를 이김), nginx에 `listen [::]:80;`이 없으면 `localhost`가 IPv6로 가서 기본 페이지가 나온다, 표준 입력으로 넘긴 스크립트 안의 `ssh`는 나머지 줄을 먹으므로 `ssh -n`을 쓴다. 보안 쪽은 지시서에 "방어 관점만, 공격 절차·우회 문자열·도구 사용법 금지"를 넣고, 고치기 전·후 코드를 짝으로 보여 준다.
- 배치 21(12-24, 팀장이 직접 작성, server 10쪽): 서버 예시는 WSL Docker에 띄운 임시 systemd Ubuntu 24.04 컨테이너에서 실행하고 끝나면 지웠다. 실행해 보고 알게 된 것: `usermod -L`은 비밀번호만 잠그고 **SSH 키 로그인은 막지 못한다**(계정 만료 `usermod -L --expiredate 1`이라야 막힌다). fstab에 `nofail`이 있으면 디스크가 없어도 `mount -a`가 조용히 성공하므로 `findmnt`로 확인한다. Ubuntu 24.04의 fail2ban은 nftables로 막아서 `ufw status`나 `iptables -L`에 안 보인다. Docker 로그는 기본 설정에서 크기 제한이 없다. 컨테이너에서 못 해 본 것(swapon, growpart, daemon.json, 서버 두 대 이전)은 본문에 미확인이라고 적었다. `check.py`는 /ai·/cli·/biz 링크만 검사하므로 server 같은 다른 묶음의 링크는 따로 검사한다. 지워진 워크트리로 `cd`가 실패한 뒤 이어진 `git switch`가 다른 저장소에서 실행된 적이 있다 → git 명령 앞에는 항상 `cd <폴더> || exit 1`을 쓴다.
- 컴퓨터 기초·프런트엔드·API 시스템 설계 1차(12-24, IT 30쪽): `cs`는 팀장, `frontend`·`design`은 원격 PC의 Claude 워커가 썼다. 원고의 코드 블록을 그대로 뽑아 node로 돌리는 스크립트로 출력 주석을 한 번 더 확인했다. 시간·시간대 예시는 실행한 컴퓨터의 시간대를 본문에 밝힌다. 마름모 하나에서 네 갈래로 나뉘고 갈래마다 글자가 있으면 폭이 744px가 되어 0.92배로 줄어든다(허용 범위, 다섯 갈래는 피한다).
- 배치 22(12-24, Antigravity 워커 5명, 모두 Orchestrator (Neon), `quality`·`security` 각 5쪽): 팀장이 병합 때 고친 것 4곳. ① **"안전하게 고친 코드"에 허점이 남아 있었다**: 허용 목록을 일반 객체(`OPS[op]`)로 만들어 `constructor`가 통과했다 → 허용 목록은 `Map`으로 쓰고, 고친 코드도 이상한 값을 넣어 돌려 본다. ② NIST 요구 사항을 **웹 검색 요약만 보고** 써서 원문에 없는 문장이 들어갔다 → 기관 권고는 원문 페이지를 받아 해당 문단을 찾아 대조하고, 보고에 어느 절인지 적게 한다. ③ 사고 예시의 표와 뒤쪽 설명이 어긋났다(키 권한). ④ 측정 결과를 설명하는 문장이 어색했다. 내부 링크는 `C:/Users/omen_yuann/ego/batch16/links.py`로 모든 묶음을 한 번에 검사한다(`check.py`는 /ai·/cli·/biz만). studyuann 계정(Pro)의 5시간 한도는 워커 5명에 약 55% 이상 들었다.
- 데이터 분석·자바스크립트·협업 1차(12-24, IT 30쪽): `data`는 팀장, `javascript`·`team`은 원격 PC의 Claude 워커가 썼다. 원격 PC에 없는 타입 검사는 팀장이 `tsc --noEmit --strict`로 ts 블록을 한 번 더 돌렸다(일부러 틀린 예시만 오류가 나야 한다). 통계 수치는 파이썬으로 계산하고 모의실험 횟수와 조건을 본문에 적는다. `data/ab-test`는 계산, `biz/growth/experimentation`은 가설과 결정 흐름을 맡는다. 라이선스 쪽은 법률 자문이 아니라는 안내를 맨 위에 두고, 해석이 갈리는 부분은 단정하지 않는다.
- IT 네트워크 실습(12-26, 팀장 12쪽 + Antigravity 워커 4명 18쪽, `ipaddress`·`struct`·`socket`): 예제 30개를 먼저 실행해 출력을 고정한 뒤 코드, 출력, "꼭 맞춰야 할 사실"을 지시서에 넣자 계산 오류가 0건이었다. 코드·출력·제목·링크 카드는 생성기가 넣어 본문과 어긋나지 않는다. 고친 것은 단정이 지나친 문장("오직 ~일 때만", "가져와 버립니다")이다. 소켓 예제는 `recv` 조각의 크기와 포트 번호처럼 실행마다 바뀌는 값을 출력하지 않는다. `src/components/GateCheck.astro`와 `gateCheck.ts`는 본문의 `access_rules.py`·`request_frame.py`와 같은 계산을 하므로 규칙을 바꾸면 네 곳(두 파일, 두 글)을 함께 고친다.
- IT 난수·분수·해시 실습(12-26, Antigravity 워커 5명이 코드·원고·검산까지 30쪽, 팀장은 주제·사실·종합 예제 3개·검토, `random`·`fractions`·`hashlib`): 글마다 검산 파일(`assert`)을 함께 쓰게 하자 계산 오류가 0건이었다. 워커가 마지막에 앞서 쓴 원고를 다시 고치기도 하므로 `worker_done`을 받은 뒤에 검토하고 고친다. 고친 것은 같은 입력이라 해시가 같은 경우를 "충돌"이라 부른 표현과 단정이 지나친 문장이다. `src/components/DrawProof.astro`와 `drawProof.ts`는 본문의 `draw_proof.py`와 같은 계산을 하므로 비밀값이나 명단을 바꾸면 함께 고친다.
- IT 자원 정리·외부 명령·스레드 실습(12-26, Antigravity 워커 5명이 코드·원고·검산까지 30쪽, 팀장은 주제·사실·종합 예제 4개·검토, `contextlib`·`subprocess`·`threads`): 표 칸에는 14자를 넘는 코드를 넣지 않는다(폰에서 옆 칸이 한 글자씩 꺾인다). 개발 서버로 새 묶음을 볼 때는 메뉴부터 등록한다(없으면 500 오류). 스레드 예제는 출력을 메인 스레드에 모으고 `Event`로 순서를 정해 실행할 때마다 같은 결과가 나오게 한다. 작업 하나의 걸리는 시간과 끝나는 순서는 다르므로 본문에서 구분해 쓴다. `threads/night-check`는 `contextlib/job-scope`와 `subprocess/check-runner`의 코드를 가져다 쓰므로 함께 고친다. `src/components/PoolPlan.astro`와 `poolPlan.ts`는 본문의 `pool_plan.py`와 같은 계산을 한다.
- IT 경로·주소·글자 서식 실습(12-26, Antigravity 워커 5명이 코드·원고·검산까지 30쪽, 팀장은 주제·사실·종합 예제 4개·검토, `pathlib`·`urllib`·`textformat`): 고친 것은 본문이 약속한 것을 코드가 지키지 않은 곳이다(`parse_qsl`은 값이 빈 조건을 기본으로 버리므로 "다른 조건을 그대로 지킨다"고 쓰려면 `keep_blank_values=True`가 필요하다). 표 안의 코드에 빈칸을 여러 개 넣으면 화면에서 하나로 줄어드니 "뒤 빈칸 셋"처럼 말로 적는다. `textformat/link-report`는 `urllib/clean-link`와 `textformat/align-table`의 코드를 가져다 쓰므로 함께 고친다. `src/components/LinkCleaner.astro`와 `linkCleaner.ts`는 본문의 `clean_link.py`와 같은 규칙을 쓰며, 영문이 아닌 호스트는 화면에서만 거른다.
- IT 숫자 배열·수치 계산·WAV 실습(12-29, 30쪽). `wave/stereo-lab`의 웹 실습과 `src/components/stereoLab.ts`는 파이썬의 부호 있는 16비트 범위와 반올림을 따릅니다. 좌우 평균이 정확히 두 정수의 중간이면 `round`는 짝수를 고릅니다. 자바스크립트의 `Math.round`와 결과가 다를 수 있어 양수와 음수 경계를 모두 시험합니다. 피크가 32767일 때 32768 기준으로 소수 두 자리까지만 적으면 −0.00 dBFS가 됩니다. 차이를 보여 주려고 소수 넷째 자리까지 표시합니다. 예제가 바뀌면 `public/practice/wave-practice-python311.zip`에 들어 있는 코드와 예상 출력도 갱신합니다.
- 머신러닝 3차(12-24, Antigravity 워커 5명, `ai` 10쪽): 계산 오류 0건. 워커가 쪽마다 `verify_<슬러그>.py`(본문 숫자를 `assert`로 대조)를 남기게 하자 팀장이 몇 초 만에 다시 돌려 볼 수 있었다. 팀장이 고친 것은 **숫자가 아니라 숫자를 설명하는 말**이다: ① 정의가 같은 쪽의 예시와 어긋남(드리프트를 "품질이 떨어지는 현상"이라 하고 오차 0분인 예를 듦), ② 모의실험의 숨은 처리(0건 구간을 0.0001로 바꿈)가 본문에 없음, ③ "오류가 난다"는 라이브러리 설명이 실제로는 경고와 `nan`, ④ 앞에 나오지 않은 이름(역세권)이 비교 선택지에 등장, ⑤ 7건짜리 z 점수는 최대 √6이라 기준 3에 닿을 수 없다는 한계가 빠짐. 검산이 통과해도 문장은 따로 읽는다. 워커는 빌드하지 않고 `~/ego/ml25/lint.py`만 돌리고, 팀장이 병합 뒤 한 번 빌드한다. 휴대폰 너비 검사(가로 넘침, SVG 글자 겹침·잘림, 선택지 동작)는 `~/ego/ml25/mobile.py <주소>`로 11쪽에 8초 걸린다.
- 딥러닝 묶음(12-24, Antigravity 워커 5명, `ai` 30쪽): 한 명이 6쪽을 이어 써도 마지막 쪽까지 품질이 유지됐다. 쪽마다 바로 커밋하게 해서 팀장이 나온 쪽부터 읽었고, 계산 오류는 0건이었다. 고친 34곳은 이번에도 설명하는 말이다: ① 핵심 정의가 틀림(워드투벡을 "함께 붙어 나오는 단어가 가까워진다"고 씀. 맞는 말은 "비슷한 이웃과 쓰이는 단어"), ② 작은 실험의 원인을 단정하거나 작은 차이를 순위처럼 씀, ③ 확인하지 않은 이름의 유래, ④ "검산 완료" 같은 작업용 말이 본문에 남음. 예상과 반대인 실험 결과(전이 학습이 처음부터 학습보다 낮음)는 그대로 싣게 한다. 도구는 `~/ego/dl30`(plan.py로 끼워 넣을 자리를 정하면 순서 번호를 자동으로 다시 매긴다).

## 4. 검증 절차 (배치마다)

1. `npm run build`가 `Complete!`로 끝나야 한다.
2. 위의 Mermaid 이스케이프 검사.
   - 2-1. 빌드한 `dist` HTML에서 `<del>`도 0개여야 한다(물결표 취소선). 그리고 `pre`·`code`·`script`·`svg`·`style`과 코드 복사 버튼의 `data-code="..."` 속성을 뺀 본문에 `**`가 남아 있으면 굵은 글씨가 깨진 것이다. 0개여야 한다(배치 15: `data-code`를 빼지 않으면 fc 예시의 `*****`가 오탐으로 잡힌다).
3. 브라우저(ego-browser)로 새 페이지를 연다. `.mermaid` 요소는 화면에 보여야 그려지므로(지연 렌더링) 하나씩 스크롤해서 svg가 생겼는지, "Syntax error"가 없는지 보고, 스크린샷으로 배치를 직접 확인한다.
   - `npm run preview`는 IPv6로만 열린다. `http://[::1]:4321`로 접속한다. 이미 미리보기 서버가 떠 있으면 새로 띄우지 말고 다시 빌드한 `dist`를 그대로 본다.
   - 4321 서버는 그것을 띄운 폴더(보통 `D:\labs\wiki-lab`)의 `dist`만 보여 준다. 워커는 자기 워크트리에서 `npx astro preview --port <워커마다 다른 포트>`로 띄운다(biz1에서 4391·4392 사용). 지시서에 워커별 포트를 정해 준다. 포트가 이미 쓰이고 있으면 Astro가 말없이 다음 포트로 옮기므로, 서버 로그의 실제 포트를 확인하고 검증한다(biz5).
   - 노드 글자가 줄바꿈됐는지, 그림이 본문 폭보다 넓어 축소됐는지는 눈으로 놓치기 쉽다(배치 9에서 처음 발견). 각 `.mermaid` svg에서 `foreignObject div` 높이가 `<br/>` 줄 수 × line-height보다 크면 줄바꿈된 노드이고, `getBoundingClientRect().width / viewBox.width`가 0.75 미만이면 너무 넓은 그림, viewBox 높이가 800 넘으면 너무 긴 그림으로 본다.
4. 주제마다 커밋 하나. 메시지는 `docs(<그룹>): add <페이지> page`.
5. push 후 `gh run watch`로 Cloudflare 배포(약 40초)를 확인한다.
6. 실제 사이트를 `?t=$RANDOM`을 붙여 curl로 확인한다. 배포 직후 몇 초간 404가 나올 수 있다. 20초쯤 뒤 다시 확인한다.

## 5. 워커 운영

- 이 저장소는 Orca에 등록되어 있다(repoId `7e707c90-79bd-4e6e-8adb-782948e0702d`). 워커는 antigravity, `--worktree new-top-level`로 시작한다.
- 지시서에는 이 문서를 먼저 읽으라고 쓰고, 만들 페이지·`sidebar.order`·수정해도 되는 폴더를 정확히 적는다. 여러 워커를 동시에 돌릴 때는 그룹(폴더)이 겹치지 않게 나눈다.
- 워커는 push하지 않는다. 팀장이 diff를 직접 읽고(특히 3절 항목), 그림을 브라우저로 확인한 뒤, 고칠 점은 워커에게 돌려보내고 main에 병합한다.
- **배치가 끝나면 팀장이 그 배치의 워크트리를 지운다.** main 병합, push, 배포 확인(4절 5·6번)까지 끝난 뒤에 한다. 남겨 두면 Orca 사이드바에 잠든 워크트리가 계속 쌓인다.
   - 지우기 전에 워크트리마다 확인한다: `git status --porcelain`이 비어 있고, `git merge-base --is-ancestor <브랜치> main`이 성공하고, 워커가 종료됐고, 그 폴더에서 띄운 미리보기 서버를 껐는지.
   - `orca worktree rm --worktree path:<워크트리 경로>`로 **하나씩** 지운다(동시에 여러 개를 지우면 `Git stdout did not finish after exit`로 실패한다). `--force`는 쓰지 않는다. 거부되면 이유부터 본다.
   - 자기 배치가 만든 것만 지운다. 다른 세션의 배치, 병합 안 된 커밋이 있는 것, 다음 배치에 이어 쓸 것은 남긴다. 브랜치는 지워지지 않으므로 그대로 둔다.
- Antigravity 워커가 "Individual quota reached"(주간 한도)로 멈추면 Orca가 한도 해제 시각까지 기다리도록 잡아 둔다. 계정 자동 전환 작업(10분 간격)이 다른 계정으로 바꾸면 같은 워커가 이어서 끝낸다(배치 6에서 두 워커 모두 그렇게 완료). 급하면 전환 스크립트를 직접 한 번 돌린 뒤 `orca orchestration send`로 이어서 하라고 보낸다.
- Antigravity 계정이 모두 임계값(70%)을 넘어 계정 전환이 `no-candidate`이면, 워커가 시작하자마자 주간 한도로 멈춘다(배치 10). 이때는 사용자에게 물어 `worker-stop` 후 `worker-start --task <task> --retry-of <dispatch> --agent claude`로 같은 워크트리에서 다른 에이전트로 다시 돌린다.
- 워커가 `git rebase --autosquash`로 커밋을 합치면 팀장이 고친 부분만 따로 보기 어렵다. 지시서에 "고친 것은 새 커밋으로"를 적는다.
- 팀장이 직접 쓰는 것은 최소화한다. 사용자가 "워커 시켜서"라고 하지 않아도 새 페이지 배치는 워커에게 맡긴다.
