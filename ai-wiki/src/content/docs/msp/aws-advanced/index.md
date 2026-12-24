---
title: "8. 모범사례기반 AWS 고급아키텍처 설계"
description: "메가존클라우드 MSP 솔루션 아키텍트 과정 — 8. 모범사례기반 AWS 고급아키텍처 설계 목차"
tableOfContents: false
---

멀티 계정, 하이브리드 네트워크, WAF, EKS · 모두 26쪽(실습 19쪽)

<nav class="msp-list not-content" aria-label="8. 모범사례기반 AWS 고급아키텍처 설계">
<a href="/msp/aws-advanced/multi-tier/"><span class="msp-num">1</span> <span>고급 멀티 티어 아키텍처와 설계 원칙</span></a>
<a href="/msp/aws-advanced/multi-account/"><span class="msp-num">2</span> <span>멀티 계정 관리와 거버넌스 기초</span></a>
<a href="/msp/aws-advanced/network-connectivity/"><span class="msp-num">3</span> <span>고급 네트워크 연결 아키텍처</span></a>
<a href="/msp/aws-advanced/container-platform/"><span class="msp-num">4</span> <span>컨테이너 및 현대적 애플리케이션 플랫폼</span></a>
<a href="/msp/aws-advanced/security/"><span class="msp-num">5</span> <span>고급 보안 아키텍처</span></a>
<a href="/msp/aws-advanced/cost-edge/"><span class="msp-num">6</span> <span>비용 최적화와 엣지 아키텍처</span></a>
<a href="/msp/aws-advanced/lab-transit-gateway/"><span class="msp-num">7</span> <span>Transit Gateway</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-site-to-site-vpn-1-tunnel/"><span class="msp-num">8</span> <span>Site-to-Site VPN(1 터널)</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-site-to-site-vpn-2-tunnels/"><span class="msp-num">9</span> <span>Site-to-Site VPN(2 터널)</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-gateway-endpoint/"><span class="msp-num">10</span> <span>Gateway Endpoint</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-interface-endpoint/"><span class="msp-num">11</span> <span>Interface Endpoint</span> <em>실습</em></a>
<a href="/msp/aws-advanced/route53-routing-policy/"><span class="msp-num">12</span> <span>Route 53 DNS와 라우팅 정책</span></a>
<a href="/msp/aws-advanced/lab-waf/"><span class="msp-num">13</span> <span>AWS WAF</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-waf-logging/"><span class="msp-num">14</span> <span>AWS WAF 로깅</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-waf-athena/"><span class="msp-num">15</span> <span>WAF 로그를 Athena로 조회</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-kms-secrets-manager/"><span class="msp-num">16</span> <span>KMS + Secrets Manager</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-backup/"><span class="msp-num">17</span> <span>AWS Backup</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-ecr/"><span class="msp-num">18</span> <span>Amazon ECR</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-setup/"><span class="msp-num">19</span> <span>EKS 클러스터 설치</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-loadbalancer/"><span class="msp-num">20</span> <span>EKS LoadBalancer 서비스</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-ebs-csi/"><span class="msp-num">21</span> <span>EKS EBS CSI 동적 볼륨</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-alb-ingress/"><span class="msp-num">22</span> <span>EKS ALB Ingress</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-alb-ingress/load-balancer-controller/" class="sub"><span class="msp-num">22-1</span> <span>Load Balancer Controller 설치</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-efs-csi/"><span class="msp-num">23</span> <span>EKS EFS CSI 공유 스토리지</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-eks-pod-identity/"><span class="msp-num">24</span> <span>EKS Pod Identity로 S3 접근</span> <em>실습</em></a>
<a href="/msp/aws-advanced/lab-sqs/"><span class="msp-num">25</span> <span>SQS 활용 아키텍처</span> <em>실습</em></a>
</nav>
