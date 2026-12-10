# 安居客网站仿制项目（高级网页设计 I 三级项目）

姓名：于桐彬　学号：24003150115

## 一、项目概况
本项目为《高级网页设计 I》三级项目作品，模仿安居客房产信息网站，实现一个 PC 端房源信息网站。项目包含前台页面、后台管理、数据接口、登录注册、AI 智能找房助手等功能，所有资源本地化，使用原生 HTML5 / CSS3 / JavaScript 开发。

选题：安居客房产网站模仿与制作
端：PC 端
后端路径：路径 A（Python 后端 + SQLite 真实数据库，附本地 JSON 降级）
发布地址：
Gitee: https://gitee.com/ainila_ytb/anjuke-project
GitHub: https://github.com/2504225925-alt/anjuke-project
在线访问: https://2504225925-alt.github.io/anjuke-project/
（公开仓库，可 git clone）

## 二、技术架构
- 表现层：HTML5 + CSS3（Flex / Grid 布局、transition / animation 动画、Canvas 装饰光点动画（首页底部漂浮效果））
- 逻辑层：原生 JavaScript（ES6+），fetch 异步请求，localStorage 状态保持
- 数据层：本地 JSON 文件（houses / agents / users / comments / categories），通过 yu_api.js 封装为统一响应格式的接口
- 图表：ECharts（本地引入）仪表盘统计图表
- 版本管理：Git + Gitee / GitHub

## 三、本地运行步骤
0. 启动真实后端（可选，启用路径 A）：在项目根目录执行 `python backend/server.py`，后端运行于 http://localhost:8325；首次运行可执行 `python backend/init_db.py` 重建 SQLite 数据库。
1. 使用 VS Code 打开项目目录，安装 Live Server 插件。
2. 右键 index.html，选择 "Open with Live Server"，自动在浏览器打开。
3. 或使用 Python 启动静态服务器：在项目根目录执行 `python -m http.server 8080`，然后访问 http://localhost:8080。
4. 测试账号：yu_tongbin / 123456（密码 MD5 存储）。
5. 后台入口：登录后点击导航栏"后台管理"，或直接访问 admin.html。

## 四、目录结构
```
├── index.html          首页
├── list.html           房源列表页
├── detail.html         房源详情页
├── login.html          登录页
├── register.html       注册页
├── profile.html        个人中心
├── search.html         搜索结果页
├── about.html          关于我们
├── ai.html             AI 智能找房助手
├── admin.html          后台管理（仪表盘 + 三实体管理）
├── css/yu_anju.css     全站样式
├── js/                 脚本文件
├── images/             本地图片素材
├── data/               JSON 数据文件
├── 24003150115-yutongbin-prompt.md    提示词记录
├── 24003150115-yutongbin-interface.md 接口文档
└── 24003150115-yutongbin-database.md  数据库文档
```

## 五、功能说明
- 前台 10 个页面，含首页、列表、详情、登录、注册、个人中心、搜索、关于、AI 助手、后台管理。
- 6 个 JavaScript 效果：轮播图、tab 选项卡、搜索过滤、滚动监听、本地存储、表单校验。
- 3 处动画：Canvas 装饰光点动画（首页底部漂浮效果）、卡片悬停 transition、指示点呼吸 animation。
- 5 个以上数据接口：列表、详情、搜索、登录、注册、统计、后台 CRUD，统一响应格式。
- 后台管理 3 个实体（房源 / 用户 / 经纪人），具备增删改查、搜索、分页、鉴权拦截。
- 仪表盘图表由接口真实数据驱动。
- AI 智能找房助手：调用大模型能力进行房源推荐（预留接口，支持本地规则降级）。
