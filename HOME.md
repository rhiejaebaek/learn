---
title: HOME
tags: [hub]
---
# HOME

배우는 모든 것의 출발점. 여기서 영역으로, 영역에서 주제로, 주제에서 개념으로 뻗어 나가요.
웹으로 보려면 [허브 페이지](https://learn.rhiejaebaek.xyz/) (마인드맵, 모바일 OK). 이 노트들의 웹 위키는 [learn.rhiejaebaek.xyz/wiki](https://learn.rhiejaebaek.xyz/wiki/).

```mermaid
graph LR
  HOME((HOME)) --> dev[개발]
  HOME --> math[수학]
  HOME --> econ[경제학]
  HOME --> quant[퀀트]
  dev --> git
  math --> 확률 & 통계 & 미적분 & 선형대수
  econ --> 미시 & 거시 & 금융기초[금융 기초]
  quant --> 수익위험[수익과 위험] & 포트폴리오 & 백테스트
  math -.-> quant
  econ -.-> quant
  dev -.-> quant
```

## 영역
- [[dev|개발]]: 도구와 프로그래밍. 지금: [[git]]
- [[math|수학]]: [[probability|확률]] (진행 중, [실험실](https://learn.rhiejaebaek.xyz/math/probability/practice/)) → [[statistics|통계]] → [[calculus|미적분]] → [[linear-algebra|선형대수]]
- [[economics|경제학]]: [[micro|미시경제]], [[macro|거시경제]] → [[finance|금융 기초]]
- [[quant|퀀트]]: 수학 + 경제학 + 개발이 만나는 곳. [[risk-return|수익과 위험]] → [[strategy|전략과 백테스트]], [[portfolio|포트폴리오]]

## 분야를 넘는 연결 (예시)
- [[기댓값]] (수학) → [[엣지]] (퀀트): 반복하면 이기는 베팅인가?
- [[지수와 로그]] (수학) → [[복리]] (경제) → [[로그 수익률]] (퀀트)
- [[상관관계]] (수학) → [[분산투자]] (퀀트)
- [[백테스트]] (퀀트) → [[SQL]] (개발)

## 노트 쓰는 법
- 개념 하나 = 노트 하나. 관련 개념은 `[[위키링크]]`로 잇기.
- 모든 개념 노트 끝에 **내가 틀렸던 생각** 칸. 날짜를 작게 붙여서 쌓아요.
- 직접 만져 보는 연습은 주제 폴더의 `practice/` 웹페이지에서.
