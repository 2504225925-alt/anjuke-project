# 安居客网站仿制项目 — 项目规则（agents.md）

姓名：于桐彬　学号：24003150115　创建时间：2026年12月

## 一、命名约定
- 所有 HTML 的 id / class 选择器以姓的拼音 `yu` 开头，如 `yu_header`、`yu_nav`、`yu_main`、`yu_footer`、`yu_card`。
- JavaScript 变量、函数使用小驼峰命名，并以 `yu` 开头，如 `yuGetHouses()`、`yuRenderList()`、`yuCurrentUser`。
- CSS 类名统一小写、单词间用连字符，前缀 `yu-`，如 `yu-card`、`yu-btn-primary`。
- 后端实体字段名使用英文小写，表名复数形式：`houses`、`rents`、`agents`、`users`、`comments`、`categories`。
- 所有目录与文件名使用英文，禁止中文文件名与目录名。

## 二、目录约定
```
project/
├── index.html / list.html / detail.html / login.html / register.html
├── profile.html / search.html / about.html / admin.html / ai.html
├── agents.md / README.md
├── css/yu_anju.css          # 全站唯一外部样式表
├── js/yu_common.js          # 公共脚本（导航、页脚、工具函数）
├── js/yu_api.js             # 数据接口封装（fetch + 统一响应）
├── js/yu_*.js               # 各页面脚本
├── images/                  # 本地图片素材（真实照片 + SVG 图标）
├── backend/                 # Python 后端 + SQLite 数据库（路径 A）
├── data/                    # JSON 数据文件（数据库迁移来源 + 降级快照）
└── screenshots/             # 报告截图
```

## 三、代码风格
- HTML5 文档类型，`<html lang="zh-CN">`，head 中必须设置 viewport。
- 每个文件头部注释包含姓名、学号、时间。
- 使用原生 HTML5 + CSS3 + ES6+，禁止 Vue / React / jQuery / Bootstrap / CDN。
- 布局使用 Flex / Grid，禁止 table 布局与 float 布局。
- JavaScript 使用 `const` / `let`，事件绑定使用 `addEventListener`。
- 数据请求统一通过 `yu_api.js`，响应格式 `{ code, message, data }`。
- 图片、图标、字体全部本地存放，禁止 CDN 与带文字截图充当图片。
- Git 提交信息使用 Conventional Commits：`feat:`、`fix:`、`docs:`、`style:`、`chore:` 等。

## 四、字体与静态资源说明
- 字体：使用操作系统内置字体（Microsoft YaHei / PingFang SC / Arial），不引入任何外部字体文件与在线字体服务，避免 CDN 依赖。
- 图标：全部使用本地 SVG 图标（images/icons.svg），通过 <use> 引用，不使用 iconfont 在线服务。
- 图片：房源、小区、装修等图片均下载到本地 images/ 目录，不使用外链。
