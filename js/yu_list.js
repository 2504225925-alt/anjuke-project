/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 列表页脚本：筛选（tab 效果）、排序、分页、数据渲染
 */
yuRenderHeader(yuQuery('type') === 'rent' ? '租房' : '二手房');
yuRenderFooter();

var yuIsRent = yuQuery('type') === 'rent';
var yuState = {
  district: yuQuery('district') || '全部',
  price: '全部',
  layout: '全部',
  sort: yuQuery('sort') || 'newest',
  page: Number(yuQuery('page') || 1),
  size: 8,
  kw: yuQuery('kw') || '',
  type: yuIsRent ? 'rent' : 'sale'
};

// ---------- 筛选选项渲染（JS 效果 2：tab 选项卡） ----------
var yuDistricts = ['全部', '中山区', '西岗区', '沙河口区', '甘井子区', '旅顺口区', '金普新区'];
var yuPrices = yuIsRent
  ? ['全部', '3000元以下', '3000-5000元', '5000-8000元', '8000元以上']
  : ['全部', '100万以下', '100-200万', '200-300万', '300万以上'];
var yuLayouts = ['全部', '1室1厅', '2室1厅', '3室2厅', '4室2厅'];

function yuRenderFilter(boxId, options, key) {
  var box = document.getElementById(boxId);
  box.innerHTML = options.map(function (o) {
    return '<a href="javascript:;" class="' + (yuState[key] === o ? 'active' : '') + '" data-val="' + o + '">' + o + '</a>';
  }).join('');
  box.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      yuState[key] = a.dataset.val;
      yuState.page = 1;
      yuRenderAllFilters();
      yuLoad();
    });
  });
}
function yuRenderAllFilters() {
  yuRenderFilter('yuDistrictFilter', yuDistricts, 'district');
  yuRenderFilter('yuPriceFilter', yuPrices, 'price');
  yuRenderFilter('yuLayoutFilter', yuLayouts, 'layout');
}
yuRenderAllFilters();

// 价格区间映射
function yuPriceRange(p) {
  if (yuIsRent) {
    if (p === '3000元以下') return ['', '3000'];
    if (p === '3000-5000元') return ['3000', '5000'];
    if (p === '5000-8000元') return ['5000', '8000'];
    if (p === '8000元以上') return ['8000', ''];
  } else {
    if (p === '100万以下') return ['', '100'];
    if (p === '100-200万') return ['100', '200'];
    if (p === '200-300万') return ['200', '300'];
    if (p === '300万以上') return ['300', ''];
  }
  return ['', ''];
}

// ---------- 数据加载（fetch 接口） ----------
async function yuLoad() {
  var range = yuPriceRange(yuState.price);
  var res = await yuApi.getHouses({
    page: yuState.page, size: yuState.size, district: yuState.district,
    layout: yuState.layout, minPrice: range[0], maxPrice: range[1],
    sort: yuState.sort, kw: yuState.kw, type: yuState.type
  });
  if (res.code !== 0) { yuToast(res.message); return; }
  document.getElementById('yuTotal').textContent = res.data.total;
  var box = document.getElementById('yuList');
  box.innerHTML = res.data.list.length
    ? res.data.list.map(yuRenderCard).join('')
    : '<div class="yu-empty" style="grid-column:1/-1">没有找到符合条件的房源，换个筛选条件试试吧。</div>';
  yuRenderPages(res.data.total);
}

function yuRenderPages(total) {
  var pages = Math.ceil(total / yuState.size), html = '';
  for (var i = 1; i <= pages; i++) {
    html += '<a class="' + (i === yuState.page ? 'active' : '') + '" data-page="' + i + '">' + i + '</a>';
  }
  var box = document.getElementById('yuPagination');
  box.innerHTML = html;
  box.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      yuState.page = Number(a.dataset.page);
      yuLoad();
      window.scrollTo({ top: 200, behavior: 'smooth' });
    });
  });
}

document.getElementById('yuSort').value = yuState.sort;
document.getElementById('yuSort').addEventListener('change', function (e) {
  yuState.sort = e.target.value; yuState.page = 1; yuLoad();
});
// 根据租房/二手房切换页面标题
if (yuIsRent) {
  document.getElementById('yuListTitle').textContent = '大连租房';
  document.getElementById('yuCurrentTitle').textContent = '租房';
} else if (yuState.district !== '全部') {
  document.getElementById('yuCurrentTitle').textContent = yuState.district + '二手房';
}
yuLoad();
