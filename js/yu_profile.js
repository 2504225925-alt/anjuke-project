/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 个人中心脚本：登录态读取、我的收藏（localStorage）、tab 切换
 */
yuRenderHeader('');
yuRenderFooter();

var yuUser = yuGetUser();
if (!yuUser) { yuToast('请先登录'); setTimeout(function () { location.href = 'login.html'; }, 800); }
else {
  document.getElementById('yuProfileAvatar').textContent = yuUser.nickname.charAt(0);
  document.getElementById('yuProfileName').textContent = yuUser.nickname;
  document.getElementById('yuProfileId').textContent = 'ID: ' + yuUser.id + ' · ' + yuUser.username;
}

function yuRenderInfo() {
  document.getElementById('yuProfileMain').innerHTML =
    '<h3>个人信息</h3>' +
    '<div class="yu-info-row"><span>用户名</span><span>' + yuUser.username + '</span></div>' +
    '<div class="yu-info-row"><span>昵称</span><span>' + yuUser.nickname + '</span></div>' +
    '<div class="yu-info-row"><span>邮箱</span><span>' + yuUser.email + '</span></div>' +
    '<div class="yu-info-row"><span>手机号</span><span>' + yuUser.phone + '</span></div>' +
    '<div class="yu-info-row"><span>注册时间</span><span>' + (yuUser.createTime || '2026-11-01') + '</span></div>' +
    '<div style="margin-top:20px;padding:14px;background:#eff6ff;border-radius:8px;color:#1d4ed8;font-size:13px">' +
    '登录状态已通过 localStorage 保持，刷新页面后仍然保持登录。密码以 MD5 加密形式存储。</div>';
}
async function yuRenderFav() {
  var favs = yuFavs();
  var res = await yuApi.getHouses({ page: 1, size: 50 });
  var list = res.data.list.filter(function (h) { return favs.indexOf(h.id) >= 0; });
  document.getElementById('yuProfileMain').innerHTML = '<h3>我的收藏 <span style="font-size:14px;color:#6b7280">(' + list.length + ')</span></h3>' +
    (list.length ? '<div class="yu-card-grid">' + list.map(yuRenderCard).join('') + '</div>' : '<div class="yu-empty">还没有收藏的房源，去列表页看看吧。</div>');
}
function yuRenderHistory() {
  var history = JSON.parse(localStorage.getItem('yu_history') || '[]');
  document.getElementById('yuProfileMain').innerHTML = '<h3>浏览记录</h3>' +
    (history.length ? '<div class="yu-card-grid">' + history.map(yuRenderCard).join('') + '</div>' : '<div class="yu-empty">暂无浏览记录。</div>');
}
function yuRenderSetting() {
  document.getElementById('yuProfileMain').innerHTML = '<h3>账号设置</h3>' +
    '<div class="yu-form-group"><label>修改昵称</label><input id="yuSetNick" value="' + yuUser.nickname + '"></div>' +
    '<button class="yu-btn yu-btn-primary" id="yuSaveNick">保存修改</button>' +
    '<div style="margin-top:30px;border-top:1px solid #e5e7eb;padding-top:20px">' +
    '<button class="yu-btn" style="background:#fee2e2;color:#b91c1c" onclick="yuLogout()">退出登录</button></div>';
  document.getElementById('yuSaveNick').addEventListener('click', function () {
    yuUser.nickname = document.getElementById('yuSetNick').value.trim() || yuUser.nickname;
    localStorage.setItem('yu_user', JSON.stringify(yuUser));
    yuToast('保存成功'); location.reload();
  });
}
if (yuUser) {
  yuRenderInfo();
  document.querySelectorAll('.yu-profile-menu a').forEach(function (a) {
    a.addEventListener('click', function () {
      document.querySelectorAll('.yu-profile-menu a').forEach(function (x) { x.classList.remove('active'); });
      a.classList.add('active');
      ({ info: yuRenderInfo, fav: yuRenderFav, history: yuRenderHistory, setting: yuRenderSetting })[a.dataset.tab]();
    });
  });
}
