<p align="center"><img src="./docs/public/logo/agentnetfence-logo.svg" width="112" alt="AgentNetFence"></p>

# AgentNetFence 官网

[AgentNetFence](https://github.com/gojue/AgentNetFence) 的中文与英文文档站。首页由 Vue 组件和本地 Canvas 动画组成，文档使用 VitePress 及其本地全文检索。站点可单独构建，无需运行主项目、调用线上 API 或提供密钥。

![AgentNetFence 中文官网首屏，AI Agent 在透明沙箱中发出网络请求](./docs/public/images/preview.png)

## 本地运行

推荐 Node.js 22，pnpm 版本由 `package.json` 固定。已安装 pnpm 时可以省略下面的 `corepack` 前缀。

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

## 构建与检查

```sh
corepack pnpm test
corepack pnpm preview
```

构建产物在 `docs/.vitepress/dist/`。预览服务仅监听本机 `127.0.0.1:4173`，默认从域名根目录提供服务。若使用子路径，请在构建和预览时分别设置相同的 `SITE_BASE`，例如 `SITE_BASE=/anf-website/ corepack pnpm test`。CI 检查双语路径、页面内链接与锚点、前端资源、两种搜索索引及机器人动画。

## 部署

### GitHub Pages

每次推送到 `master` 后，[GitHub Actions](https://github.com/gojue/anf-website/actions/workflows/check.yml) 会检查根路径，读取 Pages 站点路径后重新构建并检查链接。检查通过后，工作流将同一份构建产物发布到 [GitHub Pages](https://gojue.github.io/anf-website/)。其他分支的推送、拉取请求和手动运行仅执行检查。

在仓库的 Settings → Pages → Build and deployment 中选择 GitHub Actions。当前项目站点使用 `/anf-website/`，无需把 `SITE_BASE` 写进全局环境变量。

### Vercel

从仓库根目录构建，保留根路径 `/`。根目录的 [vercel.json](./vercel.json) 指定 VitePress、构建命令 `pnpm run build` 和输出目录 `docs/.vitepress/dist`。无需配置 GitHub Pages 的路径前缀。

## 内容维护

- 英文文档放在 `docs/en/`，发布到网站根目录 `/`。中文文档放在 `docs/zh/`，发布到 `/zh/`。原 `/en/` 下的链接在构建后跳转到对应的英文页面。标题使用一级标题，引用其他文章时使用相对 Markdown 路径。
- 目录顺序与导航位于 `docs/.vitepress/config/`，主题样式、首页、动画、请求模拟和对比表位于 `docs/.vitepress/theme/`。
- 首页第 06 节的中英文视频在 [ProjectVideo.vue](./docs/.vitepress/theme/components/home/ProjectVideo.vue) 中配置。更换视频时，更新对应语言的 Mux 公开播放 ID（Playback ID）和时长。构建过程无需访问 Mux。
- 首页的两种域名演示从同一沙箱发出相同请求。更新时同步检查 `components/home/commands.json`、两份快速开始和随包示例。
- `docs/public/` 中的配置示例、图解和 OpenAPI 契约来自主项目公开版本 `4df98bc`。更新主项目版本时同步核验引用、授权条件、报文和文档。
- 对比页面分别注明第三方公开资料与本项目实验的来源和边界。更新结论时同步复核对比表、日期与版本。

## License

Copyright 2026 CFC4N. [Apache-2.0](./LICENSE).
