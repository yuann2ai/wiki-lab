---
title: "10. Google 쿠버네티스 아키텍처 설계 및 구축"
description: "메가존클라우드 MSP 솔루션 아키텍트 과정 — 10. Google 쿠버네티스 아키텍처 설계 및 구축 목차"
tableOfContents: false
---

GKE 클러스터 설계, Gateway API, AWS 연동, MSA · 모두 22쪽(실습 14쪽)

<nav class="msp-list not-content" aria-label="10. Google 쿠버네티스 아키텍처 설계 및 구축">
<a href="/msp/gke/gke-vs-eks/"><span class="msp-num">1</span> <span>GKE 개요와 EKS 대비 운영 모델 비교</span></a>
<a href="/msp/gke/standard-autopilot/"><span class="msp-num">2</span> <span>Standard 모드와 Autopilot 모드</span></a>
<a href="/msp/gke/cluster-design/"><span class="msp-num">3</span> <span>GKE 클러스터 생성 시 필수 설계 요소</span></a>
<a href="/msp/gke/workload-identity/"><span class="msp-num">4</span> <span>Workload Identity Federation for GKE</span></a>
<a href="/msp/gke/gateway-api/"><span class="msp-num">5</span> <span>GKE 서비스 노출과 Gateway API</span></a>
<a href="/msp/gke/multicloud/"><span class="msp-num">6</span> <span>멀티클라우드 아키텍처 개요</span></a>
<a href="/msp/gke/gke-aws-integration/"><span class="msp-num">7</span> <span>GKE와 AWS 리소스 간 통신 시나리오</span></a>
<a href="/msp/gke/msa-concept/"><span class="msp-num">8</span> <span>MSA 기본 개념</span></a>
<a href="/msp/gke/lab-autopilot-cluster/"><span class="msp-num">9</span> <span>Autopilot 클러스터 생성</span> <em>실습</em></a>
<a href="/msp/gke/lab-standard-cluster/"><span class="msp-num">10</span> <span>Standard 클러스터 생성</span> <em>실습</em></a>
<a href="/msp/gke/lab-vpc-native/"><span class="msp-num">11</span> <span>VPC-native 클러스터</span> <em>실습</em></a>
<a href="/msp/gke/lab-workload-identity/"><span class="msp-num">12</span> <span>Workload Identity Federation</span> <em>실습</em></a>
<a href="/msp/gke/lab-daemonset/"><span class="msp-num">13</span> <span>노드풀 확장과 DaemonSet</span> <em>실습</em></a>
<a href="/msp/gke/lab-node-auto-provision/"><span class="msp-num">14</span> <span>Node Auto Provision과 ComputeClass</span> <em>실습</em></a>
<a href="/msp/gke/lab-filestore/"><span class="msp-num">15</span> <span>Filestore 연동</span> <em>실습</em></a>
<a href="/msp/gke/lab-ingress-gateway-api/"><span class="msp-num">16</span> <span>Ingress / Gateway API 노출</span> <em>실습</em></a>
<a href="/msp/gke/lab-gateway-api-https/"><span class="msp-num">17</span> <span>Gateway API에 HTTPS 인증서 적용</span> <em>실습</em></a>
<a href="/msp/gke/lab-network-policy/"><span class="msp-num">18</span> <span>NetworkPolicy</span> <em>실습</em></a>
<a href="/msp/gke/lab-aws-gcp-vpn/"><span class="msp-num">19</span> <span>AWS - GCP Static VPN</span> <em>실습</em></a>
<a href="/msp/gke/lab-serverless-memo-api/"><span class="msp-num">20</span> <span>API Gateway + Cloud Run + Firestore</span> <em>실습</em></a>
<a href="/msp/gke/lab-msa/"><span class="msp-num">21</span> <span>MSA 배포 및 운영</span> <em>실습</em></a>
<a href="/msp/gke/lab-service-mesh/"><span class="msp-num">22</span> <span>Service Mesh</span> <em>실습</em></a>
</nav>
