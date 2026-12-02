/*
 * 姓名：于桐彬  学号：24003150115  时间：2026年12月
 * AI 智能找房助手：大模型调用（LLM）与本地智能匹配降级方案
 *
 * LLM 调用说明：
 * 项目预留 yuLLMConfig 配置，填入阿里云/火山引擎等平台申请的 API Key 与地址后，
 * yuAskLLM() 通过 fetch 调用大模型，解析用户意图（预算、区域、户型），
 * 再调用本站房源接口返回推荐结果。API Key 不暴露在前端仓库中，
 * 实际部署时应通过后端代理转发。受免费额度限制，默认使用本地规则引擎（yuLocalMatch）保证功能可运行。
 */
var yuLLMConfig = {
  enabled: false,
  endpoint: 'https://your-llm-api.example.com/v1/chat/completions',
  model: 'qwen-plus',
  apiKey: '' // 由使用者在部署环境自行配置，不写入仓库
};

yuRenderHeader('AI 找房');
yuRenderFooter();

var yuMessagesBox = document.getElementById('yuMessages');
function yuAddMsg(role, html) {
  var div = document.createElement('div');
  div.className = 'yu-msg ' + (role === 'user' ? 'user' : 'bot');
  div.innerHTML = '<div class="yu-msg-avatar">' + (role === 'user' ? '我' : 'AI') + '</div><div class="yu-msg-content">' + html + '</div>';
  yuMessagesBox.appendChild(div);
  yuMessagesBox.scrollTop = yuMessagesBox.scrollHeight;
}
yuAddMsg('bot', '你好！我是安居客 AI 找房助手。告诉我你的预算、区域和户型需求，我会为你推荐合适的房源。');

// 本地规则引擎（LLM 降级方案）：解析自然语言意图
function yuLocalMatch(text) {
  var districts = ['沈河区', '和平区', '皇姑区', '铁西区', '浑南区', '于洪区'];
  var district = districts.find(function (d) { return text.indexOf(d) >= 0; }) || '';
  var layouts = ['一居', '两居', '三居', '四居'];
  var layoutMap = { '一居': '1室1厅', '两居': '2室1厅', '三居': '3室2厅', '四居': '4室2厅' };
  var layout = '';
  layouts.forEach(function (l) { if (text.indexOf(l) >= 0) layout = layoutMap[l]; });
  if (text.indexOf('小户型') >= 0) layout = '1室1厅';
  if (text.indexOf('两室') >= 0) layout = '2室1厅';
  if (text.indexOf('三室') >= 0) layout = '3室2厅';
  var maxPrice = 0;
  var m = text.match(/(\d+)\s*万(以内|以下|左右)?/);
  if (m) maxPrice = Number(m[1]);
  else if (text.indexOf('100万以下') >= 0) maxPrice = 100;
  return { district: district, layout: layout, maxPrice: maxPrice, kw: text.indexOf('地铁') >= 0 ? '地铁' : (text.indexOf('学区') >= 0 ? '学区' : '') };
}

// 大模型调用（预留接口，可接入真实 LLM）
async function yuAskLLM(text) {
  if (!yuLLMConfig.enabled || !yuLLMConfig.apiKey) return null;
  try {
    var res = await fetch(yuLLMConfig.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + yuLLMConfig.apiKey },
      body: JSON.stringify({ model: yuLLMConfig.model, messages: [
        { role: 'system', content: '你是房产助手，从用户描述中提取 district、layout、maxPrice 三个字段，只返回 JSON。' },
        { role: 'user', content: text }
      ] })
    });
    var data = await res.json();
    return JSON.parse(data.choices[0].message.content);
  } catch (e) { return null; }
}

async function yuSend(text) {
  text = (text || document.getElementById('yuAiInput').value).trim();
  if (!text) return;
  document.getElementById('yuAiInput').value = '';
  yuAddMsg('user', text);
  yuAddMsg('bot', '正在分析你的需求，为你匹配房源…');

  var intent = await yuAskLLM(text) || yuLocalMatch(text);
  var params = { page: 1, size: 4, district: intent.district, layout: intent.layout, kw: intent.kw || '' };
  if (intent.maxPrice) params.maxPrice = String(intent.maxPrice);
  var res = await yuApi.getHouses(params);
  var list = res.data.list;
  var typing = yuMessagesBox.lastElementChild.querySelector('.yu-msg-content');
  if (!list.length) {
    typing.innerHTML = '抱歉，暂时没有完全匹配的房源。你可以放宽预算或换一个区域试试。';
    return;
  }
  var conds = [];
  if (intent.district) conds.push(intent.district);
  if (intent.layout) conds.push(intent.layout);
  if (intent.maxPrice) conds.push(intent.maxPrice + '万以内');
  typing.innerHTML = '根据你的需求' + (conds.length ? '（' + conds.join('、') + '）' : '') + '，为你找到 <strong>' + res.data.total + '</strong> 套房源，推荐以下几套：<br>' +
    list.map(function (h) {
      return '<div style="margin-top:10px;padding:10px;background:#f8fafc;border-radius:6px;border-left:3px solid #2563eb">' +
        '<a href="detail.html?id=' + h.id + '" style="font-weight:600;color:#2563eb">' + h.title + '</a><br>' +
        '<span style="font-size:12px;color:#6b7280">' + h.district + ' · ' + h.layout + ' · ' + h.area + '㎡</span> · <strong style="color:#f97316">' + h.price + '万</strong></div>';
    }).join('');
}
document.getElementById('yuAiSend').addEventListener('click', function () { yuSend(); });
document.getElementById('yuAiInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') yuSend(); });
document.querySelectorAll('#yuQuick button').forEach(function (b) {
  b.addEventListener('click', function () { yuSend(b.dataset.q); });
});
