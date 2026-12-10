# -*- coding: utf-8 -*-
"""
姓名：于桐彬  学号：24003150115  时间：2026年12月
数据库初始化脚本：创建 SQLite 真实数据库，从 data/*.json 迁移数据，导出建表 SQL
运行：python backend/init_db.py
"""
import json
import os
import sqlite3

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "anjuke.db")
SQL_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "schema.sql")

DDL = [
    """CREATE TABLE IF NOT EXISTS houses (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        community TEXT,
        district TEXT,
        layout TEXT,
        area REAL,
        price REAL,
        tags TEXT,
        image TEXT,
        agentId INTEGER,
        publishDate TEXT,
        description TEXT,
        views INTEGER DEFAULT 0,
        status INTEGER DEFAULT 1
    );""",
    """CREATE TABLE IF NOT EXISTS rents (
        id INTEGER PRIMARY KEY,
        title TEXT NOT NULL,
        community TEXT,
        district TEXT,
        layout TEXT,
        area REAL,
        price REAL,
        tags TEXT,
        image TEXT,
        agentId INTEGER,
        publishDate TEXT,
        description TEXT,
        views INTEGER DEFAULT 0,
        status INTEGER DEFAULT 1,
        type TEXT DEFAULT 'rent'
    );""",
    """CREATE TABLE IF NOT EXISTS agents (
        id INTEGER PRIMARY KEY,
        name TEXT,
        shop TEXT,
        phone TEXT,
        rating REAL,
        dealCount INTEGER,
        avatar TEXT
    );""",
    """CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT,
        nickname TEXT,
        email TEXT,
        phone TEXT,
        createTime TEXT
    );""",
    """CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY,
        houseId INTEGER,
        userId INTEGER,
        content TEXT,
        createTime TEXT
    );""",
    """CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY,
        name TEXT,
        count INTEGER
    );""",
]

FIELDS = {
    "houses": ["id", "title", "community", "district", "layout", "area", "price", "tags", "image", "agentId", "publishDate", "description", "views", "status"],
    "rents": ["id", "title", "community", "district", "layout", "area", "price", "tags", "image", "agentId", "publishDate", "description", "views", "status", "type"],
    "agents": ["id", "name", "shop", "phone", "rating", "dealCount", "avatar"],
    "users": ["id", "username", "password", "nickname", "email", "phone", "createTime"],
    "comments": ["id", "houseId", "userId", "content", "createTime"],
    "categories": ["id", "name", "count"],
}


def main():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    for ddl in DDL:
        cur.execute(ddl)
    # 清空旧数据后重新迁移
    for table in FIELDS:
        cur.execute("DELETE FROM %s" % table)
    for table, fields in FIELDS.items():
        path = os.path.join(ROOT, "data", table + ".json")
        with open(path, encoding="utf-8") as f:
            rows = json.load(f)
        cols = ", ".join(fields)
        marks = ", ".join(["?"] * len(fields))
        sql = "INSERT INTO %s (%s) VALUES (%s)" % (table, cols, marks)
        for row in rows:
            cur.execute(sql, [row.get(k) for k in fields])
        print("迁移 %s: %d 条" % (table, len(rows)))
    conn.commit()
    # 导出建表 SQL
    with open(SQL_PATH, "w", encoding="utf-8") as f:
        f.write("-- 安居客项目 SQLite 建表 SQL（由 backend/init_db.py 导出）\n")
        f.write("-- 姓名：于桐彬  学号：24003150115\n\n")
        for ddl in DDL:
            f.write(ddl + "\n\n")
        f.write("-- 测试数据由 data/*.json 迁移，共 6 张表\n")
    print("数据库:", DB_PATH, os.path.getsize(DB_PATH), "bytes")
    print("建表SQL:", SQL_PATH)
    conn.close()


if __name__ == "__main__":
    main()
