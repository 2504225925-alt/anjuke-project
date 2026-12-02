# 数据库（JSON 结构）文档

姓名：于桐彬　学号：24003150115　项目：安居客网站仿制

## 一、说明

本项目选择路径 C：本地 JSON 文件作为数据源，前端通过 fetch 读取并通过 `yu_api.js` 封装为统一接口。所有数据文件位于 `data/` 目录，UTF-8 编码，可据此重建数据并运行项目。后台增删改操作通过浏览器 localStorage（`yu_db_实体名`）持久化，刷新后仍然生效。

---

## 二、实体关系

```
categories（区域）  1 ──→ n  houses（房源）
agents（经纪人）    1 ──→ n  houses（房源）
houses（房源）      1 ──→ n  comments（评论）
users（用户）       1 ──→ n  comments（评论）
users（用户）       1 ──→ n  houses（通过后台管理，逻辑关联）
```

---

## 三、数据表（JSON 文件）结构

### 1. houses.json（房源表）
主键：id（number，自增）

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | number | 主键 | 1 |
| title | string | 房源标题 | 精装两居 南北通透 近地铁 |
| community | string | 小区名称 | 金地格调 |
| district | string | 所在区域（关联 categories.name） | 沈河区 |
| layout | string | 户型 | 2室1厅 |
| area | number | 建筑面积(㎡) | 89 |
| price | number | 总价(万元) | 128 |
| tags | string | 标签，空格分隔 | 近地铁 满五唯一 精装修 |
| image | string | 本地图片路径 | images/house1.svg |
| agentId | number | 经纪人 id（外键） | 2 |
| publishDate | string | 发布日期 | 2026-11-02 |
| description | string | 房源详情描述 | 金地格调位于…… |
| views | number | 浏览次数 | 157 |
| status | number | 1 上架 / 0 下架 | 1 |

**测试数据（前 3 条）：**
```json
[
  { "id":1, "title":"精装两居 南北通透 近地铁", "community":"金地格调", "district":"沈河区", "layout":"2室1厅", "area":89, "price":128, "tags":"近地铁 满五唯一 精装修", "image":"images/house1.svg", "agentId":2, "publishDate":"2026-11-02", "description":"金地格调位于沈河区核心地段……", "views":157, "status":1 },
  { "id":2, "title":"品质三居 园区中心 采光好", "community":"万科翡翠公园", "district":"浑南区", "layout":"3室2厅", "area":125, "price":215, "tags":"园区中心 南北通透 学区房", "image":"images/house2.svg", "agentId":3, "publishDate":"2026-11-03", "description":"万科翡翠公园位于浑南区核心地段……", "views":194, "status":1 },
  { "id":3, "title":"小户型公寓 交通便利 可拎包入住", "community":"中海寰宇天下", "district":"皇姑区", "layout":"1室1厅", "area":52, "price":68, "tags":"可拎包入住 交通便利", "image":"images/house3.svg", "agentId":1, "publishDate":"2026-11-04", "description":"中海寰宇天下位于皇姑区核心地段……", "views":231, "status":1 }
]
```
共 12 条测试数据。

### 2. agents.json（经纪人表）
主键：id

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | number | 主键 | 1 |
| name | string | 姓名 | 李文博 |
| shop | string | 所属门店 | 安居客沈河旗舰店 |
| phone | string | 联系电话 | 138-0000-1001 |
| rating | number | 评分 | 4.9 |
| dealCount | number | 成交套数 | 126 |
| avatar | string | 本地头像路径 | images/agent1.svg |

**测试数据：** 共 3 条（李文博、王雪梅、张建国）。

### 3. users.json（用户表）
主键：id

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | number | 主键 | 1 |
| username | string | 登录用户名（唯一） | yu_tongbin |
| password | string | MD5 加密后的密码 | e10adc3949ba59abbe56e057f20f883e |
| nickname | string | 昵称 | 桐彬 |
| email | string | 邮箱 | yu@example.com |
| phone | string | 手机号 | 13800001001 |
| createTime | string | 注册日期 | 2026-11-01 |

**测试数据：** 2 条。测试账号 `yu_tongbin`，明文密码 `123456`，MD5 值为 `e10adc3949ba59abbe56e057f20f883e`。

### 4. comments.json（评论表）
主键：id

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | number | 主键 | 1 |
| houseId | number | 房源 id（外键） | 1 |
| userId | number | 用户 id（外键） | 2 |
| userName | string | 评论人昵称 | 测试用户 |
| content | string | 评论内容 | 房子采光确实不错…… |
| createTime | string | 评论日期 | 2026-11-20 |

**测试数据：** 3 条。

### 5. categories.json（区域表）
主键：id

| 字段 | 类型 | 说明 | 示例 |
|---|---|---|---|
| id | number | 主键 | 1 |
| name | string | 区域名称 | 沈河区 |
| count | number | 房源数量（统计字段） | 3 |

**测试数据：** 5 条（沈河区、和平区、皇姑区、铁西区、浑南区）。

---

## 四、重建步骤
1. 将 `data/` 目录整体复制到项目根目录。
2. 保证 `data/houses.json` 等 5 个文件存在且为合法 JSON。
3. 启动本地服务器（`python -m http.server 8080`）或用 VS Code Live Server 打开 index.html。
4. 清除浏览器 localStorage 中 `yu_db_*` 键可恢复初始测试数据。
5. 后台仪表盘数据由 `yuApi.getStat()` 实时统计上述 JSON 数据生成，非写死数据。
