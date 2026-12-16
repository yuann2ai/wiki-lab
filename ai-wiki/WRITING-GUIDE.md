# AI Wiki 작성 가이드 (시행착오 기록)

페이지를 새로 쓰거나 워커에게 맡길 때 이 문서를 먼저 읽는다. 새로 겪은 함정은 여기에 바로 추가한다.

## 1. 페이지 형식

- 위치: `src/content/docs/<그룹>/<슬러그>.mdx`. 그룹은 `ai`, `cli/cmd`, `cli/common`, `cli/bash`이고 사이드바는 그룹마다 autogenerate다.
- 순서: frontmatter `sidebar.order`. 새 페이지는 관련 페이지 바로 옆에 오도록 넣고, 같은 그룹의 뒤쪽 번호를 하나씩 민다.
- 한국어, "~합니다" 체.
- **AI 개념 페이지:** 한 문장 정의 → `## 그림으로 보기`(Mermaid) → `## 쉬운 비유` → 비교 표 → `## 깊게 보기`와 `Aside` → `## 관련 개념` LinkCard.
  참고: `ai/rag.mdx`, `ai/quantization.mdx`.
- **CLI 페이지:** `## 한 줄 요약` → `## 그림으로 보기` → `## 셸별 대응`(Tabs) → `## 자주 쓰는 옵션` 표 → `## 예시` → `Aside`(주의·팁) → `## 관련 명령어`.
  참고: `cli/cmd/robocopy.mdx`, `cli/common/jq.mdx`, `cli/bash/sed.mdx`.
- 셸 탭은 `<Tabs syncKey="shell">`을 쓰고 라벨은 `cmd`, `PowerShell`, `bash`만 쓴다. 라벨이 같아야 페이지 사이에서 탭 선택이 동기화된다.
- 링크는 사이트 절대 경로(`/cli/common/pipe/`)로 쓰고, 실제로 있는 페이지만 링크한다.

## 2. Mermaid 함정 (실제로 겪은 것)

| 증상 | 원인 | 해결 |
|---|---|---|
| `ai-wiki\notes`가 줄바꿈으로 깨짐 | 노드 글자 안의 `\n` `\t`가 이스케이프로 처리됨 | 그림 안에서는 `\n` `\t`로 시작하는 백슬래시 조합을 쓰지 않는다. 다른 폴더 이름을 쓰거나 `/`로 쓴다 |
| 구문 오류 | 노드 글자에 `> \| & ( ) "`가 들어감 | 노드 글자를 큰따옴표로 감싼다: `A["ls -l > out.txt"]` |
| 그림이 가로로 납작하고 글자가 작음 | `LR`로 노드 5개 이상이 한 줄로 이어짐 | `flowchart TB`로 세로 배치한다 (ipconfig·ping, venv 단계 그림) |
| 그림이 세로로 너무 김 | `TB` 안에 subgraph가 여러 개 쌓임 | `LR`로 바꾸거나 subgraph를 뺀다 (embedding, vector-db) |
| subgraph의 `direction`이 무시됨 | subgraph 안 노드가 바깥과 연결되어 있음 | subgraph 방향 지정에 기대지 않는다. 전체 방향으로 조정한다 |
| 나란히 놓으려던 두 묶음이 위아래로 쌓임 | 둘 사이에 `-.-x` 같은 연결선을 그음 | 연결선을 빼고 관계는 그림 아래 문장으로 설명한다 (python-venv) |
| 구조 설명 그림이 오히려 헷갈림 | 추상적인 상자만 나열함 | 실제 예시(`s/8080/9090/g`)를 부분별로 풀어 주는 그림으로 그린다 (sed) |

자동 검사 — Mermaid 블록 안의 `\n` `\t` `\r` 백슬래시 조합 찾기 (출력이 없어야 한다. 단 `copy.mdx`의 `\r`은 문제없이 그려지는 것을 확인했다):

```
python -c "import re,glob;[print(f,b) for f in glob.glob('src/content/docs/**/*.mdx',recursive=True) for m in re.finditer(r'```mermaid\n(.*?)```',open(f,encoding='utf-8').read(),re.S) for b in re.findall(r'\\\\[ntr]',m.group(1))]"
```

## 3. 내용 정확성 (검토에서 실제로 고친 것)

- **이스케이프 설명은 누가 무엇을 받는지까지 정확히 쓴다.** find의 `\;`: `;`는 find에게 넘기는 `-exec`의 끝 표시이고, 백슬래시는 bash가 `;`를 명령 구분자로 먹지 않게 막는다.
- **예시 코드의 주석은 명령이 실제로 하는 일과 일치해야 한다.** 워커 원고에서 "빈 폴더", "상태 확인 결과"처럼 명령과 다른 주석이 나왔다. 주석은 옵션 하나하나와 대조한다.
- 확실하지 않은 옵션이나 동작은 쓰지 않는다. GNU와 macOS(BSD)가 다른 옵션은 차이를 밝힌다 (`sed -i`).
- 위험한 옵션은 `Aside type="caution"`으로 경고한다 (`robocopy /mir`는 대상 쪽 파일을 지움, `del /s`, `rm -rf`).

## 4. 검증 절차 (배치마다)

1. `npm run build`가 `Complete!`로 끝나야 한다.
2. 위의 Mermaid 이스케이프 검사.
3. 브라우저(ego-browser)로 새 페이지를 연다. `.mermaid` 요소는 화면에 보여야 그려지므로(지연 렌더링) 하나씩 스크롤해서 svg가 생겼는지, "Syntax error"가 없는지 보고, 스크린샷으로 배치를 직접 확인한다.
   - `npm run preview`는 IPv6로만 열린다. `http://[::1]:4321`로 접속한다. 이미 미리보기 서버가 떠 있으면 새로 띄우지 말고 다시 빌드한 `dist`를 그대로 본다.
4. 주제마다 커밋 하나. 메시지는 `docs(<그룹>): add <페이지> page`.
5. push 후 `gh run watch`로 Cloudflare 배포(약 40초)를 확인한다.
6. 실제 사이트를 `?t=$RANDOM`을 붙여 curl로 확인한다. 배포 직후 몇 초간 404가 나올 수 있다. 20초쯤 뒤 다시 확인한다.

## 5. 워커 운영

- 이 저장소는 Orca에 등록되어 있다(repoId `7e707c90-79bd-4e6e-8adb-782948e0702d`). 워커는 antigravity, `--worktree new-top-level`로 시작한다.
- 지시서에는 이 문서를 먼저 읽으라고 쓰고, 만들 페이지·`sidebar.order`·수정해도 되는 폴더를 정확히 적는다. 여러 워커를 동시에 돌릴 때는 그룹(폴더)이 겹치지 않게 나눈다.
- 워커는 push하지 않는다. 팀장이 diff를 직접 읽고(특히 3절 항목), 그림을 브라우저로 확인한 뒤, 고칠 점은 워커에게 돌려보내고 main에 병합한다.
- 팀장이 직접 쓰는 것은 최소화한다. 사용자가 "워커 시켜서"라고 하지 않아도 새 페이지 배치는 워커에게 맡긴다.
