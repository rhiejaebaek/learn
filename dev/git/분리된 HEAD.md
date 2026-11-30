---
tags: [git, concept]
aliases: [detached HEAD]
---
# 분리된 HEAD (detached HEAD)

← [[git]] · 이전: [[HEAD]] · 다음: [[reset]]

> **이름표 없이 커밋에 직접 선 상태.** 구경은 OK, 커밋하면 따라오는 이름표가 없다.

- `git checkout 해시`나 `git checkout HEAD~1`로 들어가요.
- 여기서 만든 커밋은 떠나면 아무 이름표도 안 가리켜서 **길을 잃어요** (지워지진 않음).
- 지키려면 떠나기 전에 `git branch 이름`.

```
git checkout HEAD~1       # 한 칸 과거로 구경
git switch main           # 돌아오기
```

## 내가 틀렸던 생각
- (아직 없음. 레슨 6을 해 보면 채워요.)

## 연습
[레슨 6: 분리된 HEAD](https://rhiejaebaek.github.io/learn/dev/git/practice/#detached)
