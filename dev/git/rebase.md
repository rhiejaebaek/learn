---
tags: [git, concept]
---
# rebase

← [[git]] · 이전: [[빨리 감기]] · 비교: [[머지]]

> **나를 → X 위로 옮겨 심는다.** 내 커밋을 복사해 다시 쌓으니 그래프가 한 줄이 된다.

- 부모가 바뀌면 다른 사진이라 **해시가 새로** 생겨요(복사본 ′). 원본은 이름표 없이 남아요.
- [[머지]]는 두 길을 묶고, rebase는 한 길로 편다.
- rebase 뒤엔 상대가 그냥 뒤처진 상태라 머지하면 [[빨리 감기]]가 돼요.

```
git switch feature
git rebase main           # feature의 커밋을 main 위로
```

## 내가 틀렸던 생각
- (아직 없음. 레슨 8을 해 보면 채워요.)

## 연습
[레슨 8: rebase = 옮겨 심기](https://rhiejaebaek.github.io/learn/dev/git/practice/#rebase)
