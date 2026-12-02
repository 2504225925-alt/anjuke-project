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

// ---------- Canvas 粒子背景动画（动画 3） ----------
(function () {
  var canvas = document.getElementById('yuCanvas');
  var ctx = canvas.getContext('2d');
  var w, h, particles = [];
  function yuResize() {
    w = canvas.width = canvas.offsetWidth;
    h = canvas.height = canvas.offsetHeight;
  }
  yuResize();
  window.addEventListener('resize', yuResize);
  for (var i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * w, y: Math.random() * h,
      r: Math.random() * 2 + 1,
      vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4
    });
  }
  function yuDraw() {
    ctx.clearRect(0, 0, w, h);
    particles.forEach(function (p) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > w) p.vx *= -1;
      if (p.y < 0 || p.y > h) p.vy *= -1;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fill();
    });
    requestAnimationFrame(yuDraw);
  }
  yuDraw();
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
})();
