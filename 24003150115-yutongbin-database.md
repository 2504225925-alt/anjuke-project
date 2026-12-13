# 数据库文档（SQLite 真实数据库）

姓名：于桐彬　学号：24003150115　项目：安居客网站仿制

## 一、说明

本项目采用**路径 A：真实后端 + 真实数据库**。数据库使用 SQLite，位于 `backend/anjuke.db`，由 `backend/init_db.py` 从 `data/*.json` 迁移生成（6 张表、35 条测试数据）。前端 `yu_api.js` 优先通过 fetch 调用后端 REST 接口读取数据库，后端不可用时自动降级为本地 JSON，保证 GitHub Pages 静态站点仍可访问。

- 数据库文件：`backend/anjuke.db`（SQLite 3）
- 建表 SQL：`backend/schema.sql`
- 初始化脚本：`backend/init_db.py`（可据此重建数据库）
- 后端服务：`backend/server.py`（Python 标准库，端口 8325）

## 二、实体关系

```
categories（区域）  1 ──→ n  houses（房源）
agents（经纪人）    1 ──→ n  houses（房源）
houses（房源）      1 ──→ n  comments（评论）
users（用户）       1 ──→ n  comments（评论）
```

## 三、建表 SQL（摘自 backend/schema.sql）

```sql
CREATE TABLE houses (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, community TEXT, district TEXT,
  layout TEXT, area REAL, price REAL, tags TEXT, image TEXT, agentId INTEGER,
  publishDate TEXT, description TEXT, views INTEGER DEFAULT 0, status INTEGER DEFAULT 1
);
CREATE TABLE rents (
  id INTEGER PRIMARY KEY, title TEXT NOT NULL, community TEXT, district TEXT,
  layout TEXT, area REAL, price REAL, tags TEXT, image TEXT, agentId INTEGER,
  publishDate TEXT, description TEXT, views INTEGER DEFAULT 0, status INTEGER DEFAULT 1,
  type TEXT DEFAULT 'rent'
);
CREATE TABLE agents (
  id INTEGER PRIMARY KEY, name TEXT, shop TEXT, phone TEXT,
  rating REAL, dealCount INTEGER, avatar TEXT
);
CREATE TABLE users (
  id INTEGER PRIMARY KEY, username TEXT UNIQUE, password TEXT, nickname TEXT,
  email TEXT, phone TEXT, createTime TEXT
);
CREATE TABLE comments (
  id INTEGER PRIMARY KEY, houseId INTEGER, userId INTEGER, content TEXT, createTime TEXT
);
CREATE TABLE categories (id INTEGER PRIMARY KEY, name TEXT, count INTEGER);
```

## 四、数据表字段与测试数据

### 1. houses（房源表）— 12 条测试数据

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | INTEGER | 主键 | 1 |
| title | TEXT | 房源标题 | 精装两居 南北通透 近地铁 |
| community | TEXT | 小区名称 | 金地格调 |
| district | TEXT | 所在区域 | 中山区 |
| layout | TEXT | 户型 | 2室1厅 |
| area | REAL | 建筑面积(㎡) | 89 |
| price | REAL | 总价(万元) | 128 |
| tags | TEXT | 标签（空格分隔） | 近地铁 满五唯一 精装修 |
| image | TEXT | 本地图片路径 | images/real_house1.jpg |
| agentId | INTEGER | 经纪人 id（外键） | 2 |
| publishDate | TEXT | 发布日期 | 2026-11-02 |
| description | TEXT | 房源详情 | 金地格调位于中山区…… |
| views | INTEGER | 浏览次数 | 157 |
| status | INTEGER | 1 上架 / 0 下架 | 1 |

测试数据示例：
```json
{ "id":1, "title":"精装两居 南北通透 近地铁", "community":"金地格调", "district":"中山区",
  "layout":"2室1厅", "area":89, "price":128, "tags":"近地铁 满五唯一 精装修",
  "image":"images/real_house1.jpg", "agentId":2, "publishDate":"2026-11-02", "views":157, "status":1 }
```

### 2. rents（租房表）— 10 条
字段同 houses，price 单位为元/月，type 固定为 'rent'。
```json
{ "id":1, "title":"精装两居 南北通透 近地铁", "community":"金地格调", "district":"中山区",
  "layout":"2室1厅", "area":89, "price":3800, "type":"rent", "status":1,
  "image":"images/real_house1.jpg", "agentId":2, "publishDate":"2026-11-02" }
```

### 3. agents（经纪人表）— 3 条
字段：id, name, shop, phone, rating, dealCount, avatar
```json
{ "id":1, "name":"李文博", "shop":"安居客中山旗舰店", "phone":"138-0000-1001",
  "rating":4.9, "dealCount":126, "avatar":"images/agent1.jpg" }
```

### 4. users（用户表）— 2 条
字段：id, username(UNIQUE), password(MD5), nickname, email, phone, createTime
```json
{ "id":1, "username":"yu_tongbin", "password":"e10adc3949ba59abbe56e057f20f883e",
  "nickname":"桐彬", "email":"yu@example.com", "phone":"13800001001", "createTime":"2026-11-01" }
```

### 5. comments（评论表）— 3 条
字段：id, houseId, userId, content, createTime
```json
{ "id":1, "houseId":1, "userId":2, "content":"房子采光确实不错，经纪人也很专业。", "createTime":"2026-11-20" }
```

### 6. categories（区域表）— 5 条
字段：id, name, count
```json
{ "id":1, "name":"中山区", "count":3 }
{ "id":2, "name":"西岗区", "count":2 }
{ "id":3, "name":"沙河口区", "count":2 }
{ "id":4, "name":"甘井子区", "count":2 }
{ "id":5, "name":"旅顺口区", "count":2 }
```

## 五、重建数据库

```bash
cd 项目根目录
python backend/init_db.py     # 从 data/*.json 重建 backend/anjuke.db 并导出 schema.sql
python backend/server.py      # 启动后端 REST 服务（http://localhost:8325）
```

## 六、数据来源说明

所有图片为下载到本地 `images/` 目录的真实房产照片，图标为本地 SVG（`images/icons.svg`），字体使用系统内置字体，无任何 CDN 外链。
