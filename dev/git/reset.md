---
tags: [git, concept]
---
# reset

← [[git]] · 이전: [[분리된 HEAD]]

> **내 이름표 되감기.** 커밋은 지워지지 않는다. 가리키는 이름표가 없어질 뿐.

| 강도 | 이름표 | 커밋 준비 상태 | 파일 |
|---|---|---|---|
| `--soft` | 되감음 | 그대로 둠 | 그대로 |
| `--mixed` (기본) | 되감음 | 풀어 버림 | 그대로 |
| `--hard` | 되감음 | 풀어 버림 | **덮어씀 (위험)** |

```
git reset HEAD~1          # 한 칸 되감기
git reset --hard HEAD~1   # 파일까지 되돌리기. 커밋 안 한 작업은 사라짐
```

## 내가 틀렸던 생각
- (아직 없음. 레슨 7을 해 보면 채워요.)

## 연습
[레슨 7: reset = 되감기](https://rhiejaebaek.github.io/learn/dev/git/practice/#reset)
