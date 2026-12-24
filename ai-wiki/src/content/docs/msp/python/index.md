---
title: "15. 클라우드 자동화를 위한 파이썬 프로그래밍"
description: "메가존클라우드 MSP 솔루션 아키텍트 과정 — 15. 클라우드 자동화를 위한 파이썬 프로그래밍 목차"
tableOfContents: false
---

boto3 운영 자동화, 로그 분석, Bedrock 챗봇 · 모두 27쪽(실습 11쪽)

<nav class="msp-list not-content" aria-label="15. 클라우드 자동화를 위한 파이썬 프로그래밍">
<a href="/msp/python/intro/"><span class="msp-num">1</span> <span>과정 소개와 실습 환경 준비</span></a>
<a href="/msp/python/python-basics/"><span class="msp-num">2</span> <span>자동화 코드를 위한 파이썬 기초 문법</span></a>
<a href="/msp/python/python-basics/variables/" class="sub"><span class="msp-num">2-1</span> <span>변수와 자료형</span></a>
<a href="/msp/python/python-basics/list-dict/" class="sub"><span class="msp-num">2-2</span> <span>리스트와 딕셔너리</span></a>
<a href="/msp/python/python-basics/control-flow/" class="sub"><span class="msp-num">2-3</span> <span>조건문과 반복문</span></a>
<a href="/msp/python/python-basics/functions-modules/" class="sub"><span class="msp-num">2-4</span> <span>함수와 모듈</span></a>
<a href="/msp/python/python-basics/files-json/" class="sub"><span class="msp-num">2-5</span> <span>파일 처리와 JSON 처리</span></a>
<a href="/msp/python/python-basics/exceptions/" class="sub"><span class="msp-num">2-6</span> <span>예외 처리와 코드 읽기 실습</span></a>
<a href="/msp/python/python-basics/tuple-set/" class="sub"><span class="msp-num">2-7</span> <span>tuple과 set</span></a>
<a href="/msp/python/python-basics/lab-server-inventory/" class="sub"><span class="msp-num">2-8</span> <span>서버 인벤토리 점검 자동화</span> <em>실습</em></a>
<a href="/msp/python/boto3/"><span class="msp-num">3</span> <span>boto3와 AWS API 자동화 입문</span></a>
<a href="/msp/python/automation-scripts/"><span class="msp-num">4</span> <span>운영 자동화 스크립트 작성 기법</span></a>
<a href="/msp/python/automation-scripts/lab-s3/" class="sub"><span class="msp-num">4-1</span> <span>S3 자동화 스크립트</span> <em>실습</em></a>
<a href="/msp/python/automation-scripts/lab-ec2-func/" class="sub"><span class="msp-num">4-2</span> <span>ec2_func 패키지로 EC2 운영 자동화</span> <em>실습</em></a>
<a href="/msp/python/security-checks/"><span class="msp-num">5</span> <span>AWS 운영/보안 점검 자동화</span></a>
<a href="/msp/python/security-checks/lab-assume-role/" class="sub"><span class="msp-num">5-1</span> <span>사용자 권한별 AssumeRole</span> <em>실습</em></a>
<a href="/msp/python/security-checks/lab-login-aws-ops/" class="sub"><span class="msp-num">5-2</span> <span>로그인 기반 AWS 운영 자동화</span> <em>실습</em></a>
<a href="/msp/python/log-analysis/"><span class="msp-num">6</span> <span>로그 파일 분석 자동화</span></a>
<a href="/msp/python/cloudwatch-s3-logs/"><span class="msp-num">7</span> <span>CloudWatch Logs와 S3 로그 분석 자동화</span></a>
<a href="/msp/python/bedrock/"><span class="msp-num">8</span> <span>Amazon Bedrock 기본 이해</span></a>
<a href="/msp/python/bedrock-rag-chatbot/"><span class="msp-num">9</span> <span>Amazon Bedrock과 RAG를 이용한 운영 시스템 챗봇 만들기</span></a>
<a href="/msp/python/bedrock-rag-chatbot/lab-knowledge-base/" class="sub"><span class="msp-num">9-1</span> <span>Knowledge Base 챗봇</span> <em>실습</em></a>
<a href="/msp/python/bedrock-rag-chatbot/knowledge-base-python/" class="sub"><span class="msp-num">9-2</span> <span>Python으로 운영 챗봇 만들기</span> <em>실습</em></a>
<a href="/msp/python/bedrock-rag-chatbot/lab-status-agent/" class="sub"><span class="msp-num">9-3</span> <span>운영 상태 조회 챗봇</span> <em>실습</em></a>
<a href="/msp/python/bedrock-rag-chatbot/agent-python/" class="sub"><span class="msp-num">9-4</span> <span>Python으로 Agent 호출</span> <em>실습</em></a>
<a href="/msp/python/lab-nl-analysis-s3-athena/"><span class="msp-num">10</span> <span>S3·Athena 환경 구성</span> <em>실습</em></a>
<a href="/msp/python/lab-nl-analysis-bedrock-streamlit/"><span class="msp-num">11</span> <span>Bedrock SQL 생성과 Streamlit 시각화</span> <em>실습</em></a>
</nav>
