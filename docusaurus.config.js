// @ts-check
// `@type` JSDoc annotations allow editor autocompletion and type checking
// (when paired with `@ts-check`).
// There are various equivalent ways to declare your Docusaurus config.
// See: https://docusaurus.io/docs/api/docusaurus-config

import { File } from "node:buffer";
import { themes as prismThemes } from "prism-react-renderer";

if (!globalThis.File) {
  globalThis.File = File;
}

const siteUrl = "https://code-progressive.netlify.app";
const siteDescription =
  "整理前端、JavaScript、React、Vue、TypeScript、Node.js 與 LeetCode 的學習筆記與實作紀錄。";

// Public notes may refer to local-only plans. Keep their link text, but do not
// publish links that would lead to pages omitted from the production build.
function removeCareerBlueprintLinks() {
  return (tree) => {
    function visit(node) {
      if (!node.children) return;
      node.children = node.children.flatMap((child) => {
        if (child.type === "link" && child.url.includes("career-blueprint/")) {
          return child.children;
        }
        visit(child);
        return [child];
      });
    }
    visit(tree);
  };
}

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: "__yeah! Code",
  tagline: "前端、JavaScript、React、Vue、TypeScript 與演算法學習筆記",
  url: siteUrl,
  favicon: "img/code.png",
  titleDelimiter: "|",
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: "/",

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: "facebook", // Usually your GitHub org/user name.
  projectName: "docusaurus", // Usually your repo name.

  onBrokenLinks: "throw",
  onBrokenMarkdownLinks: "warn",

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: "zh-TW",
    locales: ["zh-TW"],
  },
  headTags: [
    {
      tagName: "script",
      attributes: {},
      innerHTML: `
        window.dataLayer = window.dataLayer || [];
        window.gtag =
          window.gtag ||
          function gtag() {
            window.dataLayer.push(arguments);
          };
      `,
    },
  ],
  scripts: [
    {
      async: true,
      src: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6522129511614311",
      crossorigin: "anonymous",
    },
  ],
  plugins: [

    [
      "@docusaurus/plugin-google-gtag",
      {
        trackingID: "G-279PGEJ1XN",
        anonymizeIP: true,
      },
    ],
  ],
  presets: [
    [
      "classic",
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: "./sidebars.js",
          // Keep the personal career plan available in local development only.
          exclude:
            process.env.NODE_ENV === "production"
              ? ["**/career-blueprint/**"]
              : undefined,
          beforeDefaultRemarkPlugins:
            process.env.NODE_ENV === "production"
              ? [removeCareerBlueprintLinks]
              : [],
        },
        blog: false,
        sitemap: {
          changefreq: "weekly",
          priority: 0.5,
          lastmod: "date",
        },
        theme: {
          customCss: "./src/css/custom.css",
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: "img/code.png",
      metadata: [
        {
          name: "description",
          content: siteDescription,
        },
        {
          name: "keywords",
          content:
            "前端, JavaScript, React, Vue, TypeScript, Node.js, LeetCode, 技術筆記",
        },
        {
          property: "og:description",
          content: siteDescription,
        },
        {
          property: "og:site_name",
          content: "__yeah! Code",
        },
        {
          property: "og:type",
          content: "website",
        },
      ],
      navbar: {
        title: "__yeah! Code",
        logo: {
          alt: "__yeah! Code 首頁",
          src: "img/code.png",
        },
        items: [
          {
            type: "localeDropdown",
          },
          {
            type: "docSidebar",
            sidebarId: "tutorialSidebar",
            position: "left",
            label: "Note",
          },
          {
            href: "https://medium.com/at99percent",
            label: "Medium",
            position: "right",
          },
        ],
      },
      footer: {
        style: "dark",
        links: [],
        copyright: `Copyright © ${new Date().getFullYear()} __yeah! Code`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
      },
    }),
};

export default config;
