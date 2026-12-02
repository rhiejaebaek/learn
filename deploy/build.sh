#!/usr/bin/env bash
# 배포용 사이트를 _site/ 에 만들어요.
#   _site/            ← 저장소 그대로 (허브, 연습 페이지, 노트 원본)
#   _site/wiki/       ← 노트를 Quartz로 만든 웹 위키 ([[링크]], 백링크, 그래프)
# 사용: bash deploy/build.sh   (Node 22 이상 필요)
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
QV="v4.5.2"
Q="$ROOT/.quartz"
cd "$ROOT"
rm -rf _site && mkdir -p _site

# 1) 정적 파일 복사 (.assetsignore 에 적힌 건 빼고)
tar --exclude-vcs --exclude=./_site --exclude=./.quartz --exclude-from=<(sed 's#^#./#' .assetsignore) -cf - . | tar -xf - -C _site

# 2) Quartz 준비
if [ ! -d "$Q/.git" ]; then git clone -q --depth 1 --branch "$QV" https://github.com/jackyzha0/quartz.git "$Q"; fi
( cd "$Q" && [ -d node_modules ] || npm ci --no-audit --no-fund --silent )
cp deploy/wiki/quartz.config.ts deploy/wiki/quartz.layout.ts "$Q/"
cp deploy/wiki/custom.scss "$Q/quartz/styles/custom.scss"

# 3) 노트를 content 로 (HOME 이 위키 첫 화면)
rm -rf "$Q/content" && mkdir -p "$Q/content"
find . -name '*.md' -not -path './.git/*' -not -path './_site/*' -not -path './.quartz/*' -not -path './deploy/*' -not -path './.github/*' -print0 \
  | while IFS= read -r -d '' f; do mkdir -p "$Q/content/$(dirname "$f")"; cp "$f" "$Q/content/$f"; done
# HOME.md 를 위키 첫 화면(index)으로. [[HOME]] 링크는 별칭으로 계속 동작해요.
mv "$Q/content/HOME.md" "$Q/content/index.md"
sed -i '0,/^---$/!{0,/^---$/s//aliases: [HOME]\n---/}' "$Q/content/index.md"

# 4) 빌드
( cd "$Q" && npx quartz build -d content -o "$ROOT/_site/wiki" >/dev/null )

# 5) 글꼴: 허브·연습 페이지와 같은 Pretendard(한글) + JetBrains Mono(코드)
FONTS='<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600\&display=swap">'
find _site/wiki -name '*.html' -exec sed -i "s#</head>#${FONTS}</head>#" {} +
echo "built: $(find _site/wiki -name '*.html' | wc -l) wiki pages"
