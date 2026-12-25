// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import mermaid from 'astro-mermaid';
import starlightSidebarTopics from 'starlight-sidebar-topics';
import mspSidebar from './src/msp-sidebar.json' with { type: 'json' };

// https://astro.build/config
export default defineConfig({
	site: 'https://ai-wiki.cmd.page',
	integrations: [
		// mermaid는 starlight보다 앞에 둬야 코드 블록을 그림으로 바꾼다.
		mermaid({
			theme: 'default',
			autoTheme: true,
			// Mermaid 12 기본값(120px)은 한글 라벨을 단어 중간에서 끊는다
			mermaidConfig: { flowchart: { wrappingWidth: 240 } },
		}),
		starlight({
			title: 'AI Wiki',
			description: 'AI 개념, 명령어, 비즈니스, MSP 과정과 GPU 데이터센터를 그림으로 정리한 위키',
			defaultLocale: 'root',
			locales: { root: { label: '한국어', lang: 'ko' } },
			lastUpdated: true,
			customCss: ['./src/styles/msp.css'],
			// IT와 비즈니스는 결이 달라 탭(topic)으로 나누고, 탭마다 사이드바를 따로 쓴다.
			plugins: [
				starlightSidebarTopics(
					[
						{
							label: 'IT',
							link: '/ai/rag/',
							icon: 'laptop',
							items: [
								{ label: 'AI 개념', items: [{ autogenerate: { directory: 'ai' } }] },
								{ label: 'AI 수학·통계', items: [{ autogenerate: { directory: 'math' } }] },
								{ label: 'Windows cmd', items: [{ autogenerate: { directory: 'cli/cmd' } }] },
								{ label: '공통 CLI', items: [{ autogenerate: { directory: 'cli/common' } }] },
								{ label: 'bash', items: [{ autogenerate: { directory: 'cli/bash' } }] },
								{ label: 'AWS CLI', items: [{ autogenerate: { directory: 'cli/aws' } }] },
								{ label: '쿠버네티스', items: [{ autogenerate: { directory: 'cli/k8s' } }] },
								{ label: '클라우드 개념', items: [{ autogenerate: { directory: 'cloud' } }] },
								{ label: '네트워크·웹', items: [{ autogenerate: { directory: 'network' } }] },
								{ label: '데이터베이스', items: [{ autogenerate: { directory: 'db' } }] },
								{ label: 'SQL 실습', items: [{ autogenerate: { directory: 'sql' } }] },
								{ label: 'DuckDB 분석 실습', items: [{ autogenerate: { directory: 'duckdb' } }] },
								{ label: '파이썬 SQLite 실습', items: [{ autogenerate: { directory: 'sqlite' } }] },
								{ label: 'SQLAlchemy ORM 실습', items: [{ autogenerate: { directory: 'sqlalchemy' } }] },
								{ label: '배포·운영', items: [{ autogenerate: { directory: 'devops' } }] },
								{ label: '리눅스 서버 운영', items: [{ autogenerate: { directory: 'server' } }] },
								{ label: '테스트·코드 품질', items: [{ autogenerate: { directory: 'quality' } }] },
								{ label: 'pytest 테스트 실습', items: [{ autogenerate: { directory: 'pytest' } }] },
								{ label: '웹 보안', items: [{ autogenerate: { directory: 'security' } }] },
								{ label: '컴퓨터 기초', items: [{ autogenerate: { directory: 'cs' } }] },
								{ label: '알고리즘 실습', items: [{ autogenerate: { directory: 'algorithms' } }] },
								{ label: '프런트엔드', items: [{ autogenerate: { directory: 'frontend' } }] },
								{ label: 'Jinja HTML 실습', items: [{ autogenerate: { directory: 'jinja' } }] },
								{ label: 'Beautiful Soup HTML 읽기 실습', items: [{ autogenerate: { directory: 'bs4' } }] },
								{ label: '파이썬 XML 실습', items: [{ autogenerate: { directory: 'xml' } }] },
								{ label: 'API·시스템 설계', items: [{ autogenerate: { directory: 'design' } }] },
								{ label: 'FastAPI 실습', items: [{ autogenerate: { directory: 'fastapi' } }] },
								{ label: 'Pydantic 데이터 검증 실습', items: [{ autogenerate: { directory: 'pydantic' } }] },
								{ label: 'HTTPX 호출 실습', items: [{ autogenerate: { directory: 'httpx' } }] },
								{ label: '데이터 분석·파이프라인', items: [{ autogenerate: { directory: 'data' } }] },
								{ label: '자바스크립트·타입스크립트', items: [{ autogenerate: { directory: 'javascript' } }] },
								{ label: '파이썬 기초', items: [{ autogenerate: { directory: 'python' } }] },
								{ label: 'JSON 문서 처리 실습', items: [{ autogenerate: { directory: 'json' } }] },
								{ label: '데이터 클래스 실습', items: [{ autogenerate: { directory: 'dataclasses' } }] },
								{ label: 'Decimal 소수 계산 실습', items: [{ autogenerate: { directory: 'decimal' } }] },
								{ label: 'CSV 파일 처리 실습', items: [{ autogenerate: { directory: 'csv' } }] },
								{ label: '정렬 목록 탐색 실습', items: [{ autogenerate: { directory: 'bisect' } }] },
								{ label: '파이썬 통계 요약 실습', items: [{ autogenerate: { directory: 'statistics' } }] },
								{ label: '파이썬 날짜·시간 실습', items: [{ autogenerate: { directory: 'datetime' } }] },
								{ label: '파이썬 반복 도구 실습', items: [{ autogenerate: { directory: 'itertools' } }] },
								{ label: '파이썬 collections 실습', items: [{ autogenerate: { directory: 'collections' } }] },
								{ label: '파이썬 정규식 실습', items: [{ autogenerate: { directory: 'regex' } }] },
								{ label: '파이썬 비동기 실습', items: [{ autogenerate: { directory: 'asyncio' } }] },
								{ label: '파이썬 파일 자동화', items: [{ autogenerate: { directory: 'automation' } }] },
								{ label: 'Click 명령줄 실습', items: [{ autogenerate: { directory: 'click' } }] },
								{ label: '파이썬 이메일 문서 실습', items: [{ autogenerate: { directory: 'email' } }] },
								{ label: '엑셀 파일 자동화', items: [{ autogenerate: { directory: 'excel' } }] },
								{ label: 'NumPy 배열 계산', items: [{ autogenerate: { directory: 'numpy' } }] },
								{ label: 'pandas 표 분석', items: [{ autogenerate: { directory: 'pandas' } }] },
								{ label: 'Matplotlib 시각화', items: [{ autogenerate: { directory: 'matplotlib' } }] },
								{ label: '협업·개발 문화', items: [{ autogenerate: { directory: 'team' } }] },
							],
						},
						{
							label: '비즈니스',
							link: '/biz/',
							icon: 'random',
							items: [
								{ label: '비즈니스 흐름 지도', link: '/biz/' },
								{ label: '영업·계약', items: [{ autogenerate: { directory: 'biz/sales' } }] },
								{ label: '돈·성장', items: [{ autogenerate: { directory: 'biz/growth' } }] },
								{ label: '재무·숫자', items: [{ autogenerate: { directory: 'biz/finance' } }] },
								{ label: '회사·조직', items: [{ autogenerate: { directory: 'biz/company' } }] },
								{ label: '업종별 사례', items: [{ autogenerate: { directory: 'biz/cases' } }] },
							],
						},
						{
							label: 'MSP 과정',
							link: '/msp/',
							icon: 'open-book',
							// 묶음과 순서를 직접 정하므로 autogenerate를 쓰지 않는다.
							items: mspSidebar,
						},
						{
							label: 'GPU 데이터센터',
							link: '/gpu-dc/',
							icon: 'server',
							items: [
								{ label: 'GPU 데이터센터 길잡이', link: '/gpu-dc/' },
								{ label: '데이터센터 기초', items: [{ autogenerate: { directory: 'gpu-dc/basics' } }] },
								{ label: '전력 공급', items: [{ autogenerate: { directory: 'gpu-dc/power' } }] },
								{ label: '냉각 방식', items: [{ autogenerate: { directory: 'gpu-dc/cooling' } }] },
								{ label: 'GPU와 클러스터', items: [{ autogenerate: { directory: 'gpu-dc/compute' } }] },
								{ label: 'GPU 서버', items: [{ autogenerate: { directory: 'gpu-dc/servers' } }] },
								{ label: '랙 설계', items: [{ autogenerate: { directory: 'gpu-dc/rack' } }] },
								{ label: '고속 네트워크', items: [{ autogenerate: { directory: 'gpu-dc/fabric' } }] },
								{ label: 'GPU 통신', items: [{ autogenerate: { directory: 'gpu-dc/communication' } }] },
								{ label: '스토리지와 데이터 공급', items: [{ autogenerate: { directory: 'gpu-dc/storage' } }] },
								{ label: '분산 학습', items: [{ autogenerate: { directory: 'gpu-dc/training' } }] },
								{ label: '추론 서비스', items: [{ autogenerate: { directory: 'gpu-dc/inference' } }] },
								{ label: '운영과 장애 대응', items: [{ autogenerate: { directory: 'gpu-dc/operations' } }] },
								{ label: '입지와 수용 규모', items: [{ autogenerate: { directory: 'gpu-dc/site' } }] },
								{ label: '열 관리', items: [{ autogenerate: { directory: 'gpu-dc/thermal' } }] },
								{ label: '에너지와 물', items: [{ autogenerate: { directory: 'gpu-dc/resources' } }] },
								{ label: '시운전과 운영 인수', items: [{ autogenerate: { directory: 'gpu-dc/commissioning' } }] },
							],
						},
					],
					{ exclude: ['/'] },
				),
			],
		}),
	],
});
