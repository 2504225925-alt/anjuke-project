# 接口文档（安居客仿制项目）

姓名：于桐彬　学号：24003150115

## 一、总体说明

本项目采用路径 C（本地 JSON + fetch 模拟接口）。前端通过 `js/yu_api.js` 统一封装请求，逻辑接口路径映射到本地 JSON 文件，响应格式统一为：

```
成功：{ "code": 0, "message": "ok", "data": { ... } }
失败：{ "code": 401, "message": "未登录", "data": null }
```

后台增删改通过 localStorage 持久化，接口在鉴权失败时返回 code=401。本地数据文件位于 `data/` 目录：`houses.json`、`agents.json`、`users.json`、`comments.json`、`categories.json`。

---

## 二、前台接口

### 1. 房源列表接口
- **方法 / 路径：** GET `/api/houses/list`
- **本地映射：** `data/houses.json`
- **请求参数：**

| 参数 | 类型 | 说明 | 示例 |
|---|---|---|---|
| page | number | 页码，默认 1 | page=1 |
| size | number | 每页条数，默认 8 | size=8 |
| district | string | 区域筛选 | district=沈河区 |
| layout | string | 户型筛选 | layout=2室1厅 |
| kw | string | 关键词 | kw=学区房 |
| minPrice / maxPrice | number | 价格区间（万元） | minPrice=100 |
| sort | string | newest / priceAsc / priceDesc / areaDesc | sort=priceAsc |

- **响应示例：**
```json
{ "code": 0, "message": "ok", "data": {
  "total": 12, "page": 1, "size": 8,
  "list": [ { "id": 1, "title": "精装两居 南北通透 近地铁", "community": "金地格调", "district": "沈河区", "layout": "2室1厅", "area": 89, "price": 128, "tags": "近地铁 满五唯一 精装修", "image": "images/house1.svg", "agentId": 2, "publishDate": "2026-11-02", "views": 157 } ]
} }
```

### 2. 房源详情接口
- **方法 / 路径：** GET `/api/houses/detail?id=1`（URL 传参取 id）
- **本地映射：** `data/houses.json` 按 id 过滤
- **请求参数：** id（number，房源编号）
- **响应示例：**
```json
{ "code": 0, "message": "ok", "data": {
  "id": 1, "title": "精装两居 南北通透 近地铁", "community": "金地格调", "district": "沈河区",
  "layout": "2室1厅", "area": 89, "price": 128, "tags": "近地铁 满五唯一 精装修",
  "image": "images/house1.svg", "agentId": 2, "publishDate": "2026-11-02", "views": 157,
  "description": "金地格调位于沈河区核心地段，2室1厅格局方正……"
} }
```
- **失败响应：** `{ "code": 404, "message": "房源不存在", "data": null }`

### 3. 搜索接口
- **方法 / 路径：** GET `/api/houses/search?kw=学区房&page=1`
- **说明：** 对标题、小区、区域、标签做关键词模糊匹配，支持分页。响应结构同列表接口。

### 4. 经纪人列表接口
- **方法 / 路径：** GET `/api/agents/list`
- **本地映射：** `data/agents.json`
- **响应示例：** `{ "code": 0, "message": "ok", "data": [ { "id": 1, "name": "李文博", "shop": "安居客沈河旗舰店", "phone": "138-0000-1001", "rating": 4.9, "dealCount": 126, "avatar": "images/agent1.svg" } ] }`

### 5. 评论列表接口
- **方法 / 路径：** GET `/api/comments/list?houseId=1`
- **本地映射：** `data/comments.json` 按 houseId 过滤
- **响应示例：** `{ "code": 0, "message": "ok", "data": [ { "id": 1, "houseId": 1, "userName": "测试用户", "content": "房子采光确实不错……", "createTime": "2026-11-20" } ] }`

### 6. 发表评论接口
- **方法 / 路径：** POST `/api/comments/add`
- **请求体：** `{ houseId, userId, userName, content, createTime }`
- **响应：** `{ "code": 0, "message": "ok", "data": { id: 1764..., ... } }`

---

## 三、用户接口

### 7. 登录接口
- **方法 / 路径：** POST `/api/user/login`
- **本地映射：** `data/users.json`
- **请求参数：** username（string）、password（string，明文传入后前端 MD5 加密比对）
- **成功响应：**
```json
{ "code": 0, "message": "ok", "data": {
  "token": "yu_token_1_1764...", "user": { "id": 1, "username": "yu_tongbin", "nickname": "桐彬", "email": "yu@example.com", "phone": "13800001001" }
} }
```
- **失败响应：** `{ "code": 401, "message": "密码错误", "data": null }`

### 8. 注册接口
- **方法 / 路径：** POST `/api/user/register`
- **请求参数：** username、password、nickname、email、phone
- **成功响应：** `{ "code": 0, "message": "ok", "data": { "id": 3, "username": "new_user" } }`
- **失败响应：** `{ "code": 409, "message": "用户名已存在", "data": null }`

---

## 四、后台管理接口（均需携带 token，未登录返回 401）

### 9. 统计接口
- **方法 / 路径：** GET `/api/admin/stat/overview`
- **响应示例：**
```json
{ "code": 0, "message": "ok", "data": {
  "houseCount": 12, "userCount": 2, "agentCount": 3, "commentCount": 3,
  "byDistrict": [ { "name": "沈河区", "value": 3 }, ... ],
  "byPrice": [ { "name": "100万以下", "value": 5 }, ... ],
  "trend": [ { "name": "11-26", "value": 1 }, ... ]
} }
```

### 10. 后台实体列表
- **方法 / 路径：** GET `/api/admin/{entity}/list?page=1&size=8&kw=xxx`
- **entity 取值：** houses / users / agents
- **响应：** `{ "code": 0, "message": "ok", "data": { "total": 12, "list": [...], "page": 1, "size": 8 } }`

### 11. 后台新增
- **方法 / 路径：** POST `/api/admin/{entity}/add`
- **请求参数：** 实体字段对象（见数据库文档）
- **响应：** `{ "code": 0, "message": "ok", "data": { "id": 13, ... } }`

### 12. 后台修改
- **方法 / 路径：** PUT `/api/admin/{entity}/{id}`
- **请求参数：** 需修改的字段对象
- **响应：** `{ "code": 0, "message": "ok", "data": { ... } }`

### 13. 后台删除
- **方法 / 路径：** DELETE `/api/admin/{entity}/{id}`
- **响应：** `{ "code": 0, "message": "ok", "data": { "id": 3 } }`

---

## 五、接口测试说明
项目根目录提供 `api-test.html` 接口自测页面，点击按钮即可发起列表、详情、搜索、登录、统计接口请求，并以格式化 JSON 展示请求路径与响应结果，截图见报告 2.2.4 节。
