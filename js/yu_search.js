/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 搜索页脚本：搜索过滤（JS 效果 3）、搜索历史本地存储（JS 效果 5）
 */
yuRenderHeader('');
yuRenderFooter();

var yuKw = yuQuery('kw') || '';
var yuDistrict = yuQuery('district') || '';
document.getElementById('yuKw').textContent = yuKw || '全部';
document.getElementById('yuSearchInput').value = yuKw;

// 搜索历史（localStorage）
var yuHistory = JSON.parse(localStorage.getItem('yu_search_history') || '[]');
if (yuKw && yuHistory.indexOf(yuKw) < 0) { yuHistory.unshift(yuKw); yuHistory = yuHistory.slice(0, 8); localStorage.setItem('yu_search_history', JSON.stringify(yuHistory)); }
document.getElementById('yuHistory').innerHTML = yuHistory.length
  ? '搜索历史：' + yuHistory.map(function (k) { return '<a href="search.html?kw=' + encodeURIComponent(k) + '" style="margin-right:12px;color:#2563eb">' + k + '</a>'; }).join('')
  : '';

document.getElementById('yuSearchAgain').addEventListener('submit', function (e) {
  e.preventDefault();
  var kw = document.getElementById('yuSearchInput').value.trim();
  location.href = 'search.html?kw=' + encodeURIComponent(kw);
});

(async function () {
  var res = await yuApi.getHouses({ kw: yuKw, district: yuDistrict, page: 1, size: 50 });
  document.getElementById('yuTotal').textContent = res.data.total;
  document.getElementById('yuResults').innerHTML = res.data.list.length
    ? res.data.list.map(yuRenderCard).join('')
    : '<div class="yu-empty" style="grid-column:1/-1">没有找到相关房源，换个关键词试试。</div>';
  // 浏览记录（本地存储）
  if (res.data.list.length) {
    localStorage.setItem('yu_history', JSON.stringify(res.data.list.slice(0, 8)));
  }
})();
