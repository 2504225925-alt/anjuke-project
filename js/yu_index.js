/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 首页脚本：轮播图、Canvas 粒子动画、房源渲染、搜索
 */
yuRenderHeader('首页');
yuRenderFooter();

// ---------- 轮播图（JS 效果 1 + animation 动画） ----------
(function () {
  var slides = document.querySelectorAll('.yu-slide');
  var dotsBox = document.getElementById('yuDots');
  var current = 0, timer;
  slides.forEach(function (_, i) {
    var d = document.createElement('div');
    d.className = 'yu-slide-dot' + (i === 0 ? ' active' : '');
    d.addEventListener('click', function () { yuGoSlide(i); });
    dotsBox.appendChild(d);
  });
  function yuGoSlide(i) {
    slides[current].classList.remove('active');
    dotsBox.children[current].classList.remove('active');
    current = i;
    slides[current].classList.add('active');
    dotsBox.children[current].classList.add('active');
  }
  function yuNext() { yuGoSlide((current + 1) % slides.length); }
  timer = setInterval(yuNext, 3500);
  document.getElementById('yuSlideWrap').addEventListener('mouseenter', function () { clearInterval(timer); });
  document.getElementById('yuSlideWrap').addEventListener('mouseleave', function () { timer = setInterval(yuNext, 3500); });
})();

// ---------- 搜索与热门关键词 ----------
document.getElementById('yuSearchForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var kw = document.getElementById('yuKeyword').value.trim();
  var district = document.getElementById('yuHeroDistrict').value;
  var params = new URLSearchParams();
  if (kw) params.set('kw', kw);
  if (district) params.set('district', district);
  location.href = 'search.html?' + params.toString();
});
document.querySelectorAll('[data-kw]').forEach(function (a) {
  a.addEventListener('click', function () { location.href = 'search.html?kw=' + encodeURIComponent(a.dataset.kw); });
});

// ---------- 加载房源数据（JS 效果：fetch 数据驱动） ----------
(async function () {
  var res = await yuApi.getHouses({ page: 1, size: 8, sort: 'newest' });
  var box = document.getElementById('yuRecommend');
  if (res.code === 0) box.innerHTML = res.data.list.map(yuRenderCard).join('');
  var res2 = await yuApi.getHouses({ page: 1, size: 4, sort: 'priceDesc' });
  document.getElementById('yuDistrictHouses').innerHTML = res2.data.list.map(yuRenderCard).join('');

  // 精选小区（真实照片 + 均价，参照官网）
  var communities = [
    ['美林园', '甘井子 美林园 2003年竣工', '8347元/㎡', 1],
    ['福佳新城', '甘井子 前关 2018年竣工', '7303元/㎡', 2],
    ['万科魅力之城', '甘井子 革镇堡 2009年竣工', '10605元/㎡', 3],
    ['华发新城', '旅顺口 世界和平公园 2012年竣工', '6221元/㎡', 4],
    ['侯一小区', '沙河口 侯家沟 1992年竣工', '9696元/㎡', 5],
    ['景源名郡', '庄河 南城区 2009年竣工', '5313元/㎡', 6],
    ['海湾城', '开发区 滨海路 2017年竣工', '11672元/㎡', 7],
    ['杏花碧浪园', '中山 老虎滩 2002年竣工', '13082元/㎡', 8]
  ];
  var cbox = document.getElementById('yuCommunities');
  if (cbox) cbox.innerHTML = communities.map(function (c) {
    return '<a class="yu-community" href="list.html?kw=' + encodeURIComponent(c[0]) + '">' +
      '<img src="images/real_house' + c[3] + '.jpg" alt="' + c[0] + '">' +
      '<div class="yu-community-info"><h4>' + c[0] + '</h4><p>' + c[1] + '</p><span>' + c[2] + '</span></div></a>';
  }).join('');

  // 热点追踪（带图资讯列表）
  var news = [
    ['推窗即山海，一席藏风华 亿海圣居', '高新芯山海相依，建面约130-173㎡宽境空间', 9],
    ['东港地铁口精装现房 绿城桂语朝阳', '建面约42-58㎡ LOFT公寓，地铁上盖精品房源', 10]
  ];
  var nbox = document.getElementById('yuNews');
  if (nbox) nbox.innerHTML = news.map(function (n) {
    return '<a class="yu-news" href="list.html"><img src="images/real_house' + n[2] + '.jpg" alt="资讯"><div><h4>' + n[0] + '</h4><p>' + n[1] + '</p></div></a>';
  }).join('');

  // 实地探盘
  var field = [
    ['东港地铁口 精装现房 绿城桂语朝阳', '建面约42-58㎡ LOFT & 双钥匙，地铁上盖精品房源', 5],
    ['听澜心动生活季 中海听澜', '中心城区稀缺房源，建面约89-120㎡', 6]
  ];
  var fbox = document.getElementById('yuFieldNews');
  if (fbox) fbox.innerHTML = field.map(function (n) {
    return '<a class="yu-news" href="list.html"><img src="images/real_house' + n[2] + '.jpg" alt="探盘"><div><h4>' + n[0] + '</h4><p>' + n[1] + '</p></div></a>';
  }).join('');

  // 新房动态
  var dynamics = [
    '嘉亿欣名筑 后排海景9800元/㎡',
    '融创海逸长洲 82-140m²',
    '绿城湖畔和庐 均价7000元/平',
    '秀月麒林杏樾府 在售20余套 165平',
    '万科澳舍 销售体验中心 已开放',
    '维多利亚公馆',
    '雅塞庭现房在售 79m²-177m²'
  ];
  var dbox = document.getElementById('yuNewDynamic');
  if (dbox) dbox.innerHTML = dynamics.map(function (d) {
    return '<a href="list.html?sort=newest">' + d + '</a>';
  }).join('');
})();

// ---------- 热门导购轮播 ----------
(function () {
  var box = document.getElementById('yuGuideMain');
  if (!box) return;
  var items = box.querySelectorAll('.yu-guide-main-item');
  var idx = 0;
  setInterval(function () {
    items[idx].classList.remove('active');
    idx = (idx + 1) % items.length;
    items[idx].classList.add('active');
  }, 4000);
})();


// ---------- Canvas 装饰动画（动画类型3：缓慢漂浮的光点） ----------
(function () {
  var cv = document.getElementById('yuDecorCanvas');
  if (!cv) return;
  var ctx = cv.getContext('2d');
  cv.width = 260; cv.height = 200;
  var pts = [];
  for (var i = 0; i < 26; i++) {
    pts.push({
      x: Math.random() * cv.width,
      y: Math.random() * cv.height,
      r: 1 + Math.random() * 2,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -0.2 - Math.random() * 0.4,
      a: 0.2 + Math.random() * 0.5
    });
  }
  function draw() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    pts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -5) { p.y = cv.height + 5; p.x = Math.random() * cv.width; }
      if (p.x < -5) p.x = cv.width + 5;
      if (p.x > cv.width + 5) p.x = -5;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0,167,80,' + p.a + ')';
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();
