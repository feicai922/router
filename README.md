# 服务导航

一个部署在 GitHub Pages 上的 Vue 3 服务导航页。可集中展示内网服务，并通过 Firebase 实时维护服务器地址和服务列表。

## 本地运行

需要 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

打开终端显示的本地地址即可预览。

## 构建

```bash
npm run build
```

构建产物在 `dist/` 目录。部署静态站点时必须发布该目录，不能直接发布项目根目录，否则浏览器会找不到 `/src/main.js` 并显示空白页。

## 部署到 GitHub Pages

仓库已经包含 [部署工作流](.github/workflows/deploy.yml)。在 GitHub 仓库中依次打开：

1. **Settings** → **Pages**。
2. 在 **Build and deployment** 的 **Source** 中选择 **GitHub Actions**。
3. 推送到 `main` 分支，或在 **Actions** 页面手动运行 `Deploy to GitHub Pages`。
4. 等待工作流完成后访问 `https://feicai922.github.io/router/`。

如果 Pages 的 Source 是 **Deploy from a branch**，GitHub 会直接发布源码，Vue 页面将无法运行。请切换为 **GitHub Actions**。

## Firebase 配置

在 `src/firebase.js` 中填写 Firebase Web 配置。首次使用时，在页面右上角打开“管理服务”，使用 Google 登录，并按提示将管理员 UID 写入 Firestore 安全规则。

## 状态灯

服务列表用红、黄、绿信号灯展示浏览器探测状态：

- 绿灯：服务地址可达。
- 黄灯：正在检测，或尚未配置服务器地址。
- 红灯：浏览器无法连接该地址。

如果 Pages 使用 HTTPS，而服务地址仍为 HTTP，浏览器的混合内容限制可能会导致探测显示红灯。为得到可靠状态，请为服务提供 HTTPS，或增加同源的后端健康检查接口。
