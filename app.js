const DATA = window.REPORT_DATA;
const $ = (selector, root = document) => root.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num = value => Number(value).toLocaleString('zh-CN');
const sheet = (book, index) => Object.values(DATA.workbooks[book])[index].slice(1);
const table = index => DATA.tables[index].slice(1);
const pct = value => parseFloat(value);

function figure(id, title, deck, body, source, note, extra = '') {
  return `<figure class="chart" id="figure-${id}" aria-labelledby="fig-title-${id}">
    <figcaption class="chart-header"><span class="chart-number">图 ${id.replace('-', '—')}</span><h3 id="fig-title-${id}">${title}</h3><p class="chart-deck">${deck}</p></figcaption>
    <div class="chart-body">${body}</div>
    <div class="chart-footer"><p><strong>来源</strong> ${source}</p><details><summary>统计口径与说明</summary><p>${note}</p>${extra}</details></div>
  </figure>`;
}

function barRows(items, maximum, options = {}) {
  return `<div class="simple-bars">${items.map(item => `<div class="bar-row ${options.orange ? 'orange' : ''}"><span>${esc(item.label)}</span><div class="track"><div class="fill" style="width:${Math.min(100, Number(item.value) / maximum * 100)}%"></div></div><span class="value">${esc(item.display ?? num(item.value))}</span></div>`).join('')}</div>`;
}

function chart11() {
  const counts = sheet('图1-1', 0);
  const comparison = sheet('图1-1', 1);
  const waffle = row => {
    const values = [Number(row.B), Number(row.C), Number(row.D)];
    return `<div class="waffle-group"><p class="chart-subtitle">${esc(row.A)}</p><span class="small-label">${num(row.E)} 个在售配置</span><div class="waffle-grid" role="img" aria-label="${esc(row.A)}：不足400公里${values[0]}个，400至499公里${values[1]}个，500公里及以上${values[2]}个">${values.flatMap((count, i) => Array(count).fill(`<span class="${['','mid','high'][i]}"></span>`)).join('')}</div><div class="waffle-summary num">${num(values[1] + values[2])} / ${row.E} 达到400公里</div><span class="small-label">占该组配置的 ${Math.round(Number(row.F) * 100)}%</span></div>`;
  };
  const pairs = [];
  for (let i = 0; i < comparison.length; i += 2) pairs.push([comparison[i], comparison[i + 1]]);
  const pairValue = row => row && row.D ? `${num(row.E)}公里 / ${(Number(row.D)/10000).toFixed(2)}万` : '尚未上市';
  const body = `<div class="legend"><span><i></i>不足400公里</span><span><i class="mid"></i>400至499公里</span><span><i class="high"></i>500公里及以上</span></div><div class="waffle-wrap">${counts.map(waffle).join('')}</div>
    <h4 class="chart-subtitle" style="margin-top:28px">同样不到8万元，六个车系能选到多长续航？</h4><div class="table-scroll"><table class="data-table"><thead><tr><th scope="col">车系</th><th scope="col">1月31日</th><th scope="col">11月24日</th></tr></thead><tbody>${pairs.map(([a,b]) => `<tr><td>${esc(a.A)}</td><td>${pairValue(a)}</td><td>${pairValue(b)}</td></tr>`).join('')}</tbody></table></div>`;
  return figure('1-1', '8万元以下的在售纯电车样本中，新上市版本有四成标称续航达400公里', '每格代表一款配置。样本为2026年11月24日仍在售、整车指导价低于8万元的纯电乘用车。', body,
    '汽车之家车型库及配置表、厂商指导价与公开上市资料，作者整理。',
    '共105款有效配置，按配置编号去重；按上市月份分组，年内已退市的版本未纳入。400公里以上的比例以组内配置数计算，并非销量加权。六车系比较选取各时点预算内续航最长的版本，插混车只计用电里程。统计时间：2026年11月24日。');
}

function slope(label, start, end, unit, color = 'teal', subtitle = '') {
  const c = color === 'orange' ? '#b85b2e' : '#147d78';
  return `<div class="slope-row"><p class="slope-row-name">${esc(label)} <span class="small-label">${esc(subtitle)}</span></p><div class="slope-layout ${color}"><strong class="num">${start}</strong><svg viewBox="0 0 250 24" preserveAspectRatio="none" aria-hidden="true"><line x1="4" y1="${color==='orange'?5:19}" x2="246" y2="${color==='orange'?19:5}" stroke="${c}" stroke-width="2.5"/><circle cx="4" cy="${color==='orange'?5:19}" r="4" fill="${c}"/><circle cx="246" cy="${color==='orange'?19:5}" r="4" fill="${c}"/></svg><strong class="end num">${end}</strong></div></div>`;
}

function chart12() {
  const batteries = sheet('图1-2', 0);
  const offers = sheet('图1-2', 1);
  const body = `<div class="chart-grid-2"><div><h4 class="chart-subtitle" style="color:var(--teal)">同价能选到更大电池</h4><p class="small-label">固定指导价 · 电池能量（千瓦时）</p><div class="slope-dates"><span>1月31日</span><span>11月24日</span></div>${slope('极狐 T1', batteries[2].E, batteries[3].E, '千瓦时', 'teal', '7.78万元')}${slope('宏光 MINIEV', batteries[0].E, batteries[1].E, '千瓦时', 'teal', '4.98万元')}<p class="small-label">同一车系、不同配置；仅比较动力电池能量。</p></div>
    <div><h4 class="chart-subtitle" style="color:var(--orange)">同款车需要付更少钱</h4><p class="small-label">Model 3 活动后车价（万元）</p><div class="slope-dates"><span>10月15日</span><span>11月24日</span></div>${slope('长续航全轮驱动', offers[4].F, offers[5].F, '万元', 'orange')}${slope('长续航后轮驱动', offers[2].F, offers[3].F, '万元', 'orange')}${slope('后轮驱动', offers[0].F, offers[1].F, '万元', 'orange')}<p class="small-label">三个版本的尾款立减均由0.5万元增至1万元。</p></div></div>`;
  return figure('1-2', '同样的预算能选到更大的电池，同款同配置的车也因优惠加大而降价', '左图固定指导价比较电池容量；右图固定车型版本比较扣除尾款立减后的车价。', body,
    '上汽通用五菱官网、汽车之家车型配置表、特斯拉中国活动条款及上市价格表。',
    '左图在同一车系内按相同指导价配对，共2组、4个版本，不代表同款配置升级。右图跟踪2026年10月上市的Model 3三个版本，共6条价格记录。活动后车价＝指导价－适用尾款立减；不含选装、保险、金融权益和税费。观察时间截至2026年11月24日。');
}

function chart13() {
  const paths = sheet('图1-3', 0).filter(r => r.B.includes('图中'));
  const coords = sheet('图1-3', 1);
  const x = v => 72 + Number(v) / 6000 * 594, y = v => 250 - Number(v) / 10000 * 192;
  const line = coords.map((r,i) => `${i?'L':'M'}${x(r.A)},${y(r.B)}`).join(' ');
  const exampleX = x(2000), exampleY = y(5076);
  const body = `<div class="chart-grid-2"><div><h4 class="chart-subtitle">先算新车支出，再扣旧车所得</h4><div class="scenario-cards">${paths.map(r => `<div class="scenario-card"><span>${esc(r.A)}</span><strong>${num(r.F)}元</strong><em>未扣旧车所得</em></div>`).join('')}</div><p class="small-label">以上均假设获得厂家3000元优惠，并符合相应国补申领条件。旧车出售或报废所得另算。</p></div><div><h4 class="chart-subtitle">报废与出售，哪条路更省？</h4><svg class="chart-svg" viewBox="0 0 720 300" role="img" aria-label="旧车回收价与出售报价的持平线。报废回收报价2000元时，旧车卖价超过5076元，出售旧车更省。"><rect x="72" y="58" width="594" height="192" fill="#e3f2ee"/><path d="M72,250 L666,250 L666,76 L72,191 Z" fill="#f3e3d7"/>${[0,2000,4000,6000].map(v=>`<line class="axis" x1="${x(v)}" y1="250" x2="${x(v)}" y2="255"/><text x="${x(v)}" y="273" text-anchor="middle">${num(v)}</text>`).join('')}${[0,5000,10000].map(v=>`<line class="axis" x1="67" y1="${y(v)}" x2="72" y2="${y(v)}"/><text x="59" y="${y(v)+4}" text-anchor="end">${num(v)}</text>`).join('')}<path d="${line}" fill="none" stroke="#193039" stroke-width="3"/><line x1="${exampleX}" y1="250" x2="${exampleX}" y2="${exampleY}" stroke="#718b8b" stroke-dasharray="4 4"/><circle cx="${exampleX}" cy="${exampleY}" r="5" fill="#193039"/><text x="${exampleX+8}" y="${exampleY-9}" fill="#193039">卖价 5,076元</text><text x="400" y="105" fill="#0f605d">卖旧换购支出更低</text><text x="420" y="217" fill="#b85b2e">报废换购支出更低</text><text x="390" y="297" text-anchor="middle">旧车报废回收报价（元）</text></svg><p class="small-label">示例：回收报价2000元时，旧车能卖过5076元，出售就更划算。</p></div></div>`;
  return figure('1-3', '报废换新的补贴更高，卖车换新也可能花得更少', '第三代秦 PLUS DM-i 140KM 领先型，按上海2026年11月24日政策及厂家优惠情景测算。', body,
    '财政部、商务部等八部门2026年汽车以旧换新实施细则、上海政策、车型及厂家优惠资料。',
    '图中假设厂家3000元优惠在发票内直接抵价；2026年购置税按减半征收测算。首次购车为80,303元，出售旧车换购为74,151元，报废旧车换购为71,075元，均未扣旧车处置所得。两种换购的未扣所得支出相差3076元，因此出售报价超过报废回收报价3076元时，卖车换购更省。补贴资格、时效及当地名额须以实际申领结果为准。');
}

function rankingPanel(rows, title, colName, colValue) {
  return `<div class="rank-panel"><h4>${title}</h4>${rows.map(row => `<div class="rank-row" title="${esc(row[colName])} ${esc(row[colValue])}"><span>${esc(row[colName])}</span><i style="width:${pct(row[colValue])}%"></i><b>${esc(row[colValue])}</b></div>`).join('')}</div>`;
}

function chart21() {
  const electric = table(99), plug = table(101);
  const body = `<div class="rankings">${rankingPanel(electric,'纯电 · 1年车龄',1,2)}${rankingPanel(electric,'纯电 · 3年车龄',3,4)}${rankingPanel(plug,'插混（含增程）· 1年车龄',1,2)}${rankingPanel(plug,'插混（含增程）· 3年车龄',3,4)}</div>`;
  return figure('2-1', '上榜新能源汽车的三年保值率多在四至六成', '2026年9月 · 每组15款车型，条长表示保值率。', body,
    '中国汽车流通协会、精真估《2026年9月中国汽车保值率研究报告》，作者整理。',
    '保值率＝二手车交易价格÷新车厂商指导价×100%。完整展示报告所列四组主要车型榜单，共60个榜单名次。不同车龄榜单并非同一批车辆的连续追踪；榜单车型不代表整个行业平均水平。增程式车型归入插电混动。');
}

function priceGraph(focus = false) {
  const records = table(107).map(r => { const [year,month,day] = r[0].split('/').map(Number); return {date:new Date(Date.UTC(year,month-1,day)), price:Number(r[1]), label:r[0]}; });
  const points = focus ? records.filter(r => r.date >= new Date('2022-03-15T00:00:00Z') && r.date <= new Date('2023-05-02T00:00:00Z')) : records;
  const from = focus ? new Date('2022-03-15T00:00:00Z') : records[0].date;
  const to = focus ? new Date('2023-03-15T00:00:00Z') : records.at(-1).date;
  const min = focus ? 22 : 22, max = focus ? 29 : 33;
  const w=760,h=355,left=58,right=20,top=25,bottom=52;
  const X = date => left+(date-from)/(to-from)*(w-left-right);
  const Y = value => top+(max-value)/(max-min)*(h-top-bottom);
  const visible = points.filter(r => r.date <= to);
  if (focus) visible.push({date:to,price:22.99,label:'2023/3/15（推定）'});
  let d = `M${X(visible[0].date)},${Y(visible[0].price)}`;
  visible.slice(1).forEach(r => { d += ` H${X(r.date)} V${Y(r.price)}`; });
  const tickYears = focus ? [new Date('2022-03-15T00:00:00Z'),new Date('2022-10-24T00:00:00Z'),to] : [2020,2021,2022,2023,2024].map(y=>new Date(`${y}-01-01T00:00:00Z`));
  const highlights = visible.filter(r => ['2022/3/15','2022/10/24','2023/1/6'].includes(r.label));
  return `<svg class="chart-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="国产Model 3基础后轮驱动版公开售价，${focus?'2022年3月27.99万元，2022年10月26.59万元，2023年1月22.99万元':'2020年1月至2024年4月的价格变化'}。"><rect x="${left}" y="${top}" width="${w-left-right}" height="${h-top-bottom}" fill="#f8faf9"/>${[22,24,26,28,30,32].filter(v=>v<=max).map(v=>`<line class="axis" x1="${left}" y1="${Y(v)}" x2="${w-right}" y2="${Y(v)}"/><text x="${left-10}" y="${Y(v)+4}" text-anchor="end">${v}</text>`).join('')}${tickYears.filter(v=>v>=from&&v<=to).map(v=>`<text x="${X(v)}" y="${h-18}" text-anchor="middle">${focus?`${v.getUTCFullYear()}.${v.getUTCMonth()+1}`:v.getUTCFullYear()}</text>`).join('')}<path d="${d}" fill="none" stroke="#147d78" stroke-width="3" stroke-linejoin="round"/>${visible.slice(0,-1).map(r=>`<circle cx="${X(r.date)}" cy="${Y(r.price)}" r="2.5" fill="white" stroke="#147d78" stroke-width="1.5"><title>${r.label}：${r.price}万元</title></circle>`).join('')}${highlights.map((r,i)=>`<circle cx="${X(r.date)}" cy="${Y(r.price)}" r="5" fill="#b85b2e"/><text x="${X(r.date)+(i===0?6:-8)}" y="${Y(r.price)+(i===0?-11:23)}" text-anchor="${i===0?'start':'end'}" style="fill:#a54e24;font-weight:800">${r.price.toFixed(2)}</text>`).join('')}<text x="${left}" y="16">公开售价（万元）</text></svg>`;
}

function chart22() {
  const body = `<div class="toggle" role="group" aria-label="选择价格图时间范围"><button type="button" data-price-view="full" aria-pressed="true">完整走势</button><button type="button" data-price-view="focus" aria-pressed="false">放大 2022—2023 年</button></div><div id="price-graph">${priceGraph(false)}</div><p class="small-label">2022年3月27.99万元 → 2022年10月26.59万元 → 2023年1月22.99万元，前后相差5万元。</p>`;
  return figure('2-2', '国产 Model 3 后驱版，一年内两次降价共5万元', '2020年1月—2024年4月 · 点按切换可查看2022—2023年的价格变化。', body,
    '特斯拉中国公开报价、华兴证券、海通国际、国金证券及信达证券研究报告，作者整理。',
    '统一选取国产Model 3基础后轮驱动版，包含早期标准续航版和2023年后轮驱动焕新版。2023年3月15日的22.99万元依据前后调价记录推定，不是当日直接采集。车型配置和补贴政策可能变化；标价差不等于车主实际成交差，也不等于二手车贬值损失。');
}

function chart23() {
  const cases = [
    {label:'谷时家充',value:606,display:'606元 · 0.331元/度'},
    {label:'峰时家充',value:1173,display:'1,173元 · 0.641元/度'},
    {label:'公共充电',value:2013,display:'2,013元 · 1.10元/度'}
  ];
  const body = `${barRows(cases,2013)}<p class="small-label">同一辆车、同样每年行驶15,000公里，公共充电比谷时家充多约1,407元。</p>`;
  return figure('2-3', '公共充电比谷时家充，一年多约1,400元', '上海情景测算 · 比亚迪元PLUS 430公里版 · 年行驶1.5万公里 · 百公里电耗12.2度。', body,
    '上海市居民小区充电桩分时电价政策、上海市发改委公共充电设施收费资料；作者测算。',
    '三种情景都按年耗电1830度计算，假定全年只使用相应充电方式。谷时家充0.331元/度、峰时家充0.641元/度、公共充电综合均价1.10元/度。未计充电损耗、停车费、家充桩安装费和实际驾驶差异。所选车型年款与12.2度/百公里电耗对应关系，原稿标注为待核。');
}

function chart24() {
  const body = `<p class="chart-subtitle">累计行驶 <span class="num">58,329</span> 公里</p><div class="split-track" role="img" aria-label="纯电行驶占65%，燃油行驶占35%"><div style="width:65%;background:#147d78">纯电 65%</div><div style="width:35%;background:#c4dfd5">燃油 35%</div></div><h4 class="chart-subtitle" style="margin-top:27px">能够查到的单项支出</h4>${barRows([{label:'充电（估算）',value:12990,display:'约12,990元'},{label:'加油（估算）',value:18000,display:'约18,000元'},{label:'保险（一年）',value:7403.76,display:'7,403.76元'},{label:'事故维修自付',value:9000,display:'约9,000元'}],20000)}<p class="small-label">按上述记录相加约47,394元，即约4.7万元。购车款不计入用车期间支出；另一笔事故维修由保险及优惠覆盖，车主实付为0元。</p>`;
  return figure('2-4', '这辆理想L6开了近6万公里，充电加油约3.1万元', '一位理想L6 Pro车主的847天用车记录。', body,
    '车主车辆App、保单、维修记录及采访。',
    '纯电／燃油里程占比来自车主App。快充202次、慢充231次，按单次30元估算为12,990元；加油按单次450元估算为18,000元。保险为一个年度的交强险950元与商业险6453.76元。维修只计车主实付约9000元，不将全部工单金额重复计入。各项时间范围并不完全一致，不能据此推算标准年度持有成本。');
}

function chart31() {
  const categories = ['停产或经营受阻','品牌业务整合','听证或预重整','受理或合并重整','重整计划获批','法院受理清算','法院宣告破产'];
  const years = ['2022','2023','2024','2025','2026'];
  const counts = {};
  DATA.bankruptcies.forEach(record => {
    const key = record['图表行'] + '|' + record['年份'];
    (counts[key] ??= new Set()).add(record['品牌或项目']);
  });
  const matrix = `<div class="matrix" role="table" aria-label="2022至2026年新能源车企公开事件数量，按同一品牌同一年同类事件去重"><div class="head" role="columnheader">涉及品牌数</div>${years.map(y=>`<div class="head" role="columnheader">${y}</div>`).join('')}${categories.map(cat=>`<div class="row-label" role="rowheader">${cat}</div>${years.map(year=>{const value=counts[cat+'|'+year]?.size||0;return `<div class="cell ${value?'active':''}" role="cell" style="background:${value?`rgba(35,150,120,${.07+value*.055})`:'#f2f6f4'}">${value||'—'}</div>`}).join('')}`).join('')}</div>`;
  const spans = {};
  DATA.bankruptcies.filter(r => r['时长对照起止']).forEach(r => (spans[r['品牌或项目']] ??= {})[r['时长对照起止']] = r['日期或观察期']);
  const start = new Date('2023-10-01T00:00:00Z').getTime(), end = new Date('2026-10-01T00:00:00Z').getTime();
  const intervals = Object.entries(spans).filter(([,s])=>s['起']&&s['止']).map(([brand,s])=>({brand,from:new Date(s['起']+'T00:00:00Z').getTime(),to:new Date(s['止']+'T00:00:00Z').getTime()}));
  const intervalHtml = `<div class="slope-dates" style="margin:10px 65px 8px 110px"><span>2023.10</span><span>2024</span><span>2025</span><span>2026</span></div>${intervals.map(d=>{const left=(d.from-start)/(end-start)*100;const width=(d.to-d.from)/(end-start)*100;const days=Math.round((d.to-d.from)/86400000);return `<div class="interval-row"><strong>${esc(d.brand)}</strong><div class="interval-line"><i style="left:${left}%;width:${width}%"></i></div><b class="num">${num(days)}天</b></div>`}).join('')}`;
  const body = `<h4 class="chart-subtitle">连续五年，均有车企进入破产清算或重整程序</h4>${matrix}<div class="rank-divider"></div><h4 class="chart-subtitle">从受理重整到计划获批</h4>${intervalHtml}`;
  return figure('3-1', '连续五年，均有车企进入破产重整或清算程序', '国内新能源乘用车公开案例 · 2022年1月—2026年11月。', body,
    '法院及管理人公告、企业披露和公开报道；根据随文62条原始事件记录整理。',
    '上表的单位是涉及品牌／项目数。同一品牌在同一年同类事件中出现多条记录时只计一次；各行事件类型可在不同年份重复出现，不能横向相加为企业总数。“补充进展”未纳入矩阵。下图仅展示同时有明确受理日和计划获批日的5个案例，天数按日期差计算。案例并非完整行业名录。');
}

function timelineLane(name, events, rangeStart, rangeEnd) {
  const left = new Date(rangeStart+'T00:00:00Z').getTime(), right = new Date(rangeEnd+'T00:00:00Z').getTime();
  return `<div class="event-lane"><h4>${name}</h4><div class="event-axis"><span>2022</span><span>2023</span><span>2024</span><span>2025</span><span>2026</span></div><div class="event-line" role="group" aria-label="${name}售后变化时间线">${events.map((e,i)=>{const pos=Math.max(0,Math.min(100,(new Date(e[0]+'T00:00:00Z').getTime()-left)/(right-left)*100));return `<button type="button" class="event-dot ${e[3]==='disruption'?'disruption':''}" style="left:${pos}%" data-event="${esc(name)}-${i}" aria-label="${esc(e[1]+'：'+e[2])}" title="${esc(e[1]+'：'+e[2])}"></button>`}).join('')}</div><div class="event-caption" aria-live="polite">点击时间线上的节点，查看事件详情。</div></div>`;
}

const timelineEvents = {
  '极越': [
    ['2024-12-18','2024年12月','领克可做基础钣喷，配件供应仍在协调。','continuity'],
    ['2025-01-22','2025年1月','部分配件开始发货，仍有车主等待一个月以上。','continuity'],
    ['2025-06-13','2025年6月','指定领克门店接修；公司称配件问题基本解决。','continuity'],
    ['2025-07-24','2025年7月','道路救援升级为全天候响应。','continuity'],
    ['2025-11-23','2025年11月','部分车辆App和远程车控再次异常，次日上午称已修复。','disruption']
  ],
  '哪吒': [
    ['2025-01-09','2025年1月','客服称车主仍可到授权门店维修保养。','continuity'],
    ['2025-03-19','2025年3月','有车主反映关键配件久等，客服称到货日期未定。','disruption'],
    ['2025-05-02','2025年5月','有车主反映App控车失灵、车联网数据停止更新。','disruption'],
    ['2025-09-11','2025年9月','原供应商宣布停止流量服务，部分车主被告知自购流量。','disruption'],
    ['2025-12-02','2025年12月','管理人将恢复售后服务列入受托方任务。','continuity'],
    ['2026-11-08','2026年11月','受访车主称原门店已停止接修大灯。','disruption']
  ],
  '威马': [
    ['2023-02-28','2023年2月','上海青浦区消保委披露近90起相关投诉。','disruption'],
    ['2023-10-13','2023年10月','官方称车机异常已恢复。','continuity'],
    ['2025-04-03','2025年4月','法院批准重整计划，记录车联网服务费安排。','continuity'],
    ['2025-11-05','2025年11月','新App上线试运行，支持部分车型远程车控。','continuity'],
    ['2026-06-30','2026年6月','车主再次反映App无法使用。','disruption']
  ]
};

function chart32() {
  const body = `<div class="legend"><span><i class="mid"></i>服务延续或恢复</span><span><i class="high"></i>受阻或中断</span></div>${Object.entries(timelineEvents).map(([name,events])=>timelineLane(name,events,'2022-01-01','2026-12-31')).join('')}`;
  const full = [133,135,137].map((id,i)=>`<h4>${['极越','哪吒','威马'][i]} · 完整事件记录</h4><div class="table-scroll"><table class="data-table"><thead><tr><th>时间</th><th>记录</th><th>出处</th></tr></thead><tbody>${table(id).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`).join('');
  return figure('3-2', '车企退场后，售后服务怎么变？', '三家车企的售后变化 · 2022—2026年。点按节点查看事件。', body,
    '车企和管理人公开说明、法院案例、媒体采访及公开报道，作者整理。',
    '时间线挑选与车主使用直接相关的关键节点；服务恢复与受阻可能交替出现。时间点以公开记录中的披露日或观察日为准，不必然等于事件发生首日。',
    `<details><summary>查看三家车企的完整事件表</summary>${full}</details>`);
}

function chart33() {
  const body = `<div class="case-steps"><div class="case-step"><time>2024年9月</time><strong>在青岛黄岛区购车</strong><p>车主口述落地约16.5万元，发票待补。</p></div><div class="case-step"><time>约两年后</time><strong>原店改卖其他品牌</strong><p>大灯外壳因碰撞破损，原4S店不再接修哪吒。</p></div><div class="case-step"><time>2026年年中</time><strong>原店停止接修</strong><p>车主寻找其他修车渠道与配件。</p></div><div class="case-step"><time>2026年11月</time><strong>转找专门修车灯的店</strong><p>对方建议到二手平台或维修同行群找配件。</p></div></div><blockquote class="case-quote">“我只能开着了，我现在卖它就能卖两三万块钱，就只能一直开着了。”</blockquote><p class="small-label">“两三万元”为车主对转售价的估计，车辆尚未出售；不是平台报价或成交价。</p>`;
  return figure('3-3', '买车、修车与售后维修，一名哪吒车主的两年', '一位青岛哪吒车主的售后经历 · 晨辉（化名）。', body,
    '2026年11月8日对晨辉（化名）的采访记录。',
    '样本仅一人，不能代表哪吒车主整体。购车时间、落地价格、车型版本、门店信息及维修费用仍待购车发票、行驶证或工单核验；“山东都没有官方售后了”为技师转述，不作为已核实事实。大灯故障由外部碰撞造成，不属于车辆质量故障。');
}

function chart34() {
  const body = `<h4 class="chart-subtitle">新车三包与质保</h4><p class="warranty-note">法定期限从购车发票开具日或交付日起算；商业质保以示例车型随车文件为准。年限和里程以先到者为准。</p>${barRows([{label:'三包有效期',value:2,display:'2年 · 5万公里'},{label:'包修期',value:3,display:'3年 · 6万公里'},{label:'Model 3 基本质保',value:4,display:'4年 · 8万公里'},{label:'电池和驱动电机',value:8,display:'8年 · 16万公里'}],8)}<div class="rank-divider"></div><h4 class="chart-subtitle">车型停产或停售以后</h4><div class="bar-row" style="grid-template-columns:170px 1fr 90px"><span>配件供应及售后服务</span><div class="track"><div class="fill" style="width:100%;background:#17684f"></div></div><span class="value">至少10年 →</span></div><p class="warranty-note">起算点改为车型停产或停售日，这是供应商的法定义务。</p>`;
  return figure('3-4', '包修与配件供应，起算时间不同', '两套时钟：新车三包从购车起算，停产车型的配件保障从停产或停售日起算。', body,
    '市场监管总局《家用汽车产品修理更换退货责任规定》、商务部《汽车销售管理办法》、特斯拉中国《车辆质量保证》。',
    '法定三包有效期最低2年或5万公里，包修期最低3年或6万公里，均以先到者为准。图中商业质保仅以Model 3后轮驱动版为例，具体覆盖范围以随车文件为准。车型停产或停售后，供应商须保证至少10年的配件供应及相应售后服务，图中箭头表示“至少”。');
}

const charts = {'图1-1':chart11,'图1-2':chart12,'图1-3':chart13,'图2-1':chart21,'图2-2':chart22,'图2-3':chart23,'图2-4':chart24,'图3-1':chart31,'图3-2':chart32,'图3-3':chart33,'图3-4':chart34};
const chapterIds = {3:'chapter-1',21:'chapter-2',55:'chapter-3'};
const sectionIds = new Set([4,13,22,36,56]);

function renderStory() {
  const story = $('#story');
  for (const block of DATA.story) {
    const {index,text} = block;
    if (index === 0) continue;
    if (chapterIds[index]) {
      const [chapter,title] = text.split(' ');
      story.insertAdjacentHTML('beforeend',`<div class="chapter-heading" id="${chapterIds[index]}"><span>${esc(chapter)}</span><h2>${esc(title)}</h2></div>`);
    } else if (sectionIds.has(index)) {
      const h = document.createElement('h3');h.className='section-heading';h.textContent=text;story.append(h);
    } else if (charts[text]) {
      story.insertAdjacentHTML('beforeend',charts[text]());
    } else {
      const p=document.createElement('p');p.className='prose'+(index<3?' intro-copy':'');p.textContent=text;story.append(p);
    }
  }
  const buttons = document.querySelectorAll('[data-price-view]');
  buttons.forEach(button=>button.addEventListener('click',()=>{
    const focus=button.dataset.priceView==='focus';
    $('#price-graph').innerHTML=priceGraph(focus);
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  }));
  document.querySelectorAll('.event-dot').forEach(button=>button.addEventListener('click',()=>{
    const [name,index]=button.dataset.event.split('-');
    const event=timelineEvents[name][Number(index)];
    button.closest('.event-lane').querySelector('.event-caption').textContent=`${event[1]}：${event[2]}`;
    button.closest('.event-lane').querySelectorAll('.event-dot').forEach(dot=>dot.setAttribute('aria-pressed',String(dot===button)));
  }));
}

renderStory();
function updateProgress(){const max=document.documentElement.scrollHeight-innerHeight;$('#reading-progress').style.width=(max>0?Math.min(100,scrollY/max*100):0)+'%'}
window.addEventListener('scroll',updateProgress,{passive:true});updateProgress();
