# 测试记录与问题修复记录

姓名：于桐彬　学号：24003150115　项目：安居客网站仿制

---

## 一、功能自查记录（对照第八章评分标准）

| 检查项 | 检查方法 | 结果 |
|---|---|---|
| 详情页 URL 传参 | 从列表点击房源，地址栏显示 detail.html?id=3，详情页按 id 加载 | 通过 |
| 未登录拦截 | 清除 localStorage 后访问 admin.html，自动跳转登录页；后台接口返回 code=401 | 通过 |
| 图表数据来源 | Network 面板查看 /api/admin/stat/overview 响应，图表由响应数据渲染，非写死 | 通过 |
| 无 CDN 引用 | 全局搜索 http/https 外链，仅 README 与注释中出现发布地址，页面无外链资源 | 通过 |
| 无多余文件 | 项目根目录无 node_modules、env、备份文件；.gitignore 已排除 | 通过 |
| viewport 设置 | 10 个页面 head 中均有 `<meta name="viewport">` | 通过 |
| 文件头注释 | 所有 HTML/CSS/JS 头部含姓名、学号、时间 | 通过 |

## 二、兼容性测试记录

测试环境：Windows 11，Chrome 158 / Edge 158，Python http.server 本地服务。

| 浏览器 | 视口宽度 | 测试页面 | 显示效果 | 问题描述 |
|---|---|---|---|---|
| Chrome | 1366×768 | 首页、列表页 | 4 列卡片正常，轮播与粒子动画流畅 | 无 |
| Chrome | 1920×1080 | 首页 | 容器居中，留白合理，无拉伸变形 | 无 |
| Edge | 1366×768 | 首页、列表页 | 与 Chrome 一致，fetch 与 localStorage 正常 | 无 |
| Chrome | 768×1024 | 列表页 | CSS 媒体查询生效，卡片切换为 2 列，筛选器换行正常 | 无 |

对应截图见 `screenshots/compat_*.png`（4 张），已插入报告 2.2.8 节。

## 三、问题与修复记录

1. **问题：ECharts 无法从 jsDelivr 下载（连接被重置）**
   - 影响：图表库无法本地化，违反"禁止 CDN"要求
   - 修复：改用 unpkg 镜像源成功下载 echarts.min.js（约 1MB）到本地 js/ 目录，页面改为本地引用

2. **问题：后台管理页刷新后登录态丢失**
   - 影响：无法直接访问后台深链接
   - 修复：将 token 与用户信息存入 localStorage，yu_common.js 的 yuGetUser() 统一读取；后台加载时先校验 yuGetToken()，未登录跳转登录页

3. **问题：截图时 headless 浏览器无法携带登录态**
   - 影响：后台仪表盘、个人中心无法截图
   - 修复：创建临时自动登录页设置 localStorage 后跳转，复用同一 user-data-dir 完成截图，截图后删除临时页

4. **问题：后台管理页无法通过 URL 直接切换到各实体标签**
   - 影响：报告不便截取房源管理页面
   - 修复：yu_admin.js 增加 `?page=houses` 深链接支持，初始化时按参数切换标签，便于定位与截图

5. **问题：报告图注与图片跨页分离**
   - 影响：排版不美观
   - 修复：对所有含图片的段落设置 keep_together=true，图文保持同页

6. **问题：发布地址带中文括号后缀导致链接打不开（404）**
   - 影响：他人复制整段地址后无法访问仓库
   - 修复：报告与 README 中改用纯 URL，中文说明另起一行；重新导出 PDF 并推送修复提交

## 四、LLM 调用说明补充

- LLM 功能页面：ai.html（AI 智能找房助手）
- 调用方式：yuLLMConfig 预留在线大模型接口（endpoint/model/apiKey），yuAskLLM() 通过 fetch POST 调用，密钥不写入前端仓库；默认使用 yuLocalMatch() 本地规则引擎降级
- 请求与运行截图：报告 2.1.6 图7 展示功能运行与推荐结果；接口自测页面 api-test.html 可查看统一响应格式（图11）
