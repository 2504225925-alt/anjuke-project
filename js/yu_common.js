/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 公共脚本：页头页脚渲染、登录态、工具函数
 */

// ---------- 工具函数 ----------
function yuIcon(name, cls) {
  return '<svg class="yu-icon ' + (cls || '') + '"><use href="images/icons.svg#yu-icon-' + name + '"></use></svg>';
}
function yuToast(msg) {
  var t = document.createElement('div');
  t.className = 'yu-toast show';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 300); }, 2200);
}
function yuGetToken() { return localStorage.getItem('yu_token') || ''; }
function yuSetToken(token, user) {
  localStorage.setItem('yu_token', token);
  localStorage.setItem('yu_user', JSON.stringify(user));
}
function yuGetUser() {
  try { return JSON.parse(localStorage.getItem('yu_user') || 'null'); } catch (e) { return null; }
}
function yuLogout() {
  localStorage.removeItem('yu_token');
  localStorage.removeItem('yu_user');
  location.href = 'index.html';
}
function yuFormatDate(ts) {
  var d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function yuQuery(name) {
  return new URLSearchParams(location.search).get(name);
}

// ---------- 房源卡片渲染（各页面复用） ----------
function yuFavs() {
  try { return JSON.parse(localStorage.getItem('yu_favs') || '[]'); } catch (e) { return []; }
}
function yuToggleFav(id) {
  var favs = yuFavs(), i = favs.indexOf(Number(id));
  if (i >= 0) { favs.splice(i, 1); yuToast('已取消收藏'); } else { favs.push(Number(id)); yuToast('收藏成功'); }
  localStorage.setItem('yu_favs', JSON.stringify(favs));
  var btn = document.querySelector('[data-fav="' + id + '"]');
  if (btn) btn.classList.toggle('active', favs.indexOf(Number(id)) >= 0);
}
function yuRenderCard(h) {
  var fav = yuFavs().indexOf(h.id) >= 0;
  return '<article class="yu-card" onclick="location.href=\'detail.html?id=' + h.id + (h.type === 'rent' ? '&type=rent' : '') + '\'">' +
    '<img class="yu-card-img" src="' + h.image + '" alt="房源图片">' +
    '<div class="yu-card-body">' +
    '<div class="yu-card-title">' + h.title + '</div>' +
    '<div class="yu-card-meta">' + yuIcon('location') + h.district + ' · ' + h.community + ' · ' + h.layout + '</div>' +
    '<div class="yu-card-tags">' + h.tags.split(' ').map(function (t) { return '<span class="yu-tag">' + t + '</span>'; }).join('') + '</div>' +
    '<div class="yu-card-price">' + h.price + '<small>' + (h.type === 'rent' ? '元/月' : '万') + ' · ' + h.area + '㎡</small></div>' +
    '<div class="yu-card-foot"><span>' + h.publishDate + ' 发布 · ' + h.views + ' 次浏览</span>' +
    '<button class="yu-fav-btn' + (fav ? ' active' : '') + '" data-fav="' + h.id + '" onclick="event.stopPropagation();yuToggleFav(' + h.id + ')">' + yuIcon('heart') + (fav ? '已收藏' : '收藏') + '</button></div>' +
    '</div></article>';
}

// ---------- 页头 ----------
function yuRenderHeader(active) {
  var user = yuGetUser();
  var savedCity = localStorage.getItem('yu_city') || '大连';
  var actions = user
    ? '<div class="yu-header-actions"><a href="profile.html" class="yu-user-chip"><span class="yu-avatar-sm">' + user.nickname.charAt(0) + '</span>' + user.nickname + '</a><a href="admin.html" class="yu-btn yu-btn-outline yu-btn-sm">后台管理</a><button class="yu-btn yu-btn-sm" style="background:#f1f5f9;color:#475569" onclick="yuLogout()">退出</button></div>'
    : '<div class="yu-header-actions"><a href="login.html" class="yu-btn yu-btn-outline yu-btn-sm">登录</a><a href="register.html" class="yu-btn yu-btn-primary yu-btn-sm">注册</a></div>';
  var nav = [
    ['index.html', '首页'], ['new_house.html', '新房'], ['list.html', '二手房'], ['rent.html', '租房'],
    ['shop_office.html', '商铺写字楼'], ['decoration.html', '装修'], ['news.html', '楼讯'],
    ['research.html', '房产研究院'], ['price.html', '房价'], ['qa.html', '问答']
  ];
  var navHtml = nav.map(function (item) {
    var cls = (active === item[1]) ? ' class="active"' : '';
    return '<a href="' + item[0] + '"' + cls + '>' + item[1] + '</a>';
  }).join('');
  var toolHtml = '<div class="yu-toolbar"><div class="yu-container"><span>投诉电话：4006209008</span><a href="javascript:;">新房推广</a><a href="javascript:;">中国网络经纪人</a><a href="javascript:;">云店通</a><a href="javascript:;">下载APP</a></div></div>';
  var html = toolHtml +
    '<header class="yu-header"><div class="yu-container yu-header-inner">' +
    '<a href="index.html" class="yu-logo"><span class="yu-logo-icon">安</span>安居客</a>' +
    '<a href="javascript:;" class="yu-city" id="yuCityBtn" onclick="yuOpenCityPanel()" title="切换城市">' + savedCity + ' <span style="font-size:10px">▾</span></a>' +
    '<nav class="yu-nav">' + navHtml + '</nav>' + actions +
    '</div></header>';
  var box = document.getElementById('yuHeader');
  if (box) box.innerHTML = html;
}

// ---------- 页脚 ----------
function yuRenderFooter() {
  var html =
    '<footer class="yu-footer"><div class="yu-container">' +
    '<div class="yu-footer-grid">' +
    '<div><h4>安居客 Anjuke</h4><p>让找房更简单，让居住更美好。<br>专注为用户提供真实、可靠的房源信息服务。</p></div>' +
    '<div><h4>关于我们</h4><a href="about.html">公司简介</a><br><a href="about.html">加入我们</a><br><a href="about.html">联系我们</a></div>' +
    '<div><h4>帮助中心</h4><a href="about.html">新手指南</a><br><a href="about.html">常见问题</a><br><a href="about.html">意见反馈</a></div>' +
    '<div><h4>法律声明</h4><a href="about.html">隐私政策</a><br><a href="about.html">用户协议</a><br><a href="about.html">房源发布规范</a></div>' +
    '</div><div class="yu-footer-links">' +
    '<div class="yu-footer-links-row"><strong>热门导航</strong>' +
    '<a href="list.html?sort=newest">新楼盘大全</a><a href="list.html">二手房小区大全</a><a href="javascript:;">热门房产网</a><a href="list.html">热门房价</a><a href="list.html?sort=newest">热门新房</a><a href="javascript:;">热门写字楼</a><a href="javascript:;">热门商铺</a></div>' +
    '<div class="yu-footer-links-row"><a href="list.html?kw=万科">万科魅力之城</a><a href="list.html?kw=金地">金地格调</a><a href="list.html?kw=中海">中海寰宇天下</a><a href="list.html?kw=华发">华发新城</a><a href="list.html?kw=保利">保利天禧</a><a href="list.html?kw=龙湖">龙湖天屿</a></div></div>' +
    '<div class="yu-footer-bottom">Copyright © 2026 安居客仿制项目 · 于桐彬 24003150115 · 仅用于课程设计</div>' +
    '</div></footer>' +
    '<div class="yu-back-top" id="yuBackTop" title="返回顶部">' + yuIcon('arrow') + '</div>';
  var box = document.getElementById('yuFooter');
  if (box) {
    box.innerHTML = html;
    window.addEventListener('scroll', function () {
      var btn = document.getElementById('yuBackTop');
      if (btn) btn.classList.toggle('show', window.scrollY > 300);
    });
    document.addEventListener('click', function (e) {
      if (e.target.closest('#yuBackTop')) window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

// ---------- 简易 MD5（用于登录注册密码加密存储） ----------
function yuMD5(str) {
  function yuRotateLeft(lValue, iShiftBits) { return (lValue << iShiftBits) | (lValue >>> (32 - iShiftBits)); }
  function yuAddUnsigned(lX, lY) {
    var lX4, lY4, lX8, lY8, lResult;
    lX8 = (lX & 0x80000000); lY8 = (lY & 0x80000000); lX4 = (lX & 0x40000000); lY4 = (lY & 0x40000000);
    lResult = (lX & 0x3FFFFFFF) + (lY & 0x3FFFFFFF);
    if (lX4 & lY4) return (lResult ^ 0x80000000 ^ lX8 ^ lY8);
    if (lX4 | lY4) { if (lResult & 0x40000000) return (lResult ^ 0xC0000000 ^ lX8 ^ lY8); else return (lResult ^ 0x40000000 ^ lX8 ^ lY8); }
    else return (lResult ^ lX8 ^ lY8);
  }
  function yuF(x, y, z) { return (x & y) | ((~x) & z); }
  function yuG(x, y, z) { return (x & z) | (y & (~z)); }
  function yuH(x, y, z) { return (x ^ y ^ z); }
  function yuI(x, y, z) { return (y ^ (x | (~z))); }
  function yuFF(a, b, c, d, x, s, ac) { a = yuAddUnsigned(a, yuAddUnsigned(yuAddUnsigned(yuF(b, c, d), x), ac)); return yuAddUnsigned(yuRotateLeft(a, s), b); }
  function yuGG(a, b, c, d, x, s, ac) { a = yuAddUnsigned(a, yuAddUnsigned(yuAddUnsigned(yuG(b, c, d), x), ac)); return yuAddUnsigned(yuRotateLeft(a, s), b); }
  function yuHH(a, b, c, d, x, s, ac) { a = yuAddUnsigned(a, yuAddUnsigned(yuAddUnsigned(yuH(b, c, d), x), ac)); return yuAddUnsigned(yuRotateLeft(a, s), b); }
  function yuII(a, b, c, d, x, s, ac) { a = yuAddUnsigned(a, yuAddUnsigned(yuAddUnsigned(yuI(b, c, d), x), ac)); return yuAddUnsigned(yuRotateLeft(a, s), b); }
  function yuConvertToWordArray(s) {
    var lWordCount, lMessageLength = s.length, lNumberOfWords_temp1 = lMessageLength + 8;
    var lNumberOfWords_temp2 = (lNumberOfWords_temp1 - (lNumberOfWords_temp1 % 64)) / 64;
    var lNumberOfWords = (lNumberOfWords_temp2 + 1) * 16;
    var lWordArray = Array(lNumberOfWords - 1), lBytePosition = 0, lByteCount = 0;
    while (lByteCount < lMessageLength) {
      lWordCount = (lByteCount - (lByteCount % 4)) / 4;
      lBytePosition = (lByteCount % 4) * 8;
      lWordArray[lWordCount] = (lWordArray[lWordCount] | (s.charCodeAt(lByteCount) << lBytePosition));
      lByteCount++;
    }
    lWordCount = (lByteCount - (lByteCount % 4)) / 4;
    lBytePosition = (lByteCount % 4) * 8;
    lWordArray[lWordCount] = lWordArray[lWordCount] | (0x80 << lBytePosition);
    lWordArray[lNumberOfWords - 2] = lMessageLength << 3;
    lWordArray[lNumberOfWords - 1] = lMessageLength >>> 29;
    return lWordArray;
  }
  function yuWordToHex(lValue) {
    var out = '';
    for (var i = 0; i <= 3; i++) {
      var byte = (lValue >>> (i * 8)) & 255;
      out += ('0' + byte.toString(16)).slice(-2);
    }
    return out;
  }
  var x = yuConvertToWordArray(str);
  var a = 0x67452301, b = 0xEFCDAB89, c = 0x98BADCFE, d = 0x10325476;
  var S11 = 7, S12 = 12, S13 = 17, S14 = 22, S21 = 5, S22 = 9, S23 = 14, S24 = 20;
  var S31 = 4, S32 = 11, S33 = 16, S34 = 23, S41 = 6, S42 = 10, S43 = 15, S44 = 21;
  for (var k = 0; k < x.length; k += 16) {
    var AA = a, BB = b, CC = c, DD = d;
    a = yuFF(a, b, c, d, x[k + 0], S11, 0xD76AA478); d = yuFF(d, a, b, c, x[k + 1], S12, 0xE8C7B756);
    c = yuFF(c, d, a, b, x[k + 2], S13, 0x242070DB); b = yuFF(b, c, d, a, x[k + 3], S14, 0xC1BDCEEE);
    a = yuFF(a, b, c, d, x[k + 4], S11, 0xF57C0FAF); d = yuFF(d, a, b, c, x[k + 5], S12, 0x4787C62A);
    c = yuFF(c, d, a, b, x[k + 6], S13, 0xA8304613); b = yuFF(b, c, d, a, x[k + 7], S14, 0xFD469501);
    a = yuFF(a, b, c, d, x[k + 8], S11, 0x698098D8); d = yuFF(d, a, b, c, x[k + 9], S12, 0x8B44F7AF);
    c = yuFF(c, d, a, b, x[k + 10], S13, 0xFFFF5BB1); b = yuFF(b, c, d, a, x[k + 11], S14, 0x895CD7BE);
    a = yuFF(a, b, c, d, x[k + 12], S11, 0x6B901122); d = yuFF(d, a, b, c, x[k + 13], S12, 0xFD987193);
    c = yuFF(c, d, a, b, x[k + 14], S13, 0xA679438E); b = yuFF(b, c, d, a, x[k + 15], S14, 0x49B40821);
    a = yuGG(a, b, c, d, x[k + 1], S21, 0xF61E2562); d = yuGG(d, a, b, c, x[k + 6], S22, 0xC040B340);
    c = yuGG(c, d, a, b, x[k + 11], S23, 0x265E5A51); b = yuGG(b, c, d, a, x[k + 0], S24, 0xE9B6C7AA);
    a = yuGG(a, b, c, d, x[k + 5], S21, 0xD62F105D); d = yuGG(d, a, b, c, x[k + 10], S22, 0x02441453);
    c = yuGG(c, d, a, b, x[k + 15], S23, 0xD8A1E681); b = yuGG(b, c, d, a, x[k + 4], S24, 0xE7D3FBC8);
    a = yuGG(a, b, c, d, x[k + 9], S21, 0x21E1CDE6); d = yuGG(d, a, b, c, x[k + 14], S22, 0xC33707D6);
    c = yuGG(c, d, a, b, x[k + 3], S23, 0xF4D50D87); b = yuGG(b, c, d, a, x[k + 8], S24, 0x455A14ED);
    a = yuGG(a, b, c, d, x[k + 13], S21, 0xA9E3E905); d = yuGG(d, a, b, c, x[k + 2], S22, 0xFCEFA3F8);
    c = yuGG(c, d, a, b, x[k + 7], S23, 0x676F02D9); b = yuGG(b, c, d, a, x[k + 12], S24, 0x8D2A4C8A);
    a = yuHH(a, b, c, d, x[k + 5], S31, 0xFFFA3942); d = yuHH(d, a, b, c, x[k + 8], S32, 0x8771F681);
    c = yuHH(c, d, a, b, x[k + 11], S33, 0x6D9D6122); b = yuHH(b, c, d, a, x[k + 14], S34, 0xFDE5380C);
    a = yuHH(a, b, c, d, x[k + 1], S31, 0xA4BEEA44); d = yuHH(d, a, b, c, x[k + 4], S32, 0x4BDECFA9);
    c = yuHH(c, d, a, b, x[k + 7], S33, 0xF6BB4B60); b = yuHH(b, c, d, a, x[k + 10], S34, 0xBEBFBC70);
    a = yuHH(a, b, c, d, x[k + 13], S31, 0x289B7EC6); d = yuHH(d, a, b, c, x[k + 0], S32, 0xEAA127FA);
    c = yuHH(c, d, a, b, x[k + 3], S33, 0xD4EF3085); b = yuHH(b, c, d, a, x[k + 6], S34, 0x04881D05);
    a = yuHH(a, b, c, d, x[k + 9], S31, 0xD9D4D039); d = yuHH(d, a, b, c, x[k + 12], S32, 0xE6DB99E5);
    c = yuHH(c, d, a, b, x[k + 15], S33, 0x1FA27CF8); b = yuHH(b, c, d, a, x[k + 2], S34, 0xC4AC5665);
    a = yuII(a, b, c, d, x[k + 0], S41, 0xF4292244); d = yuII(d, a, b, c, x[k + 7], S42, 0x432AFF97);
    c = yuII(c, d, a, b, x[k + 14], S43, 0xAB9423A7); b = yuII(b, c, d, a, x[k + 5], S44, 0xFC93A039);
    a = yuII(a, b, c, d, x[k + 12], S41, 0x655B59C3); d = yuII(d, a, b, c, x[k + 3], S42, 0x8F0CCC92);
    c = yuII(c, d, a, b, x[k + 10], S43, 0xFFEFF47D); b = yuII(b, c, d, a, x[k + 1], S44, 0x85845DD1);
    a = yuII(a, b, c, d, x[k + 8], S41, 0x6FA87E4F); d = yuII(d, a, b, c, x[k + 15], S42, 0xFE2CE6E0);
    c = yuII(c, d, a, b, x[k + 6], S43, 0xA3014314); b = yuII(b, c, d, a, x[k + 13], S44, 0x4E0811A1);
    a = yuII(a, b, c, d, x[k + 4], S41, 0xF7537E82); d = yuII(d, a, b, c, x[k + 11], S42, 0xBD3AF235);
    c = yuII(c, d, a, b, x[k + 2], S43, 0x2AD7D2BB); b = yuII(b, c, d, a, x[k + 9], S44, 0xEB86D391);
    a = yuAddUnsigned(a, AA); b = yuAddUnsigned(b, BB); c = yuAddUnsigned(c, CC); d = yuAddUnsigned(d, DD);
  }
  return yuWordToHex(a) + yuWordToHex(b) + yuWordToHex(c) + yuWordToHex(d);
}

// ---------- 城市选择面板（模仿安居客官网城市选择页） ----------
var yuCityGroups = {
  '热门': ['北京','上海','广州','深圳','大连','杭州','成都','南京','天津','武汉','重庆','郑州'],
  'A': ['鞍山','安阳','安庆','安康','安顺'],
  'B': ['北京','保定','包头','滨州','宝鸡','本溪','北海','白城','百色'],
  'C': ['成都','重庆','长沙','常州','长春','沧州','承德','长治','朝阳','潮州'],
  'D': ['大连','东莞','德阳','大理','德州','东营','大庆','丹东','大同','达州'],
  'E': ['鄂尔多斯','恩施','鄂州'],
  'F': ['佛山','福州','阜阳','抚顺','阜新','抚州','防城港'],
  'G': ['广州','赣州','桂林','贵阳',' Glasgow'],
  'H': ['杭州','合肥','哈尔滨','海口','惠州','呼和浩特','邯郸','衡阳'],
  'J': ['济南','南京','镇江','九江','荆州','嘉兴','金华','吉林'],
  'K': ['昆明','昆山','开封','喀什'],
  'L': ['洛阳','兰州','柳州','丽江','临沂','连云港','泸州'],
  'N': ['南京','南昌','南宁','宁波','南通','南阳','内江'],
  'Q': ['青岛','泉州','秦皇岛','齐齐哈尔','衢州'],
  'S': ['上海','深圳','沈阳','石家庄','苏州','厦门','三亚','绍兴'],
  'T': ['天津','太原','唐山','威海','潍坊','温州','烟台'],
  'W': ['武汉','无锡','乌鲁木齐',' Wes','温州','芜湖','潍坊'],
  'X': ['西安','厦门','徐州','西宁','襄阳','新乡','咸阳'],
  'Y': ['扬州','烟台','银川','宜昌','榆林','盐城'],
  'Z': ['郑州','珠海','中山','舟山','遵义','张家口','株洲']
};
// 清理异常项
yuCityGroups['G'] = yuCityGroups['G'].filter(function(c){return c!==' Glasgow';});
yuCityGroups['W'] = yuCityGroups['W'].filter(function(c){return c!==' Wes';});

function yuOpenCityPanel() {
  var old = document.getElementById('yuCityPanel');
  if (old) old.remove();
  var html = '<div class="yu-city-panel" id="yuCityPanel">' +
    '<div class="yu-city-mask" onclick="yuCloseCityPanel()"></div>' +
    '<div class="yu-city-dialog">' +
      '<div class="yu-city-dialog-head"><h3>选择城市</h3><a href="javascript:;" onclick="yuCloseCityPanel()">×</a></div>' +
      '<div class="yu-city-search"><input type="text" id="yuCitySearch" placeholder="请输入城市名" oninput="yuFilterCity()"><button onclick="yuFilterCity()">搜索</button></div>' +
      '<div class="yu-city-body" id="yuCityBody">';
  html += '<div class="yu-city-hot"><strong>热门城市</strong><div>' + yuCityGroups['热门'].map(function(c){return '<a href="javascript:;" onclick="yuChooseCity(\''+c+'\')">'+c+'</a>';}).join('') + '</div></div>';
  Object.keys(yuCityGroups).forEach(function(k){
    if (k === '热门') return;
    html += '<div class="yu-city-letter"><strong>' + k + '</strong><div>' + yuCityGroups[k].map(function(c){return '<a href="javascript:;" onclick="yuChooseCity(\''+c+'\')">'+c+'</a>';}).join('') + '</div></div>';
  });
  html += '</div></div></div>';
  document.body.insertAdjacentHTML('beforeend', html);
}
function yuCloseCityPanel() { var p = document.getElementById('yuCityPanel'); if (p) p.remove(); }
function yuFilterCity() {
  var kw = document.getElementById('yuCitySearch').value.trim();
  var body = document.getElementById('yuCityBody');
  if (!kw) { yuOpenCityPanel(); return; }
  var all = [];
  Object.keys(yuCityGroups).forEach(function(k){ all = all.concat(yuCityGroups[k]); });
  var hit = all.filter(function(c){ return c.indexOf(kw) >= 0; });
  body.innerHTML = '<div class="yu-city-letter"><strong>搜索结果</strong><div>' +
    (hit.length ? hit.map(function(c){return '<a href="javascript:;" onclick="yuChooseCity(\''+c+'\')">'+c+'</a>';}).join('') : '<span style="color:#999">未找到相关城市</span>') + '</div></div>';
}
function yuChooseCity(city) {
  localStorage.setItem('yu_city', city);
  var btn = document.getElementById('yuCityBtn');
  if (btn) btn.innerHTML = city + ' <span style="font-size:10px">▾</span>';
  yuCloseCityPanel();
}
