// 노트(Obsidian vault)를 웹 위키로 만드는 Quartz 설정. 빌드: deploy/build.sh
import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

// 허브·연습 페이지(assets/calm.css)와 같은 색. 강조색은 파랑 하나.
const lightMode = {
  light: "#fbfbfc", // 바탕
  lightgray: "#e4e4e9", // 선, 테두리
  gray: "#6e6e76", // 흐린 글씨
  darkgray: "#3a3a3f", // 본문
  dark: "#1d1d1f", // 제목
  secondary: "#2f6bea", // 링크, 강조
  tertiary: "#1f4fc0", // 마우스 올렸을 때
  highlight: "rgba(47, 107, 234, 0.08)",
  textHighlight: "rgba(255, 214, 10, 0.35)",
}
const darkMode = {
  light: "#0c0d0f",
  lightgray: "#26272d",
  gray: "#8b8c95",
  darkgray: "#c9cad0",
  dark: "#ededf0",
  secondary: "#7aa2ff",
  tertiary: "#a8c1ff",
  highlight: "rgba(122, 162, 255, 0.10)",
  textHighlight: "rgba(240, 166, 64, 0.25)",
}

const config: QuartzConfig = {
  configuration: {
    pageTitle: "learn 위키",
    pageTitleSuffix: " · learn",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "ko-KR",
    baseUrl: "learn.rhiejaebaek.xyz/wiki",
    ignorePatterns: [".obsidian", ".trash", "deploy", ".github", "**/practice/**", "README.md"],
    defaultDateType: "modified",
    theme: {
      // 글꼴 파일은 deploy/build.sh 가 각 페이지 <head>에 넣어요 (Pretendard는 Google Fonts에 없어서)
      fontOrigin: "local",
      cdnCaching: true,
      typography: { header: "Pretendard Variable", body: "Pretendard Variable", code: "JetBrains Mono" },
      // 기기 설정 따라 밝은/어두운 모드
      colors: { lightMode, darkMode },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({ priority: ["frontmatter", "git", "filesystem"] }),
      Plugin.SyntaxHighlighting({ theme: { light: "github-light", dark: "github-dark" }, keepBackground: false }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({ enableSiteMap: true, enableRSS: false }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
