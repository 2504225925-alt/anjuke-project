-- 安居客项目 SQLite 建表 SQL（由 backend/init_db.py 导出）
-- 姓名：于桐彬  学号：24003150115

CREATE TABLE IF NOT EXISTS houses (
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
    );

CREATE TABLE IF NOT EXISTS rents (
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
    );

CREATE TABLE IF NOT EXISTS agents (
        id INTEGER PRIMARY KEY,
        name TEXT,
        shop TEXT,
        phone TEXT,
        rating REAL,
        dealCount INTEGER,
        avatar TEXT
    );

CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT,
        nickname TEXT,
        email TEXT,
        phone TEXT,
        createTime TEXT
    );

CREATE TABLE IF NOT EXISTS comments (
        id INTEGER PRIMARY KEY,
        houseId INTEGER,
        userId INTEGER,
        content TEXT,
        createTime TEXT
    );

CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY,
        name TEXT,
        count INTEGER
    );

-- 测试数据由 data/*.json 迁移，共 6 张表
