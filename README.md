# 我的 XP 风格个人网站

这是一个简单的静态个人网站，样式仿 Windows XP 桌面，可直接部署到 GitHub Pages。

部署说明：

1. 在本地初始化并推送到 GitHub：

```bash
git init
git add .
git commit -m "初始：XP 风格个人网站"
git remote add origin git@github.com:YOUR_USER/YOUR_REPO.git
git branch -M main
git push -u origin main
```

2. 在 GitHub 仓库设置中启用 GitHub Pages，选择 `main` 分支的根目录，保存后几分钟即可生效。

本地预览：

```bash
# 在项目根目录运行一个临时静态服务器
python3 -m http.server 8000
# 或者使用 node 的 http-server（若已安装）
# npx http-server -p 8000
```

替换个人内容：

- 编辑 `index.html` 中的关于我的文本和 `experience-window` 的内容，保存并提交即可。

添加 XP 细节资源：

- 在 `assets/` 目录放入像素字体 `PressStart2P-Regular.ttf`，可从 Google Fonts 获取。
- 若想加启动音效，请放 `xp-startup.mp3` 在 `assets/`。
 - 将你想要作为固定背景的图片命名为 `wallpaper.jpg`（或 `wallpaper.png`），放在 `assets/` 目录并提交到仓库。页面在开发/部署时会使用该文件作为不可通过页面更改的背景。

更新后提交并推送，刷新 GitHub Pages 即可看到效果。

如需我将你的个人经历填入页面，请把要展示的文字发给我，我会替你替换占位内容并完成一次提交说明。