-- 安居客项目数据库完整导出（建表 + 测试数据）
-- 姓名：于桐彬  学号：24003150115
-- 数据库：SQLite 3  |  6 张表  |  35 条测试数据
-- 由 SQLite 数据库 backend/anjuke.db 导出，可用 sqlite3 直接执行重建

-- ===== 表: houses =====
CREATE TABLE houses (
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
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (1,'精装两居 南北通透 近地铁','金地格调','中山区','2室1厅',89.0,128.0,'近地铁 满五唯一 精装修','images/real_house1.jpg',2,'2026-11-02','金地格调位于中山区核心地段，2室1厅格局方正，建筑面积89㎡，近地铁 满五唯一 精装修。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',157,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (2,'品质三居 园区中心 采光好','万科翡翠公园','旅顺口区','3室2厅',125.0,215.0,'园区中心 南北通透 学区房','images/real_house2.jpg',3,'2026-11-03','万科翡翠公园位于旅顺口区核心地段，3室2厅格局方正，建筑面积125㎡，园区中心 南北通透 学区房。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',194,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (3,'小户型公寓 交通便利 可拎包入住','中海寰宇天下','沙河口区','1室1厅',52.0,68.0,'可拎包入住 交通便利','images/real_house3.jpg',1,'2026-11-04','中海寰宇天下位于沙河口区核心地段，1室1厅格局方正，建筑面积52㎡，可拎包入住 交通便利。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',231,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (4,'改善四居 别墅级社区 赠送车位','龙湖九里晴川','旅顺口区','4室2厅',168.0,398.0,'赠送车位 低密社区','images/real_house4.jpg',2,'2026-11-05','龙湖九里晴川位于旅顺口区核心地段，4室2厅格局方正，建筑面积168㎡，赠送车位 低密社区。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',268,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (5,'经典两居 成熟配套 楼层好','万科城','甘井子区','2室1厅',78.0,95.0,'成熟配套 中间楼层','images/real_house5.jpg',3,'2026-11-06','万科城位于甘井子区核心地段，2室1厅格局方正，建筑面积78㎡，成熟配套 中间楼层。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',305,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (6,'河景大平层 一线景观 豪装','华润置地瑞府','西岗区','3室2厅',186.0,520.0,'一线河景 豪华装修','images/real_house6.jpg',1,'2026-11-07','华润置地瑞府位于西岗区核心地段，3室2厅格局方正，建筑面积186㎡，一线河景 豪华装修。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',342,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (7,'刚需两居 总价低 首付少','保利心语花园','甘井子区','2室1厅',68.0,72.0,'低总价 首付少','images/real_house7.jpg',2,'2026-11-08','保利心语花园位于甘井子区核心地段，2室1厅格局方正，建筑面积68㎡，低总价 首付少。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',379,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (8,'学区三居 重点小学 步行可达','岐山一校学区房','沙河口区','3室1厅',98.0,178.0,'重点学区 步行可达','images/real_house8.jpg',3,'2026-11-09','岐山一校学区房位于沙河口区核心地段，3室1厅格局方正，建筑面积98㎡，重点学区 步行可达。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',416,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (9,'LOFT公寓 层高4.5米 投资自住均可',' fresco 公馆','中山区','1室1厅',45.0,58.0,'LOFT 层高4.5米','images/real_house9.jpg',1,'2026-11-10',' fresco 公馆位于中山区核心地段，1室1厅格局方正，建筑面积45㎡，LOFT 层高4.5米。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',453,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (10,'花园洋房 一楼带院 稀缺房源','中铁丁香水岸','金普新区','3室2厅',138.0,265.0,'一楼带院 稀缺','images/real_house10.jpg',2,'2026-11-11','中铁丁香水岸位于金普新区核心地段，3室2厅格局方正，建筑面积138㎡，一楼带院 稀缺。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',490,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (11,'地铁上盖 精装一居 通勤便利','地铁万科天空之城','中山区','1室1厅',58.0,82.0,'地铁上盖 通勤便利','images/real_house11.jpg',3,'2026-11-12','地铁万科天空之城位于中山区核心地段，1室1厅格局方正，建筑面积58㎡，地铁上盖 通勤便利。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',527,1);
INSERT INTO houses (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status) VALUES (12,'新中式三居 品牌开发商 品质社区','融创壹号院','西岗区','3室2厅',142.0,328.0,'品牌开发商 品质社区','images/real_house12.jpg',1,'2026-11-13','融创壹号院位于西岗区核心地段，3室2厅格局方正，建筑面积142㎡，品牌开发商 品质社区。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',564,1);

-- ===== 表: rents =====
CREATE TABLE rents (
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
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (1,'精装两居 南北通透 近地铁','金地格调','中山区','2室1厅',89.0,3800.0,'近地铁 满五唯一 精装修','images/real_house1.jpg',2,'2026-11-02','金地格调位于中山区核心地段，2室1厅格局方正，建筑面积89㎡，近地铁 满五唯一 精装修。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',157,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (2,'品质三居 园区中心 采光好','万科翡翠公园','旅顺口区','3室2厅',125.0,6400.0,'园区中心 南北通透 学区房','images/real_house2.jpg',3,'2026-11-03','万科翡翠公园位于旅顺口区核心地段，3室2厅格局方正，建筑面积125㎡，园区中心 南北通透 学区房。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',194,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (3,'小户型公寓 交通便利 可拎包入住','中海寰宇天下','沙河口区','1室1厅',52.0,2000.0,'可拎包入住 交通便利','images/real_house3.jpg',1,'2026-11-04','中海寰宇天下位于沙河口区核心地段，1室1厅格局方正，建筑面积52㎡，可拎包入住 交通便利。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',231,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (4,'改善四居 别墅级社区 赠送车位','龙湖九里晴川','旅顺口区','4室2厅',168.0,9800.0,'赠送车位 低密社区','images/real_house4.jpg',2,'2026-11-05','龙湖九里晴川位于旅顺口区核心地段，4室2厅格局方正，建筑面积168㎡，赠送车位 低密社区。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',268,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (5,'经典两居 成熟配套 楼层好','万科城','甘井子区','2室1厅',78.0,2800.0,'成熟配套 中间楼层','images/real_house5.jpg',3,'2026-11-06','万科城位于甘井子区核心地段，2室1厅格局方正，建筑面积78㎡，成熟配套 中间楼层。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',305,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (6,'河景大平层 一线景观 豪装','华润置地瑞府','西岗区','3室2厅',186.0,9800.0,'一线河景 豪华装修','images/real_house6.jpg',1,'2026-11-07','华润置地瑞府位于西岗区核心地段，3室2厅格局方正，建筑面积186㎡，一线河景 豪华装修。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',342,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (7,'刚需两居 总价低 首付少','保利心语花园','甘井子区','2室1厅',68.0,2200.0,'低总价 首付少','images/real_house7.jpg',2,'2026-11-08','保利心语花园位于甘井子区核心地段，2室1厅格局方正，建筑面积68㎡，低总价 首付少。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',379,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (8,'学区三居 重点小学 步行可达','岐山一校学区房','沙河口区','3室1厅',98.0,5300.0,'重点学区 步行可达','images/real_house8.jpg',3,'2026-11-09','岐山一校学区房位于沙河口区核心地段，3室1厅格局方正，建筑面积98㎡，重点学区 步行可达。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',416,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (9,'LOFT公寓 层高4.5米 投资自住均可',' fresco 公馆','中山区','1室1厅',45.0,1800.0,'LOFT 层高4.5米','images/real_house9.jpg',1,'2026-11-10',' fresco 公馆位于中山区核心地段，1室1厅格局方正，建筑面积45㎡，LOFT 层高4.5米。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',453,1,'rent');
INSERT INTO rents (id,title,community,district,layout,area,price,tags,image,agentId,publishDate,description,views,status,type) VALUES (10,'花园洋房 一楼带院 稀缺房源','中铁丁香水岸','金普新区','3室2厅',138.0,8000.0,'一楼带院 稀缺','images/real_house10.jpg',2,'2026-11-11','中铁丁香水岸位于金普新区核心地段，3室2厅格局方正，建筑面积138㎡，一楼带院 稀缺。周边商圈成熟，交通便利，多条公交线路直达，生活配套齐全。业主诚心出售，价格可议，欢迎随时看房。',490,1,'rent');

-- ===== 表: agents =====
CREATE TABLE agents (
        id INTEGER PRIMARY KEY,
        name TEXT,
        shop TEXT,
        phone TEXT,
        rating REAL,
        dealCount INTEGER,
        avatar TEXT
    );
INSERT INTO agents (id,name,shop,phone,rating,dealCount,avatar) VALUES (1,'李文博','安居客中山旗舰店','138-0000-1001',4.9,126,'images/agent1.jpg');
INSERT INTO agents (id,name,shop,phone,rating,dealCount,avatar) VALUES (2,'王雪梅','安居客旅顺口旗舰店','138-0000-1002',4.8,98,'images/agent2.jpg');
INSERT INTO agents (id,name,shop,phone,rating,dealCount,avatar) VALUES (3,'张建国','安居客和平旗舰店','138-0000-1003',4.7,85,'images/agent3.jpg');

-- ===== 表: users =====
CREATE TABLE users (
        id INTEGER PRIMARY KEY,
        username TEXT UNIQUE,
        password TEXT,
        nickname TEXT,
        email TEXT,
        phone TEXT,
        createTime TEXT
    );
INSERT INTO users (id,username,password,nickname,email,phone,createTime) VALUES (1,'yu_tongbin','e10adc3949ba59abbe56e057f20f883e','桐彬','yu@example.com','13800001001','2026-11-01');
INSERT INTO users (id,username,password,nickname,email,phone,createTime) VALUES (2,'test_user','e10adc3949ba59abbe56e057f20f883e','测试用户','test@example.com','13800001002','2026-11-05');

-- ===== 表: comments =====
CREATE TABLE comments (
        id INTEGER PRIMARY KEY,
        houseId INTEGER,
        userId INTEGER,
        content TEXT,
        createTime TEXT
    );
INSERT INTO comments (id,houseId,userId,content,createTime) VALUES (1,1,2,'房子采光确实不错，经纪人也很专业。','2026-11-20');
INSERT INTO comments (id,houseId,userId,content,createTime) VALUES (2,2,1,'园区环境很好，价格略高但值得。','2026-11-22');
INSERT INTO comments (id,houseId,userId,content,createTime) VALUES (3,3,2,'适合单身居住，交通方便。','2026-11-23');

-- ===== 表: categories =====
CREATE TABLE categories (
        id INTEGER PRIMARY KEY,
        name TEXT,
        count INTEGER
    );
INSERT INTO categories (id,name,count) VALUES (1,'中山区',3);
INSERT INTO categories (id,name,count) VALUES (2,'西岗区',2);
INSERT INTO categories (id,name,count) VALUES (3,'沙河口区',2);
INSERT INTO categories (id,name,count) VALUES (4,'甘井子区',2);
INSERT INTO categories (id,name,count) VALUES (5,'旅顺口区',2);
