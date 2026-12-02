/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * 登录注册脚本：表单校验（JS 效果 6）、图形验证码、登录态保持
 */
yuRenderHeader('');
yuRenderFooter();

// ---------- 图形验证码（高阶功能：图形验证码） ----------
var yuCaptchaCode = '';
function yuDrawCaptcha() {
  var canvas = document.getElementById('yuCaptchaCanvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  ctx.fillStyle = '#f1f5f9'; ctx.fillRect(0, 0, 120, 43);
  var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  yuCaptchaCode = '';
  for (var i = 0; i < 4; i++) {
    var c = chars[Math.floor(Math.random() * chars.length)];
    yuCaptchaCode += c;
    ctx.font = 'bold 24px Arial';
    ctx.fillStyle = ['#2563eb', '#f97316', '#7c3aed', '#059669'][i];
    ctx.fillText(c, 16 + i * 26 + (Math.random() * 4 - 2), 30 + (Math.random() * 6 - 3));
  }
  for (var j = 0; j < 5; j++) {
    ctx.strokeStyle = 'rgba(0,0,0,.12)';
    ctx.beginPath(); ctx.moveTo(Math.random() * 120, Math.random() * 43);
    ctx.lineTo(Math.random() * 120, Math.random() * 43); ctx.stroke();
  }
}
var yuCapCanvas = document.getElementById('yuCaptchaCanvas');
if (yuCapCanvas) { yuDrawCaptcha(); yuCapCanvas.addEventListener('click', yuDrawCaptcha); }

// ---------- 登录 ----------
var yuLoginForm = document.getElementById('yuLoginForm');
if (yuLoginForm) {
  yuLoginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var username = document.getElementById('yuLoginUser').value.trim();
    var pwd = document.getElementById('yuLoginPwd').value;
    var cap = document.getElementById('yuCaptchaInput').value.trim().toUpperCase();
    var ok = true;
    document.getElementById('yuUserErr').textContent = '';
    document.getElementById('yuPwdErr').textContent = '';
    document.getElementById('yuCapErr').textContent = '';
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(username)) { document.getElementById('yuUserErr').textContent = '用户名需为3-16位字母、数字或下划线'; ok = false; }
    if (pwd.length < 6 || pwd.length > 20) { document.getElementById('yuPwdErr').textContent = '密码长度需为6-20位'; ok = false; }
    if (cap !== yuCaptchaCode) { document.getElementById('yuCapErr').textContent = '验证码错误，请重新输入'; yuDrawCaptcha(); ok = false; }
    if (!ok) return;
    var res = await yuApi.login(username, pwd);
    if (res.code !== 0) { yuToast(res.message); yuDrawCaptcha(); return; }
    yuSetToken(res.data.token, res.data.user);
    yuToast('登录成功，欢迎回来！');
    setTimeout(function () { location.href = 'index.html'; }, 600);
  });
}

// ---------- 注册 ----------
var yuRegForm = document.getElementById('yuRegisterForm');
if (yuRegForm) {
 yuRegForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var u = document.getElementById('yuRegUser').value.trim();
    var nick = document.getElementById('yuRegNick').value.trim();
    var p = document.getElementById('yuRegPwd').value;
    var p2 = document.getElementById('yuRegPwd2').value;
    var email = document.getElementById('yuRegEmail').value.trim();
    var phone = document.getElementById('yuRegPhone').value.trim();
    function setErr(id, msg) { document.getElementById(id).textContent = msg; }
    ['yuRegUserErr','yuRegPwdErr','yuRegPwd2Err','yuRegEmailErr','yuRegPhoneErr'].forEach(function (id) { setErr(id, ''); });
    var ok = true;
    if (!/^[a-zA-Z0-9_]{3,16}$/.test(u)) { setErr('yuRegUserErr', '用户名需为3-16位字母、数字或下划线'); ok = false; }
    if (p.length < 6 || p.length > 20) { setErr('yuRegPwdErr', '密码长度需为6-20位'); ok = false; }
    if (p !== p2) { setErr('yuRegPwd2Err', '两次输入的密码不一致'); ok = false; }
    if (!/^[\w.-]+@[\w.-]+\.\w+$/.test(email)) { setErr('yuRegEmailErr', '邮箱格式不正确'); ok = false; }
    if (!/^1[3-9]\d{9}$/.test(phone)) { setErr('yuRegPhoneErr', '请输入11位有效手机号'); ok = false; }
    if (!ok) return;
    var res = await yuApi.register({ username: u, password: p, nickname: nick, email: email, phone: phone });
    if (res.code !== 0) { setErr('yuRegUserErr', res.message); return; }
    yuToast('注册成功，请登录');
    setTimeout(function () { location.href = 'login.html'; }, 700);
  });
}
