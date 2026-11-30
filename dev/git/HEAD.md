---
tags: [git, concept]
---
# HEAD

← [[git]] · 이전: [[브랜치]] · 다음: [[머지]], [[분리된 HEAD]]

> **지금 내가 선 곳에 꽂힌 핀.** 모든 git 명령의 숨은 주어.

- 보통 HEAD → 이름표([[브랜치]]) → [[커밋]] 순서로 가리켜요.
- `switch`는 핀만 옮겨요. 커밋도 이름표도 그대로. (진짜 git에선 폴더 속 파일이 그 시점으로 바뀌어요.)
- 커밋하면 HEAD가 있는 이름표만 따라와요.
- `HEAD~1` = HEAD에서 한 칸 거슬러(부모). `~2` = 두 칸.

```
git switch feature        # 핀을 feature로
git switch -c fix         # fix 이름표를 만들고(create) 바로 이동
git status                # 지금 어디 서 있는지
```

## 내가 틀렸던 생각
- <small>2026-11-30</small> 명령이 어느 쪽을 바꾸는지 매번 헷갈렸다. → 규칙 하나로 정리: **주어는 언제나 HEAD.** 바꾸고 싶은 브랜치로 먼저 이동한다.

## 연습
[레슨 3: HEAD · 이동](https://rhiejaebaek.github.io/learn/dev/git/practice/#head)
