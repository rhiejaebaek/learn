# learn

직접 만들어 보면서 배우는 저장소. 이 폴더 전체가 **Obsidian vault**(노트 보관함)이고, 동시에 **웹사이트**예요.

- 웹으로 보기: [learn.rhiejaebaek.xyz](https://learn.rhiejaebaek.xyz/) (마인드맵 → 주제 → 연습 페이지, 모바일 OK)
- 위키로 보기: [learn.rhiejaebaek.xyz/wiki](https://learn.rhiejaebaek.xyz/wiki/) (노트를 웹에서. `[[링크]]`, 백링크, 연결 그래프)
- 노트로 보기: Obsidian에서 이 폴더를 vault로 열고 [[HOME]]부터. 노트끼리 `[[위키링크]]`로 이어져 있어요.

## 구조

```
learn/
├── index.html          ← 웹 허브 (마인드맵)
├── HOME.md             ← Obsidian 허브 노트
├── assets/calm.css     ← 공통 디자인 (색·글꼴·버튼·레슨 부품, 밝은/어두운 모드)
├── dev/                ← 영역: 개발
│   ├── dev.md          ← 영역 허브
│   └── git/            ← 주제 (이름으로, 날짜 아님)
│       ├── git.md      ← 주제 허브: 개념 지도, 아직 모르는 것, 세션 기록
│       ├── 커밋.md …   ← 개념 노트 (개념 하나 = 노트 하나)
│       └── practice/index.html   ← 인터랙티브 연습 페이지
├── math/               ← 영역: 수학 (probability/ statistics/ calculus/ linear-algebra/)
├── economics/          ← 영역: 경제학 (micro/ macro/ finance/)
├── quant/              ← 영역: 퀀트 (risk-return/ portfolio/ strategy/)
└── photo/              ← 영역: 사진 (shooting/ editing/, 두 실험실이 같이 쓰는 lab.js·lab.css)
```

## 배포

- `main`에 푸시되면 GitHub Action(`.github/workflows/deploy.yml`)이 `deploy/build.sh`로 사이트를 만들고(노트 → Quartz 위키 `/wiki`) Cloudflare에 올려요 → `learn.rhiejaebaek.xyz` (설정: `wrangler.jsonc`, 위키 모양: `deploy/wiki/`).
- GitHub Pages 주소(`rhiejaebaek.github.io/learn`)도 그대로 열려요.

## 규칙

1. **영역 → 주제 → 개념** 순서로 폴더와 노트를 만들어요. 주제 폴더 이름은 날짜가 아니라 주제 이름.
2. **개념 하나 = 노트 하나.** 관련 개념은 `[[위키링크]]`로 잇고, 다른 영역과 이어지면 그것도 링크해요 (예: 퀀트 ↔ 수학).
3. 모든 개념 노트 끝에 **내가 틀렸던 생각** 칸을 두고, 실제로 틀렸던 생각을 날짜와 함께 쌓아요. 주제 허브에는 **아직 모르는 것**과 **세션 기록**.
4. **연습은 웹페이지로.** 서버 없이 브라우저에서 바로 돌아가는 정적 HTML, 모바일에서도 쓸 수 있게. 개념 노트에서 해당 레슨으로 바로 링크해요.
5. 매번 `HOME.md`, 영역 허브, 웹 허브(`index.html`의 데이터), 아래 목록을 갱신해요.
6. 임시 파일과 조사용 스크립트는 지우고 결과물만 남겨요.
7. 설명은 한국어로, 전문용어는 풀어서.
8. **디자인은 차분하게.** 새 페이지는 `assets/calm.css`를 쓰고, 강조색은 하나(`--accent`), 초록/빨강은 맞음/틀림에만. 빛 번짐·그라데이션 글씨는 안 쓰고, 고정폭 글꼴은 명령어·코드에만.

## 목록

| 영역 | 주제 | 한 줄 요약 | 연습 | 마지막 세션 |
|------|------|-----------|------|------------|
| 개발 | [git](dev/git/git.md) | 커밋 그래프와 이름표(브랜치, HEAD)로 버전 관리 이해하기 | [놀이터](https://rhiejaebaek.github.io/learn/dev/git/practice/) | 2026-11-30 |
| 수학 | [확률](math/probability/probability.md) | 불확실한 일을 숫자로. 기댓값, 분산, 정규분포 | [실험실](https://rhiejaebaek.github.io/learn/math/probability/practice/) | 2026-11-30 |
| 수학 | [통계](math/statistics/statistics.md) | 일부 데이터로 전체 추측. 상관, 회귀, 검정 | | 예정 |
| 수학 | [미적분](math/calculus/calculus.md) | 변화 다루기. 지수·로그, 미분, 최적화 | | 예정 |
| 수학 | [선형대수](math/linear-algebra/linear-algebra.md) | 벡터와 행렬로 여러 자산 한 번에 | | 예정 |
| 경제학 | [미시경제](economics/micro/micro.md) | 수요와 공급, 한계, 기회비용 | | 예정 |
| 경제학 | [거시경제](economics/macro/macro.md) | GDP, 물가, 금리, 경기 | | 예정 |
| 경제학 | [금융 기초](economics/finance/finance.md) | 복리, 현재가치, 주식·채권 | | 예정 |
| 퀀트 | [수익과 위험](quant/risk-return/risk-return.md) | 수익률, 변동성, 샤프 비율, 낙폭 | | 예정 |
| 퀀트 | [전략과 백테스트](quant/strategy/strategy.md) | 엣지, 켈리, 모멘텀, 과최적화 | | 예정 |
| 퀀트 | [포트폴리오](quant/portfolio/portfolio.md) | 분산투자, 효율적 투자선, 베타 | | 예정 |
| 사진 | [촬영](photo/shooting/shooting.md) | 노출 삼각형, 심도, 측광, 히스토그램, 빛, 구도 | [실험실](https://learn.rhiejaebaek.xyz/photo/shooting/practice/) | 2026-12-02 |
| 사진 | [보정](photo/editing/editing.md) | RAW, 화이트밸런스, 톤, 커브, HSL, 컬러 그레이딩 | [실험실](https://learn.rhiejaebaek.xyz/photo/editing/practice/) | 2026-12-02 |
