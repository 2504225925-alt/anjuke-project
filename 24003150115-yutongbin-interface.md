# 接口文档（安居客仿制项目）

姓名：于桐彬　学号：24003150115

## 一、总体说明

本项目采用**路径 A：真实后端 + 真实数据库**。后端为 `backend/server.py`（Python 标准库 http.server），数据库为 `backend/anjuke.db`（SQLite），服务端口 **8325**（学号后三位）。前端 `js/yu_api.js` 启动时自动探测后端，在线时通过 fetch 调用真实 REST 接口，后端不可用时自动降级为本地 JSON，保证 GitHub Pages 静态站点仍可访问。

- 启动后端：`python backend/server.py`（访问 http://localhost:8325）
- 响应格式统一：
```
成功：{ "code": 0, "message": "success", "data": { ... } }
失败：{ "code": 401, "message": "未登录", "data": null }
```
- 鉴权：后台接口需在请求头携带 `Authorization: Bearer <token>`，未登录返回 401。
- 降级：`data/*.json` 为本地兜底数据，与数据库内容一致。

---

## 二、前台接口

### 1. 房源列表接口
- **方法 / 路径：** GET `/api/houses`
- **数据源：** SQLite `houses` 表（type=rent 时读 `rents` 表）
- **请求参数：**

| 参数 | 类型 | 说明 | 示例 |
|---|---|---|---|
| page | number | 页码，默认 1 | page=1 |
| size | number | 每页条数，默认 8 | size=8 |
| district | string | 区域筛选 | district=中山区 |
| layout | string | 户型筛选 | layout=2室1厅 |
| kw | string | 关键词 | kw=学区房 |
| minPrice / maxPrice | number | 价格区间 | minPrice=100 |
| sort | string | newest / priceAsc / priceDesc / areaDesc | sort=priceAsc |
| type | string | rent 表示租房 | type=rent |

- **响应示例：**
```json
{ "code": 0, "message": "success", "data": {
  "list": [ { "id": 12, "title": "新中式三居 品牌开发商 品质社区", "community": "融创壹号院", "district": "西岗区", "layout": "3室2厅", "area": 142, "price": 328, "tags": "品牌开发商 品质社区", "image": "images/real_house12.jpg", "views": 268, "status": 1 } ],
  "total": 12, "page": 1, "size": 2
} }
```

### 2. 房源详情接口
- **方法 / 路径：** GET `/api/houses/:id`
- **数据源：** SQLite `houses` 表按 id 查询
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": { "id": 1, "title": "精装两居 南北通透 近地铁", "community": "金地格调", "district": "中山区", "layout": "2室1厅", "area": 89, "price": 128, "description": "金地格调位于中山区核心地段……", "views": 157 } }
```
- 失败：`{ "code": 404, "message": "房源不存在", "data": null }`

### 3. 搜索接口
- **方法 / 路径：** GET `/api/search?kw=学区房`
- **数据源：** SQLite `houses` 表 LIKE 查询 title / community
- **响应示例：** `{ "code": 0, "message": "success", "data": { "list": [ ... ], "total": 1 } }`

### 4. 租房列表接口
- **方法 / 路径：** GET `/api/rents`
- **数据源：** SQLite `rents` 表（price 单位元/月）
- **请求参数：** 无（返回全部在租房源）
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": [
  { "id": 1, "title": "精装一居 拎包入住", "community": "中山九号", "district": "中山区", "layout": "1室1厅", "area": 52, "price": 2600, "type": "rent", "status": 1 }
] }
```

### 5. 经纪人接口
- **方法 / 路径：** GET `/api/agents`
- **响应示例：** `{ "code": 0, "message": "success", "data": [ { "id": 1, "name": "李文博", "shop": "安居客中山旗舰店", "rating": 4.9, "dealCount": 126 } ] }`

### 6. 评论接口
- **方法 / 路径：** GET `/api/comments?houseId=1`
- **请求参数：** houseId（number，房源 id，可选；不传返回全部评论）
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": [
  { "id": 1, "houseId": 1, "userId": 2, "content": "房子采光很好，值得一看", "createTime": "2026-11-05" }
] }
```

### 7. 统计接口（仪表盘）
- **方法 / 路径：** GET `/api/stats`
- **数据源：** SQLite 实时聚合查询（非写死）
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": {
  "houseCount": 12, "rentCount": 10, "userCount": 2, "agentCount": 3,
  "byDistrict": [ { "name": "中山区", "value": 3 }, { "name": "西岗区", "value": 2 } ],
  "byPrice": [ { "name": "100万以下", "value": 2 } ],
  "trend": [ { "date": "11-21", "value": 3 } ]
} }
```

---

## 三、登录注册接口

### 8. 登录接口
- **方法 / 路径：** POST `/api/auth/login`
- **请求体：** `{ "username": "yu_tongbin", "password": "123456" }`
- **说明：** 后端用 MD5 比对 `users` 表 password 字段
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": { "token": "tk_yu_tongbin", "user": { "id": 1, "username": "yu_tongbin", "nickname": "桐彬" } } }
```

### 9. 注册接口
- **方法 / 路径：** POST `/api/auth/register`
- **请求体：** `{ "username", "password", "nickname", "email", "phone" }`
- **响应示例：** `{ "code": 0, "message": "success", "data": { "id": 3 } }`

---

## 四、后台管理接口（需 token）

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/api/admin/houses` | 房源列表（需 token） |
| GET | `/api/admin/users` | 用户列表（需 token） |
| GET | `/api/admin/agents` | 经纪人列表（需 token） |
| POST | `/api/admin/houses` | 新增房源 |
| PUT | `/api/admin/houses` | 编辑房源 |
| DELETE | `/api/admin/houses?id=1` | 删除房源 |

后台接口通用请求头：`Authorization: Bearer <token>`
后台列表响应示例：
```json
{ "code": 0, "message": "success", "data": [ { "id": 1, "title": "精装两居 南北通透 近地铁", "district": "中山区", "price": 128 } ] }
```
新增/编辑响应示例：`{ "code": 0, "message": "success", "data": { "id": 13 } }`
删除响应示例：`{ "code": 0, "message": "success", "data": { "id": 1 } }`
- 未登录返回：`{ "code": 401, "message": "未登录", "data": null }`

### 10. AI 找房接口（真实大模型调用）
- **方法 / 路径：** POST `/api/ai/chat`
- **请求体：** `{ "message": "我想在旅顺口买个三居，预算200万左右" }`
- **实现：** 后端读取 `.env` 中的 SILICONFLOW_API_KEY，以 POST 方式调用硅基流动 `https://api.siliconflow.cn/v1/chat/completions`（模型 `Qwen/Qwen3-8B`），system 提示词约束模型只返回 district / layout / maxPrice / kw 四个字段的 JSON；密钥不暴露在前端仓库。模型调用失败时自动降级本地规则引擎，保证功能可运行。
- **响应示例：**
```json
{ "code": 0, "message": "success", "data": {
  "intent": { "district": "旅顺口区", "layout": "3室2厅", "maxPrice": 200, "kw": "" },
  "reply": "已解析您的找房需求", "source": "llm", "model": "Qwen/Qwen3-8B"
} }
```
- `source` 字段：`llm` 表示真实大模型返回，`local-rule` / `local_error` 表示本地规则兜底。

---

## 五、接口测试

启动后端后用 curl 测试：
```bash
curl http://localhost:8325/api/houses?page=1&size=2
curl http://localhost:8325/api/houses/1
curl http://localhost:8325/api/stats
curl -X POST http://localhost:8325/api/auth/login -H "Content-Type: application/json" -d '{"username":"yu_tongbin","password":"123456"}'
curl http://localhost:8325/api/admin/houses    # 未登录返回 401
```
