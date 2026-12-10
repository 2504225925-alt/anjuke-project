/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 后台管理脚本：鉴权拦截、仪表盘图表（接口真实数据）、三实体 CRUD + 搜索 + 分页
 */

// ---------- 鉴权拦截（未登录跳转登录页） ----------
if (!yuApi.checkAuth()) {
  yuToast('请先登录后再访问管理后台');
  setTimeout(function () { location.href = 'login.html'; }, 800);
}

var yuPage = 'dashboard';
var yuEditId = null;
var yuEntityCfg = {
  houses: {
    name: '房源', fields: [
      ['title', '房源标题', 'text'], ['community', '小区名称', 'text'], ['district', '所在区域', 'text'],
      ['layout', '户型', 'text'], ['area', '面积(㎡)', 'number'], ['price', '总价(万)', 'number'],
      ['tags', '标签(空格分隔)', 'text'], ['image', '图片路径', 'text'], ['publishDate', '发布日期', 'text'], ['status', '状态(1上架/0下架)', 'number']
    ]
  },
  users: {
    name: '用户', fields: [
      ['username', '用户名', 'text'], ['nickname', '昵称', 'text'], ['email', '邮箱', 'text'],
      ['phone', '手机号', 'text'], ['createTime', '注册日期', 'text']
    ]
  },
  agents: {
    name: '经纪人', fields: [
      ['name', '姓名', 'text'], ['shop', '所属门店', 'text'], ['phone', '联系电话', 'text'],
      ['rating', '评分', 'number'], ['dealCount', '成交套数', 'number'], ['avatar', '头像路径', 'text']
    ]
  }
};

function yuSwitch(page) {
  yuPage = page;
  document.querySelectorAll('.yu-admin-side a[data-page]').forEach(function (a) {
    a.classList.toggle('active', a.dataset.page === page);
  });
  if (page === 'dashboard') yuRenderDashboard(); else yuRenderEntity(page);
}
document.querySelectorAll('.yu-admin-side a[data-page]').forEach(function (a) {
  a.addEventListener('click', function () { yuSwitch(a.dataset.page); });
});

// ---------- 仪表盘 ----------
async function yuRenderDashboard() {
  var main = document.getElementById('yuAdminMain');
  main.innerHTML = '<div class="yu-admin-top"><h2>数据概览</h2><span style="color:#6b7280;font-size:13px">数据来源：后台统计接口 /api/admin/stat/overview</span></div><div class="yu-loading">加载中...</div>';
  var res = await yuApi.getStat();
  if (res.code !== 0) { yuToast(res.message); return; }
  var d = res.data;
  main.innerHTML =
    '<div class="yu-admin-top"><h2>数据概览</h2><span style="color:#6b7280;font-size:13px">欢迎回来，' + (yuGetUser() ? yuGetUser().nickname : '管理员') + '</span></div>' +
    '<div class="yu-stat-grid">' +
    '<div class="yu-stat-card"><div class="yu-stat-num">' + d.houseCount + '</div><div class="yu-stat-label">房源总数</div></div>' +
    '<div class="yu-stat-card"><div class="yu-stat-num">' + d.userCount + '</div><div class="yu-stat-label">注册用户</div></div>' +
    '<div class="yu-stat-card"><div class="yu-stat-num">' + d.agentCount + '</div><div class="yu-stat-label">经纪人数</div></div>' +
    '<div class="yu-stat-card"><div class="yu-stat-num">' + d.commentCount + '</div><div class="yu-stat-label">评论数量</div></div>' +
    '</div>' +
    '<div class="yu-chart-row">' +
    '<div class="yu-chart-box"><h3>各区域房源分布</h3><div id="yuChartPie" style="height:280px"></div></div>' +
    '<div class="yu-chart-box"><h3>房源价格区间统计</h3><div id="yuChartBar" style="height:280px"></div></div>' +
    '</div>' +
    '<div class="yu-chart-box" style="margin-top:20px"><h3>近 7 天新增房源趋势</h3><div id="yuChartLine" style="height:260px"></div></div>';

  // ECharts 图表，数据来自接口（非写死）
  echarts.init(document.getElementById('yuChartPie')).setOption({
    tooltip: { trigger: 'item' }, legend: { bottom: 0 },
    series: [{ type: 'pie', radius: ['35%', '65%'], data: d.byDistrict, label: { formatter: '{b}: {c}套' } }],
    color: ['#2563eb', '#f97316', '#7c3aed', '#10b981', '#f43f5e', '#06b6d4']
  });
  echarts.init(document.getElementById('yuChartBar')).setOption({
    tooltip: {}, grid: { left: 40, right: 20, bottom: 30, top: 20 },
    xAxis: { type: 'category', data: d.byPrice.map(function (x) { return x.name; }) },
    yAxis: { type: 'value' },
    series: [{ type: 'bar', data: d.byPrice.map(function (x) { return x.value; }), itemStyle: { color: '#2563eb', borderRadius: [5, 5, 0, 0] }, barWidth: 36 }]
  });
  echarts.init(document.getElementById('yuChartLine')).setOption({
    tooltip: { trigger: 'axis' }, grid: { left: 40, right: 20, bottom: 30, top: 20 },
    xAxis: { type: 'category', data: d.trend.map(function (x) { return x.name; }) },
    yAxis: { type: 'value' },
    series: [{ type: 'line', smooth: true, data: d.trend.map(function (x) { return x.value; }), itemStyle: { color: '#f97316' }, areaStyle: { color: 'rgba(249,115,22,.15)' } }]
  });
}

// ---------- 实体管理 ----------
var yuPageState = { houses: 1, users: 1, agents: 1 };
var yuKwState = { houses: '', users: '', agents: '' };

async function yuRenderEntity(entity) {
  var main = document.getElementById('yuAdminMain');
  var cfg = yuEntityCfg[entity];
  var res = await yuApi.adminList(entity, { page: yuPageState[entity], size: 8, kw: yuKwState[entity] });
  if (res.code !== 0) { yuToast(res.message); return; }
  var cols = cfg.fields.slice(0, 5);
  var rows = res.data.list.map(function (item) {
    return '<tr>' + cols.map(function (f) {
      var v = item[f[0]];
      if (f[0] === 'image' || f[0] === 'avatar') return '<td><img class="yu-thumb" src="' + (v || 'images/real_house1.jpg') + '"></td>';
      return '<td>' + (v === undefined || v === null ? '—' : v) + '</td>';
    }).join('') +
      '<td><button class="yu-btn yu-btn-sm yu-btn-outline" data-edit="' + item.id + '">编辑</button> ' +
      '<button class="yu-btn yu-btn-sm" style="background:#fee2e2;color:#b91c1c" data-del="' + item.id + '">删除</button></td></tr>';
  }).join('');
  main.innerHTML =
    '<div class="yu-admin-top"><h2>' + cfg.name + '管理</h2><button class="yu-btn yu-btn-primary" id="yuAddBtn">+ 新增' + cfg.name + '</button></div>' +
    '<div class="yu-table-wrap">' +
    '<div class="yu-table-toolbar"><input id="yuKw" placeholder="搜索' + cfg.name + '..." value="' + yuKwState[entity] + '"><span>共 ' + res.data.total + ' 条记录</span></div>' +
    '<table class="yu-table"><thead><tr>' + cols.map(function (f) { return '<th>' + f[1] + '</th>'; }).join('') + '<th>操作</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="yu-pagination" id="yuEntityPages"></div></div>';

  document.getElementById('yuAddBtn').addEventListener('click', function () { yuOpenModal(entity, null); });
  document.getElementById('yuKw').addEventListener('input', function (e) {
    yuKwState[entity] = e.target.value; yuPageState[entity] = 1;
    clearTimeout(window.yuKwTimer);
    window.yuKwTimer = setTimeout(function () { yuRenderEntity(entity); }, 300);
  });
  var pages = Math.ceil(res.data.total / 8), ph = '';
  for (var i = 1; i <= pages; i++) ph += '<a data-p="' + i + '" class="' + (i === yuPageState[entity] ? 'active' : '') + '">' + i + '</a>';
  var pbox = document.getElementById('yuEntityPages'); pbox.innerHTML = ph;
  pbox.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { yuPageState[entity] = Number(a.dataset.p); yuRenderEntity(entity); }); });
  main.querySelectorAll('[data-edit]').forEach(function (b) {
    b.addEventListener('click', function () {
      var item = res.data.list.find(function (x) { return x.id === Number(b.dataset.edit); });
      yuOpenModal(entity, item);
    });
  });
  main.querySelectorAll('[data-del]').forEach(function (b) {
    b.addEventListener('click', async function () {
      if (!confirm('确定删除这条记录吗？')) return;
      var r = await yuApi.adminDelete(entity, b.dataset.del);
      if (r.code === 0) { yuToast('删除成功'); yuRenderEntity(entity); }
    });
  });
}

// ---------- 新增 / 编辑模态框 ----------
function yuOpenModal(entity, item) {
  yuEditId = item ? item.id : null;
  var cfg = yuEntityCfg[entity];
  document.getElementById('yuModalTitle').textContent = (item ? '编辑' : '新增') + cfg.name;
  document.getElementById('yuEntityForm').innerHTML = cfg.fields.map(function (f) {
    return '<div class="yu-form-group"><label>' + f[1] + '</label><input type="' + f[2] + '" name="' + f[0] + '" value="' + (item && item[f[0]] !== undefined ? item[f[0]] : '') + '"></div>';
  }).join('');
  document.getElementById('yuModalMask').classList.add('show');
}
document.getElementById('yuModalCancel').addEventListener('click', function () { document.getElementById('yuModalMask').classList.remove('show'); });
document.getElementById('yuModalSave').addEventListener('click', async function () {
  var form = document.getElementById('yuEntityForm');
  var data = {};
  new FormData(form).forEach(function (v, k) { data[k] = v; });
  Object.keys(data).forEach(function (k) {
    if (yuEntityCfg[yuPage].fields.find(function (f) { return f[0] === k; })[2] === 'number') data[k] = Number(data[k]);
  });
  var r = yuEditId
    ? await yuApi.adminUpdate(yuPage, yuEditId, data)
    : await yuApi.adminAdd(yuPage, data);
  if (r.code === 0) {
    document.getElementById('yuModalMask').classList.remove('show');
    yuToast(yuEditId ? '修改成功' : '新增成功');
    yuRenderEntity(yuPage);
  } else yuToast(r.message);
});

// ---------- 初始化（支持 ?page=houses 深链接） ----------
if (yuApi.checkAuth()) {
  var yuInit = yuQuery('page') || 'dashboard';
  if (['dashboard', 'houses', 'users', 'agents'].indexOf(yuInit) >= 0) yuSwitch(yuInit);
  else yuRenderDashboard();
}
