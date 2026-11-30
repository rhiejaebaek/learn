// 노트(Obsidian vault)를 웹 위키로 만드는 Quartz 설정. 빌드: deploy/build.sh
import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

const neon = {
  light: "#06080c", // 바탕
  lightgray: "#1c2635", // 선, 테두리
  gray: "#7a8ba0", // 흐린 글씨
  darkgray: "#d9e6f2", // 본문
  dark: "#ffffff", // 제목
  secondary: "#00e5ff", // 링크
  tertiary: "#ff2bd6", // 강조, 마우스 올렸을 때
  highlight: "rgba(0, 229, 255, 0.08)",
  textHighlight: "#ffb02055",
}

const config: QuartzConfig = {
  configuration: {
    pageTitle: "learn // 위키",
    pageTitleSuffix: " · learn",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "ko-KR",
    baseUrl: "learn.rhiejaebaek.xyz/wiki",
    ignorePatterns: [".obsidian", ".trash", "deploy", ".github", "**/practice/**", "README.md"],
    defaultDateType: "modified",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: { header: "JetBrains Mono", body: "IBM Plex Sans KR", code: "JetBrains Mono" },
      // 늘 어두운 사이버펑크 화면 (밝은 모드도 같은 색)
      colors: { lightMode: neon, darkMode: neon },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({ priority: ["frontmatter", "git", "filesystem"] }),
      Plugin.SyntaxHighlighting({ theme: { light: "github-dark", dark: "github-dark" }, keepBackground: false }),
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
