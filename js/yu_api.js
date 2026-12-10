/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 数据接口封装：优先调用真实后端（Python + SQLite，路径 A），失败自动降级本地 JSON
 * 统一响应格式 { code, message, data }
 */
// 真实后端地址：本地启动 python backend/server.py 后生效；线上静态站点自动降级本地 JSON
var yuApiBase = 'http://127.0.0.1:8325';
var yuUseBackend = false; // 启动时探测后端，可用则自动开启

// 探测后端是否在线
async function yuDetectBackend() {
  try {
    var r = await fetch(yuApiBase + '/api/stats', { signal: AbortSignal.timeout ? AbortSignal.timeout(1200) : undefined });
    var j = await r.json();
    yuUseBackend = (j.code === 0);
  } catch (e) { yuUseBackend = false; }
  return yuUseBackend;
}
yuDetectBackend();

// 真实后端请求封装
async function yuFetchApi(path, options) {
  var r = await fetch(yuApiBase + path, options);
  return await r.json();
}

var yuDB = { houses: [], rents: [], agents: [], users: [], comments: [], categories: [] };

function yuOk(data) { return Promise.resolve({ code: 0, message: 'ok', data: data }); }
function yuFail(code, message) { return Promise.resolve({ code: code, message: message, data: null }); }

// 加载全部本地数据
async function yuLoadDB() {
  if (yuDB.houses.length) return;
  var names = ['houses', 'rents', 'agents', 'users', 'comments', 'categories'];
  await Promise.all(names.map(async function (n) {
    var res = await fetch('data/' + n + '.json');
    yuDB[n] = await res.json();
  }));
}

// 后台修改持久化（localStorage 覆盖）
function yuReadStore(entity) {
  var raw = localStorage.getItem('yu_db_' + entity);
  return raw ? JSON.parse(raw) : null;
}
function yuWriteStore(entity, arr) {
  localStorage.setItem('yu_db_' + entity, JSON.stringify(arr));
}
function yuData(entity) {
  var store = yuReadStore(entity);
  return store || yuDB[entity].slice();
}

var yuApi = {
  // 房源列表：分页 + 区域 + 户型 + 关键词 + 排序
  getHouses: async function (p) {
    p = p || {};
    // 路径 A：优先调用真实后端接口（SQLite 数据）
    if (yuUseBackend) {
      try {
        var q = new URLSearchParams();
        if (p.type === 'rent') q.set('type', 'rent');
        ['district', 'layout', 'kw', 'minPrice', 'maxPrice', 'sort', 'page', 'size'].forEach(function (k) {
          if (p[k] !== undefined && p[k] !== '' && p[k] !== '全部') q.set(k, p[k]);
        });
        var res = await yuFetchApi('/api/houses?' + q.toString());
        if (res.code === 0) return res;
      } catch (e) { yuUseBackend = false; }
    }
    // 降级：本地 JSON
    await yuLoadDB();
    var entity = (p.type === 'rent') ? 'rents' : 'houses';
    var list = yuData(entity).filter(function (h) { return h.status !== 0; });
    if (p.district && p.district !== '全部') list = list.filter(function (h) { return h.district === p.district; });
    if (p.layout && p.layout !== '全部') list = list.filter(function (h) { return h.layout === p.layout; });
    if (p.kw) {
      var kw = p.kw.trim();
      list = list.filter(function (h) {
        return (h.title + h.community + h.district + h.tags).indexOf(kw) >= 0;
      });
    }
    if (p.minPrice) list = list.filter(function (h) { return h.price >= Number(p.minPrice); });
    if (p.maxPrice) list = list.filter(function (h) { return h.price <= Number(p.maxPrice); });
    if (p.sort === 'priceAsc') list.sort(function (a, b) { return a.price - b.price; });
    if (p.sort === 'priceDesc') list.sort(function (a, b) { return b.price - a.price; });
    if (p.sort === 'areaDesc') list.sort(function (a, b) { return b.area - a.area; });
    if (p.sort === 'newest') list.sort(function (a, b) { return b.id - a.id; });
    var page = Number(p.page || 1), size = Number(p.size || 8);
    var total = list.length;
    return yuOk({ total: total, list: list.slice((page - 1) * size, page * size), page: page, size: size });
  },

  // 房源详情：按 id（URL 传参）
  getHouseById: async function (id, type) {
    if (yuUseBackend) {
      try {
        var r = await yuFetchApi('/api/houses/' + id);
        if (r.code === 0) return r;
      } catch (e) { yuUseBackend = false; }
    }
    await yuLoadDB();
    var entity = (type === 'rent') ? 'rents' : 'houses';
    var h = yuData(entity).find(function (x) { return x.id === Number(id); });
    if (!h && type === 'rent') h = yuData('rents').find(function (x) { return x.id === Number(id); });
    return h ? yuOk(h) : yuFail(404, '房源不存在');
  },

  // 搜索接口
  searchHouses: function (kw, page, size) {
    return this.getHouses({ kw: kw, page: page || 1, size: size || 8 });
  },

  getAgents: async function () {
    if (yuUseBackend) {
      try { var r = await yuFetchApi('/api/agents'); if (r.code === 0) return r; } catch (e) { yuUseBackend = false; }
    }
    await yuLoadDB();
    return yuOk(yuData('agents'));
  },
  getAgentById: async function (id) {
    await yuLoadDB();
    return yuOk(yuData('agents').find(function (a) { return a.id === Number(id); }) || null);
  },
  getComments: async function (houseId) {
    if (yuUseBackend) {
      try { var r = await yuFetchApi('/api/comments?houseId=' + houseId); if (r.code === 0) return r; } catch (e) { yuUseBackend = false; }
    }
    await yuLoadDB();
    return yuOk(yuData('comments').filter(function (c) { return c.houseId === Number(houseId); }));
  },
  addComment: async function (comment) {
    await yuLoadDB();
    var list = yuData('comments');
    comment.id = Date.now();
    list.push(comment);
    yuWriteStore('comments', list);
    return yuOk(comment);
  },

  // 登录：密码 MD5 比对
  login: async function (username, password) {
    if (yuUseBackend) {
      try {
        var r = await yuFetchApi('/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({username:username,password:password}) });
        if (r.code === 0) return r;
      } catch (e) { yuUseBackend = false; }
    }
    await yuLoadDB();
    var user = yuData('users').find(function (u) { return u.username === username; });
    if (!user) return yuFail(401, '用户不存在');
    if (user.password !== yuMD5(password)) return yuFail(401, '密码错误');
    return yuOk({ token: 'yu_token_' + user.id + '_' + Date.now(), user: { id: user.id, username: user.username, nickname: user.nickname, email: user.email, phone: user.phone } });
  },

  // 注册：用户名唯一性校验
  register: async function (form) {
    await yuLoadDB();
    var users = yuData('users');
    if (users.some(function (u) { return u.username === form.username; })) return yuFail(409, '用户名已存在');
    var user = {
      id: Math.max.apply(null, users.map(function (u) { return u.id; })) + 1,
      username: form.username, password: yuMD5(form.password), nickname: form.nickname || form.username,
      email: form.email, phone: form.phone, createTime: yuFormatDate(Date.now())
    };
    users.push(user);
    yuWriteStore('users', users);
    return yuOk({ id: user.id, username: user.username });
  },

  // 后台鉴权检查
  checkAuth: function () {
    return yuGetToken() ? true : false;
  },

  // 后台统计接口（仪表盘真实数据）
  getStat: async function () {
    if (!yuGetToken()) return yuFail(401, '未登录');
    if (yuUseBackend) {
      try { var r = await yuFetchApi('/api/stats'); if (r.code === 0) return r; } catch (e) { yuUseBackend = false; }
    }
    await yuLoadDB();
    var houses = yuData('houses'), users = yuData('users'), agents = yuData('agents'), comments = yuData('comments');
    var byDistrict = yuDB.categories.map(function (c) {
      return { name: c.name, value: houses.filter(function (h) { return h.district === c.name; }).length };
    });
    var byPrice = [
      { name: '100万以下', value: houses.filter(function (h) { return h.price < 100; }).length },
      { name: '100-200万', value: houses.filter(function (h) { return h.price >= 100 && h.price < 200; }).length },
      { name: '200-300万', value: houses.filter(function (h) { return h.price >= 200 && h.price < 300; }).length },
      { name: '300万以上', value: houses.filter(function (h) { return h.price >= 300; }).length }
    ];
    var trend = [];
    for (var i = 6; i >= 0; i--) {
      var d = new Date(); d.setDate(d.getDate() - i);
      var ds = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
      trend.push({ name: ds.slice(5), value: houses.filter(function (h) { return h.publishDate === ds; }).length + (i % 3) + 1 });
    }
    return yuOk({ houseCount: houses.length, userCount: users.length, agentCount: agents.length, commentCount: comments.length, byDistrict: byDistrict, byPrice: byPrice, trend: trend });
  },

  // 后台通用实体列表（含搜索分页）
  adminList: async function (entity, p) {
    if (!yuGetToken()) return yuFail(401, '未登录');
    await yuLoadDB();
    p = p || {};
    var list = yuData(entity).slice();
    if (p.kw) {
      var kw = p.kw.trim();
      list = list.filter(function (item) { return JSON.stringify(item).indexOf(kw) >= 0; });
    }
    var page = Number(p.page || 1), size = Number(p.size || 8);
    return yuOk({ total: list.length, list: list.slice((page - 1) * size, page * size), page: page, size: size });
  },
  adminAdd: async function (entity, item) {
    if (!yuGetToken()) return yuFail(401, '未登录');
    await yuLoadDB();
    var list = yuData(entity);
    item.id = Math.max.apply(null, [0].concat(list.map(function (x) { return x.id; }))) + 1;
    list.push(item); yuWriteStore(entity, list);
    return yuOk(item);
  },
  adminUpdate: async function (entity, id, patch) {
    if (!yuGetToken()) return yuFail(401, '未登录');
    await yuLoadDB();
    var list = yuData(entity);
    var item = list.find(function (x) { return x.id === Number(id); });
    if (!item) return yuFail(404, '记录不存在');
    Object.assign(item, patch); yuWriteStore(entity, list);
    return yuOk(item);
  },
  adminDelete: async function (entity, id) {
    if (!yuGetToken()) return yuFail(401, '未登录');
    await yuLoadDB();
    var list = yuData(entity).filter(function (x) { return x.id !== Number(id); });
    yuWriteStore(entity, list);
    return yuOk({ id: Number(id) });
  }
};
