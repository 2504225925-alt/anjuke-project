# -*- coding: utf-8 -*-
"""
姓名：于桐彬  学号：24003150115  时间：2026年12月
后端服务：Python 标准库 http.server + SQLite，RESTful 接口，端口 8325
启动：python backend/server.py
接口：GET /api/houses  /api/houses/:id  /api/rents  /api/search  /api/stats
      POST /api/auth/login  /api/auth/register
      后台 CRUD（需 Authorization: Bearer token）
响应格式统一：{code, message, data}
"""
import hashlib
import json
import os
import sqlite3
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

BASE = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE, "anjuke.db")
PORT = 8325

# 从项目根目录 .env 加载密钥（.env 已加入 .gitignore，不会进仓库）
ENV_PATH = os.path.join(os.path.dirname(BASE), ".env")
if os.path.exists(ENV_PATH):
    for line in open(ENV_PATH, encoding="utf-8"):
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def md5(s):
    return hashlib.md5(str(s).encode("utf-8")).hexdigest()


def rows_to_list(rows):
    return [dict(r) for r in rows]


def ok(data, message="success"):
    return {"code": 0, "message": message, "data": data}


def fail(code, message):
    return {"code": code, "message": message, "data": None}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, fmt, *args):
        pass

    def send_json(self, obj, status=200):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_json(ok(None), 200)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        if not n:
            return {}
        try:
            return json.loads(self.rfile.read(n).decode("utf-8"))
        except Exception:
            return {}

    def auth(self):
        return bool(self.headers.get("Authorization"))

    def do_GET(self):
        u = urlparse(self.path)
        path = u.path
        q = parse_qs(u.query)
        conn = db()
        cur = conn.cursor()

        if path == "/api/houses":
            table = "rents" if q.get("type", [""])[0] == "rent" else "houses"
            sql = "SELECT * FROM %s WHERE status=1" % table
            args = []
            for key, col in [("district", "district"), ("layout", "layout")]:
                if q.get(key, [""])[0]:
                    sql += " AND %s=?" % col
                    args.append(q[key][0])
            if q.get("minPrice", [""])[0]:
                sql += " AND price>=?"
                args.append(float(q["minPrice"][0]))
            if q.get("maxPrice", [""])[0]:
                sql += " AND price<=?"
                args.append(float(q["maxPrice"][0]))
            if q.get("kw", [""])[0]:
                sql += " AND (title LIKE ? OR community LIKE ?)"
                kw = "%" + q["kw"][0] + "%"
                args += [kw, kw]
            sort = q.get("sort", ["newest"])[0]
            order = {"priceAsc": "price ASC", "priceDesc": "price DESC",
                     "areaDesc": "area DESC", "views": "views DESC"}.get(sort, "id DESC")
            sql += " ORDER BY " + order
            page = int(q.get("page", ["1"])[0])
            size = int(q.get("size", ["8"])[0])
            total = cur.execute("SELECT COUNT(*) FROM (%s)" % sql, args).fetchone()[0]
            rows = cur.execute(sql + " LIMIT ? OFFSET ?", args + [size, (page - 1) * size]).fetchall()
            return self.send_json(ok({"list": rows_to_list(rows), "total": total, "page": page, "size": size}))

        if path.startswith("/api/houses/"):
            hid = int(path.rsplit("/", 1)[1])
            row = cur.execute("SELECT * FROM houses WHERE id=?", (hid,)).fetchone()
            if not row:
                return self.send_json(fail(404, "房源不存在"), 404)
            return self.send_json(ok(dict(row)))

        if path == "/api/rents":
            rows = cur.execute("SELECT * FROM rents WHERE status=1 ORDER BY id DESC").fetchall()
            return self.send_json(ok(rows_to_list(rows)))

        if path == "/api/search":
            kw = q.get("kw", [""])[0]
            rows = cur.execute("SELECT * FROM houses WHERE title LIKE ? OR community LIKE ?",
                               ("%" + kw + "%", "%" + kw + "%")).fetchall()
            return self.send_json(ok({"list": rows_to_list(rows), "total": len(rows)}))

        if path == "/api/agents":
            rows = cur.execute("SELECT * FROM agents").fetchall()
            return self.send_json(ok(rows_to_list(rows)))

        if path == "/api/comments":
            hid = q.get("houseId", [""])[0]
            if hid:
                rows = cur.execute("SELECT * FROM comments WHERE houseId=?", (hid,)).fetchall()
            else:
                rows = cur.execute("SELECT * FROM comments").fetchall()
            return self.send_json(ok(rows_to_list(rows)))

        if path == "/api/stats":
            stats = {
                "houseCount": cur.execute("SELECT COUNT(*) FROM houses").fetchone()[0],
                "rentCount": cur.execute("SELECT COUNT(*) FROM rents").fetchone()[0],
                "userCount": cur.execute("SELECT COUNT(*) FROM users").fetchone()[0],
                "agentCount": cur.execute("SELECT COUNT(*) FROM agents").fetchone()[0],
                "commentCount": cur.execute("SELECT COUNT(*) FROM comments").fetchone()[0],
                "byDistrict": [dict(r) for r in cur.execute(
                    "SELECT district AS name, COUNT(*) AS value FROM houses GROUP BY district").fetchall()],
                "byPrice": [dict(r) for r in cur.execute(
                    "SELECT CASE WHEN price<100 THEN '100万以下' WHEN price<200 THEN '100-200万' "
                    "WHEN price<300 THEN '200-300万' ELSE '300万以上' END AS name, COUNT(*) AS value "
                    "FROM houses GROUP BY name").fetchall()],
                # 房源发布趋势：按 publishDate 从数据库真实统计（取最近 7 个有数据的日期）
                "trend": [{"name": r["d"][5:], "value": r["v"]} for r in cur.execute(
                    "SELECT publishDate AS d, COUNT(*) AS v FROM houses WHERE publishDate IS NOT NULL "
                    "GROUP BY publishDate ORDER BY publishDate DESC LIMIT 7").fetchall()][::-1],
            }
            return self.send_json(ok(stats))

        # 后台实体列表（需 token）
        if path.startswith("/api/admin/"):
            if not self.auth():
                return self.send_json(fail(401, "未登录"), 401)
            table = path.rsplit("/", 1)[1]
            if table not in ("houses", "users", "agents"):
                return self.send_json(fail(404, "实体不存在"), 404)
            rows = cur.execute("SELECT * FROM %s" % table).fetchall()
            return self.send_json(ok(rows_to_list(rows)))

        conn.close()
        return self.send_json(fail(404, "接口不存在"), 404)

    def do_POST(self):
        u = urlparse(self.path)
        path = u.path
        data = self.body()
        conn = db()
        cur = conn.cursor()

        if path == "/api/auth/login":
            row = cur.execute("SELECT * FROM users WHERE username=?", (data.get("username"),)).fetchone()
            if not row:
                return self.send_json(fail(401, "用户不存在"), 401)
            if row["password"] != md5(data.get("password", "")):
                return self.send_json(fail(401, "密码错误"), 401)
            return self.send_json(ok({"token": "tk_" + row["username"], "user": dict(row)}))

        if path == "/api/auth/register":
            if cur.execute("SELECT 1 FROM users WHERE username=?", (data.get("username"),)).fetchone():
                return self.send_json(fail(400, "用户名已存在"), 400)
            cur.execute("INSERT INTO users (username,password,nickname,email,phone,createTime) VALUES (?,?,?,?,?,?)",
                        (data.get("username"), md5(data.get("password", "")), data.get("nickname") or data.get("username"),
                         data.get("email", ""), data.get("phone", ""), "2026-12-10"))
            conn.commit()
            return self.send_json(ok({"id": cur.lastrowid}))

        if path == "/api/ai/chat":
            # AI 找房接口：真实大模型代理（密钥从 .env 读取，不进仓库）
            text = data.get("message", "")
            api_key = os.environ.get("SILICONFLOW_API_KEY", "")
            llm_model = os.environ.get("LLM_MODEL", "Qwen/Qwen3-8B")
            llm_endpoint = "https://api.siliconflow.cn/v1/chat/completions"
            source = "local"
            intent = {}

            if api_key:
                try:
                    import urllib.request as _ur
                    payload = json.dumps({
                        "model": llm_model,
                        "messages": [
                            {"role": "system", "content": "你是房产助手。从用户描述中提取 district、layout、maxPrice、kw 四个字段，只输出 JSON，不要其他文字。district 取值：沈河区/和平区/皇姑区/铁西区/浑南区/于洪区；layout 取值：1室1厅/2室1厅/3室2厅/4室2厅；maxPrice 为数字(万元)；kw 为关键词如地铁/学区，无则空字符串。"},
                            {"role": "user", "content": text}
                        ],
                        "temperature": 0.1,
                        "max_tokens": 200
                    }).encode("utf-8")
                    req = _ur.Request(llm_endpoint, data=payload, headers={
                        "Content-Type": "application/json",
                        "Authorization": "Bearer " + api_key
                    })
                    with _ur.urlopen(req, timeout=25) as resp:
                        result = json.loads(resp.read().decode("utf-8"))
                    content = result["choices"][0]["message"]["content"]
                    # 清洗模型可能返回的 ```json 包裹
                    content = content.strip().replace("```json", "").replace("```", "").strip()
                    intent = json.loads(content)
                    source = "llm"
                except Exception as e:
                    source = "local_error"

            if source != "llm":
                # 本地规则降级（保证无 Key 或调用失败时功能仍可运行）
                for d in ["沈河", "和平", "皇姑", "铁西", "浑南", "于洪"]:
                    if d in text:
                        intent["district"] = d + "区"
                if "一居" in text or "1室" in text:
                    intent["layout"] = "1室1厅"
                elif "三居" in text or "3室" in text:
                    intent["layout"] = "3室2厅"
                elif "两居" in text or "2室" in text:
                    intent["layout"] = "2室1厅"
                import re as _re
                m = _re.search(r"(\d+)\s*万", text)
                if m:
                    intent["maxPrice"] = int(m.group(1))
                intent["kw"] = "地铁" if "地铁" in text else ("学区" if "学区" in text else "")

            print("[AI] source=%s intent=%s" % (source, intent))
            return self.send_json(ok({"intent": intent, "reply": "已解析您的找房需求", "source": source, "model": llm_model if source == "llm" else "local-rule"}))

        # 后台新增（需 token）
        if path.startswith("/api/admin/") and self.auth():
            table = path.rsplit("/", 1)[1]
            if table not in ("houses", "users", "agents"):
                return self.send_json(fail(404, "实体不存在"), 404)
            cols = list(data.keys())
            if not cols:
                return self.send_json(fail(400, "参数为空"), 400)
            sql = "INSERT INTO %s (%s) VALUES (%s)" % (table, ",".join(cols), ",".join(["?"] * len(cols)))
            cur.execute(sql, [data[c] for c in cols])
            conn.commit()
            return self.send_json(ok({"id": cur.lastrowid}))

        conn.close()
        return self.send_json(fail(404, "接口不存在"), 404)

    def do_PUT(self):
        if not self.auth():
            return self.send_json(fail(401, "未登录"), 401)
        path = urlparse(self.path).path
        table = path.rsplit("/", 1)[1]
        data = self.body()
        conn = db()
        cur = conn.cursor()
        if table not in ("houses", "users", "agents"):
            return self.send_json(fail(404, "实体不存在"), 404)
        hid = data.pop("id", None)
        if not hid:
            return self.send_json(fail(400, "缺少 id"), 400)
        sets = ",".join(["%s=?" % k for k in data.keys()])
        cur.execute("UPDATE %s SET %s WHERE id=?" % (table, sets), list(data.values()) + [hid])
        conn.commit()
        conn.close()
        return self.send_json(ok({"id": hid}))

    def do_DELETE(self):
        if not self.auth():
            return self.send_json(fail(401, "未登录"), 401)
        path = urlparse(self.path).path
        table = path.rsplit("/", 1)[1]
        conn = db()
        cur = conn.cursor()
        if table not in ("houses", "users", "agents"):
            return self.send_json(fail(404, "实体不存在"), 404)
        q = parse_qs(urlparse(self.path).query)
        rid = q.get("id", ["0"])[0]
        cur.execute("DELETE FROM %s WHERE id=?" % table, (rid,))
        conn.commit()
        conn.close()
        return self.send_json(ok({"id": rid}))


if __name__ == "__main__":
    print("安居客后端服务启动: http://localhost:%d" % PORT)
    print("数据库: %s" % DB_PATH)
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()
