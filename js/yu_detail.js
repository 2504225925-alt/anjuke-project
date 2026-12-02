/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 详情页脚本：URL 传参取 id、详情渲染、评论、收藏、相关推荐
 */
yuRenderHeader('');
yuRenderFooter();

var yuHouseId = yuQuery('id') || 1;

(async function () {
  // ---------- URL 传参加载详情（实验原理 2） ----------
  var yuType = yuQuery('type') || '';
  var res = await yuApi.getHouseById(yuHouseId, yuType);
  if (res.code !== 0) { document.querySelector('.yu-detail-main').innerHTML = '<div class="yu-empty">房源不存在</div>'; return; }
  var h = res.data;
  document.title = h.title + ' - 安居客';
  document.getElementById('yuCrumb').textContent = h.community;
  document.getElementById('yuDetailImg').src = h.image;
  document.getElementById('yuDetailTitle').textContent = h.title;
  document.getElementById('yuDetailPrice').innerHTML = h.type === 'rent'
    ? h.price + ' 元/月 <span style="font-size:14px;color:#6b7280;font-weight:400">约 ' + Math.round(h.price / h.area) + ' 元/㎡/月</span>'
    : h.price + ' 万 <span style="font-size:14px;color:#6b7280;font-weight:400">单价约 ' + Math.round(h.price * 10000 / h.area) + ' 元/㎡</span>';
  document.getElementById('yuSpecLayout').textContent = h.layout;
  document.getElementById('yuSpecArea').textContent = h.area + '㎡';
  document.getElementById('yuSpecDistrict').textContent = h.district;
  document.getElementById('yuSpecDate').textContent = h.publishDate;
  document.getElementById('yuDetailDesc').textContent = h.description;

  // ---------- 经纪人信息 ----------
  var ar = await yuApi.getAgentById(h.agentId);
  if (ar.data) {
    document.getElementById('yuAgentAvatar').src = ar.data.avatar;
    document.getElementById('yuAgentName').textContent = ar.data.name;
    document.getElementById('yuAgentShop').textContent = ar.data.shop;
    document.getElementById('yuAgentRating').textContent = ar.data.rating;
    document.getElementById('yuAgentDeal').textContent = ar.data.dealCount;
  }
  document.getElementById('yuContactBtn').addEventListener('click', function () {
    yuToast('经纪人电话：' + (ar.data ? ar.data.phone : '暂无'));
  });

  // ---------- 收藏（本地存储） ----------
  var fav = yuFavs().indexOf(h.id) >= 0;
  document.getElementById('yuFavBtn').innerHTML = yuIcon('heart') + (fav ? ' 已收藏' : ' 收藏房源');
  if (fav) document.getElementById('yuFavBtn').classList.add('active');
  document.getElementById('yuFavBtn').addEventListener('click', function () { yuToggleFav(h.id); location.reload(); });

  // ---------- 评论列表与发表 ----------
  var cr = await yuApi.getComments(h.id);
  document.getElementById('yuCommentCount').textContent = '(' + cr.data.length + ')';
  document.getElementById('yuCommentList').innerHTML = cr.data.length
    ? cr.data.map(function (c) { return '<div class="yu-comment"><time>' + c.createTime + '</time><strong>' + (c.userName || '匿名用户') + '</strong><p>' + c.content + '</p></div>'; }).join('')
    : '<p style="color:#9ca3af">暂无评论，来说点什么吧。</p>';
  document.getElementById('yuCommentBtn').addEventListener('click', async function () {
    var content = document.getElementById('yuCommentInput').value.trim();
    if (!content) { yuToast('请输入评论内容'); return; }
    var user = yuGetUser();
    if (!user) { yuToast('请先登录后再评论'); setTimeout(function () { location.href = 'login.html'; }, 800); return; }
    var r = await yuApi.addComment({ houseId: h.id, userId: user.id, userName: user.nickname, content: content, createTime: yuFormatDate(Date.now()) });
    if (r.code === 0) { yuToast('评论发表成功'); setTimeout(function () { location.reload(); }, 600); }
  });

  // ---------- 相关推荐 ----------
  var rr = await yuApi.getHouses({ page: 1, size: 3, district: h.district });
  document.getElementById('yuRelated').innerHTML = rr.data.list.filter(function (x) { return x.id !== h.id; }).slice(0, 3).map(function (x) {
    return '<a href="detail.html?id=' + x.id + '" style="display:flex;gap:10px;border-bottom:1px dashed #e5e7eb;padding-bottom:10px">' +
      '<img src="' + x.image + '" style="width:80px;height:56px;object-fit:cover;border-radius:4px">' +
      '<div style="flex:1"><div style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + x.title + '</div>' +
      '<div style="color:#f97316;font-weight:700;margin-top:4px">' + x.price + '万</div></div></a>';
  }).join('');
})();
