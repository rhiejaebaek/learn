import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  afterBody: [],
  footer: Component.Footer({
    links: {
      "← learn 허브 (마인드맵)": "https://learn.rhiejaebaek.xyz/",
      "확률 실험실": "https://learn.rhiejaebaek.xyz/math/probability/practice/",
      "git 놀이터": "https://learn.rhiejaebaek.xyz/dev/git/practice/",
      GitHub: "https://github.com/rhiejaebaek/learn",
    },
  }),
}

export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    Component.ConditionalRender({
      component: Component.Breadcrumbs(),
      condition: (page) => page.fileData.slug !== "index",
    }),
    Component.TagList(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({ components: [{ Component: Component.Search(), grow: true }, { Component: Component.Darkmode() }] }),
    Component.Explorer({
      // 폴더 이름을 한국어로 보여 주기 (이 함수는 브라우저로 그대로 복사돼서, 바깥 변수를 쓰면 안 돼요)
      mapFn: (node) => {
        const ko: Record<string, string> = {
          dev: "개발", math: "수학", economics: "경제학", quant: "퀀트",
          probability: "확률", statistics: "통계", calculus: "미적분", "linear-algebra": "선형대수",
          micro: "미시경제", macro: "거시경제", finance: "금융 기초",
          "risk-return": "수익과 위험", portfolio: "포트폴리오", strategy: "전략과 백테스트",
        }
        if (node.isFolder && ko[node.slugSegment]) node.displayName = ko[node.slugSegment]
      },
    }),
  ],
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.Breadcrumbs(), Component.ArticleTitle()],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Flex({ components: [{ Component: Component.Search(), grow: true }, { Component: Component.Darkmode() }] }),
    Component.Explorer({
      // 폴더 이름을 한국어로 보여 주기 (이 함수는 브라우저로 그대로 복사돼서, 바깥 변수를 쓰면 안 돼요)
      mapFn: (node) => {
        const ko: Record<string, string> = {
          dev: "개발", math: "수학", economics: "경제학", quant: "퀀트",
          probability: "확률", statistics: "통계", calculus: "미적분", "linear-algebra": "선형대수",
          micro: "미시경제", macro: "거시경제", finance: "금융 기초",
          "risk-return": "수익과 위험", portfolio: "포트폴리오", strategy: "전략과 백테스트",
        }
        if (node.isFolder && ko[node.slugSegment]) node.displayName = ko[node.slugSegment]
      },
    }),
  ],
  right: [],
}
