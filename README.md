# 响应式个人博客网站

这是一个使用 HTML5、CSS3 和原生 JavaScript 完成的课程设计项目，主题为“前端学习与校园生活”。

## 已实现功能

- HTML5 语义化结构：`header`、`nav`、`main`、`section`、`article`、`aside`、`footer`
- 手机、平板和 PC 三端响应式布局
- 明暗主题切换，并使用 localStorage 保存主题偏好
- 按“前端技术、校园成长、生活随笔”筛选文章
- 评论表单非空与邮箱格式验证
- 评论即时显示，并使用 localStorage 保存在当前浏览器
- 移动端折叠导航菜单
- 键盘焦点、ARIA 状态和减少动画偏好支持

## 运行方式

本项目没有外部依赖，可直接双击打开：

```text
代码/index.html
```

也可以在项目根目录启动本地服务器：

```powershell
python -m http.server 8000 --directory ".\代码"
```

然后访问 `http://localhost:8000`。

## 自动测试

使用 Node.js 内置测试运行器：

```powershell
node --test ".\代码\tests\blog-core.test.js"
```

测试覆盖文章筛选、主题值处理、评论验证，以及页面语义结构和交互钩子。

## 目录结构

```text
代码/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── app.js
│   └── blog-core.js
├── tests/
│   └── blog-core.test.js
└── README.md
```

## localStorage 数据

- `blog-theme`：保存 `light` 或 `dark`
- `blog-comments`：保存用户提交的评论数组
