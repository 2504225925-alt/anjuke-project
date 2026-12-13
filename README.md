# 安居客网站仿制项目（高级网页设计 I 三级项目）

姓名：于桐彬　学号：24003150115

## 一、项目概况

本项目为《高级网页设计 I》三级项目作品，模仿安居客房产信息网站，实现一个 PC 端房源信息网站。项目包含前台页面、后台管理、数据接口、登录注册、AI 智能找房助手等功能，所有静态资源本地化，使用原生 HTML5 / CSS3 / JavaScript 开发，后端采用 Python + SQLite 真实数据库。

- 选题：安居客房产网站模仿与制作
- 端：PC 端
- 后端路径：路径 A（Python 标准库后端 + SQLite 真实数据库，附本地 JSON 降级保证静态站点可访问）
- 发布地址：
  - Gitee：https://gitee.com/ainila_ytb/anjuke-project
  - GitHub：https://github.com/2504225925-alt/anjuke-project
  - 在线访问：https://2504225925-alt.github.io/anjuke-project/
  - 以上均为公开仓库，可 git clone

## 二、技术架构

- 表现层：HTML5 + CSS3（Flex / Grid 布局、transition / animation 动画、Canvas 装饰光点动画）
- 逻辑层：原生 JavaScript（ES6+），fetch 异步请求，localStorage 状态保持
- 后端层：Python 标准库 http.server，端口 8325，13 个 RESTful 接口，统一 `{ code, message, data }` 响应格式，token 鉴权
- 数据层：SQLite 数据库（backend/anjuke.db，6 张表 35 条测试数据），由 backend/init_db.py 从 data/*.json 迁移生成；前端优先调用真实后端接口，失败自动降级本地 JSON
- AI 能力：后端代理调用硅基流动 Qwen/Qwen3-8B 大模型（密钥存于 .env，不进仓库），失败降级本地规则引擎
- 图表：ECharts（本地引入）仪表盘统计图表，数据来自统计接口
- 版本管理：Git + Gitee / GitHub，30 次规范提交

## 三、本地运行步骤

1. 启动真实后端（启用路径 A）：在项目根目录执行 `python backend/server.py`，后端运行于 http://localhost:8325；首次运行可执行 `python backend/init_db.py` 重建 SQLite 数据库。（不启动后端也可浏览页面，前端会自动降级为本地 JSON 数据。）
2. 使用 VS Code 打开项目目录，安装 Live Server 插件。
3. 右键 index.html，选择 "Open with Live Server"，自动在浏览器打开。
4. 或使用 Python 启动静态服务器：在项目根目录执行 `python -m http.server 8080`，然后访问 http://localhost:8080。
5. 测试账号：yu_tongbin / 123456（密码 MD5 存储，登录页含 Canvas 图形验证码）。
6. 后台入口：登录后点击导航栏"后台管理"，或直接访问 admin.html。
7. AI 找房：访问 ai.html，输入"大连中山两居100万左右"等自然语言需求，系统解析后推荐房源。

## 四、目录结构

```
├── index.html              首页（官网风格：热门导购/特色楼盘/热点追踪等）
├── list.html               房源列表页
├── rent.html               租房列表页
├── detail.html             房源详情页
├── login.html / register.html  登录 / 注册页
├── profile.html            个人中心
├── search.html             搜索结果页
├── about.html              关于我们
├── ai.html                 AI 智能找房助手
├── new_house.html          新房栏目
├── shop_office.html        商铺写字楼栏目
├── decoration.html         装修栏目
├── news.html               楼讯栏目
├── research.html           房产研究院栏目
├── price.html              房价栏目
├── qa.html                 问答栏目
├── admin.html              后台管理（仪表盘 + 三实体管理）
├── api-test.html           接口自测页
├── backend/                Python 后端（server.py / init_db.py / schema.sql / anjuke.db）
├── css/yu_anju.css         全站样式
├── js/                     脚本文件（yu_common / yu_api / yu_index 等）
├── images/                 本地图片素材（40 张真实房源照片 + 官网楼盘图 + SVG 图标）
├── data/                   JSON 数据文件（6 个实体）
├── screenshots/            运行与佐证截图
├── agents.md / README.md   项目规则与说明
├── 24003150115-yutongbin-prompt.md    提示词记录
├── 24003150115-yutongbin-interface.md 接口文档
└── 24003150115-yutongbin-database.md  数据库文档
```

## 五、功能说明

- 前台 18 个页面（10 个导航栏目均为独立页面）+ 1 个后台管理页，每页含页头、主体、页脚。
- 7 个 JavaScript 效果：轮播图、tab 选项卡、城市选择面板、搜索过滤、滚动监听、本地存储、表单校验。
- 3 处动画：Canvas 装饰光点动画、卡片悬停 transition、指示点呼吸 animation。
- 13 个 RESTful 接口：列表、详情、搜索、登录、注册、统计、Agent 列表、评论、后台 CRUD（三实体），统一响应格式。
- 后台管理 3 个实体（房源 / 用户 / 经纪人），具备增删改查、搜索、分页、token 鉴权拦截。
- ECharts 仪表盘图表由统计接口真实数据驱动。
- AI 智能找房助手：后端代理调用硅基流动 Qwen/Qwen3-8B 大模型解析用户意图（区域/户型/预算），结合房源接口推荐，密钥不暴露前端，附本地规则降级。
- 所有图片、图标本地存放，无 CDN 外链；类名、变量、函数统一以 `yu` 开头，文件头注释含姓名、学号、时间。
