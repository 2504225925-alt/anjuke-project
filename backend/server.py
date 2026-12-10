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
                "byDistrict": [dict(r) for r in cur.execute(
                    "SELECT district AS name, COUNT(*) AS value FROM houses GROUP BY district").fetchall()],
                "byPrice": [dict(r) for r in cur.execute(
                    "SELECT CASE WHEN price<100 THEN '100万以下' WHEN price<200 THEN '100-200万' "
                    "WHEN price<300 THEN '200-300万' ELSE '300万以上' END AS name, COUNT(*) AS value "
                    "FROM houses GROUP BY name").fetchall()],
                "trend": [{"date": "11-2%d" % i, "value": 2 + i} for i in range(1, 8)],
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
            # AI 找房接口：本地意图解析（在线模型可在此转发）
            text = data.get("message", "")
            intent = {}
            for d in ["沈河", "和平", "皇姑", "铁西", "浑南", "于洪"]:
                if d in text:
                    intent["district"] = d + "区"
            if "万" in text and "maxPrice" not in intent:
                import re
                m2 = re.search(r"(\d+)\s*万", text)
                if m2:
                    intent["maxPrice"] = int(m2.group(1))
            if "一居" in text or "1室" in text:
                intent["layout"] = "1室1厅"
            elif "三居" in text or "3室" in text:
                intent["layout"] = "3室2厅"
            elif "两居" in text or "2室" in text:
                intent["layout"] = "2室1厅"
            import re
            m = re.search(r"(\d+)万", text)
            if m:
                intent["maxPrice"] = int(m.group(1))
            return self.send_json(ok({"intent": intent, "reply": "已解析您的找房需求"}))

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
