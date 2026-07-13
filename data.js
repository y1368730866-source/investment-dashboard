// ===== Mock Data for Investment Dashboard =====

const HOLDINGS = [
  { id: 1, name: '贵州茅台', code: '600519', market: 'A', marketLabel: '沪A', quantity: 100, cost: 1680.00, current: 1798.00, sector: '消费' },
  { id: 2, name: '宁德时代', code: '300750', market: 'A', marketLabel: '创A', quantity: 200, cost: 195.50, current: 218.30, sector: '新能源' },
  { id: 3, name: '腾讯控股', code: '00700', market: 'HK', marketLabel: '港股', quantity: 300, cost: 320.00, current: 385.60, sector: '科技' },
  { id: 4, name: '比亚迪', code: '002594', market: 'A', marketLabel: '深A', quantity: 150, cost: 245.00, current: 278.50, sector: '新能源' },
  { id: 5, name: '招商银行', code: '600036', market: 'A', marketLabel: '沪A', quantity: 500, cost: 32.50, current: 35.80, sector: '金融' },
  { id: 6, name: '美团-W', code: '03690', market: 'HK', marketLabel: '港股', quantity: 200, cost: 98.00, current: 112.40, sector: '科技' },
  { id: 7, name: '迈瑞医疗', code: '300760', market: 'A', marketLabel: '创A', quantity: 100, cost: 285.00, current: 302.50, sector: '医药' },
  { id: 8, name: '中芯国际', code: '688981', market: 'A', marketLabel: '科创', quantity: 300, cost: 52.00, current: 62.80, sector: '半导体' },
  { id: 9, name: '小米集团', code: '01810', market: 'HK', marketLabel: '港股', quantity: 1000, cost: 15.80, current: 22.35, sector: '科技' },
  { id: 10, name: '海天味业', code: '603288', market: 'A', marketLabel: '沪A', quantity: 200, cost: 42.00, current: 38.50, sector: '消费' },
  { id: 11, name: '隆基绿能', code: '601012', market: 'A', marketLabel: '沪A', quantity: 400, cost: 28.50, current: 24.20, sector: '新能源' },
  { id: 12, name: '沪深300ETF', code: '510300', market: 'fund', marketLabel: '基金', quantity: 2000, cost: 3.85, current: 4.12, sector: '指数' },
];

const WATCHLIST = [
  { name: '阿里巴巴', code: '09988', price: 82.50, change: 2.35, volume: '12.5亿', marketCap: '1.8万亿' },
  { name: '京东集团', code: '09618', price: 156.80, change: -1.20, volume: '5.8亿', marketCap: '4200亿' },
  { name: '工业富联', code: '601138', price: 22.45, change: 3.80, volume: '18.2亿', marketCap: '5100亿' },
  { name: '药明康德', code: '603259', price: 58.30, change: -0.85, volume: '6.1亿', marketCap: '1300亿' },
  { name: '农夫山泉', code: '09633', price: 42.15, change: 1.50, volume: '3.2亿', marketCap: '4600亿' },
  { name: '立讯精密', code: '002475', price: 35.60, change: 2.10, volume: '15.6亿', marketCap: '2600亿' },
];

const TRANSACTIONS = [
  { date: '2026-07-10', name: '贵州茅台', code: '600519', direction: 'buy', price: 1785.00, quantity: 50, amount: 89250.00, fee: 89.25 },
  { date: '2026-07-09', name: '腾讯控股', code: '00700', direction: 'buy', price: 378.00, quantity: 100, amount: 37800.00, fee: 120.00 },
  { date: '2026-07-08', name: '隆基绿能', code: '601012', direction: 'sell', price: 24.80, quantity: 200, amount: 4960.00, fee: 12.00 },
  { date: '2026-07-07', name: '宁德时代', code: '300750', direction: 'buy', price: 215.00, quantity: 100, amount: 21500.00, fee: 21.50 },
  { date: '2026-07-06', name: '小米集团', code: '01810', direction: 'buy', price: 21.50, quantity: 500, amount: 10750.00, fee: 80.00 },
  { date: '2026-07-05', name: '招商银行', code: '600036', direction: 'buy', price: 34.80, quantity: 200, amount: 6960.00, fee: 6.96 },
  { date: '2026-07-04', name: '海天味业', code: '603288', direction: 'sell', price: 39.20, quantity: 100, amount: 3920.00, fee: 7.84 },
  { date: '2026-07-03', name: '比亚迪', code: '002594', direction: 'buy', price: 272.00, quantity: 50, amount: 13600.00, fee: 13.60 },
  { date: '2026-07-02', name: '中芯国际', code: '688981', direction: 'buy', price: 60.50, quantity: 100, amount: 6050.00, fee: 6.05 },
  { date: '2026-07-01', name: '沪深300ETF', code: '510300', direction: 'buy', price: 4.05, quantity: 500, amount: 2025.00, fee: 2.03 },
];

// Performance data (daily portfolio value)
function generatePerformanceData() {
  const data = [];
  const startDate = new Date('2025-07-10');
  let value = 1000000;
  for (let i = 0; i < 365; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    const change = (Math.random() - 0.47) * 15000;
    value += change;
    data.push({ date: date.toISOString().split('T')[0], value: Math.round(value * 100) / 100 });
  }
  return data;
}

const PERFORMANCE_DATA = generatePerformanceData();

// Monthly returns
const MONTHLY_RETURNS = [
  { month: '2025-07', return: 3.2 },
  { month: '2025-08', return: -1.5 },
  { month: '2025-09', return: 5.8 },
  { month: '2025-10', return: 2.1 },
  { month: '2025-11', return: -3.2 },
  { month: '2025-12', return: 4.5 },
  { month: '2026-01', return: -2.8 },
  { month: '2026-02', return: 6.2 },
  { month: '2026-03', return: 1.8 },
  { month: '2026-04', return: -0.5 },
  { month: '2026-05', return: 3.5 },
  { month: '2026-06', return: 2.9 },
  { month: '2026-07', return: 1.2 },
];

// Benchmark data (CSI 300)
function generateBenchmarkData() {
  const data = [];
  const startDate = new Date('2025-07-10');
  let portfolio = 100;
  let benchmark = 100;
  for (let i = 0; i < 365; i++) {
    const date = new Date(startDate);
    date.setDate(date.getDate() + i);
    portfolio *= (1 + (Math.random() - 0.47) * 0.015);
    benchmark *= (1 + (Math.random() - 0.49) * 0.012);
    data.push({
      date: date.toISOString().split('T')[0],
      portfolio: Math.round(portfolio * 100) / 100,
      benchmark: Math.round(benchmark * 100) / 100,
    });
  }
  return data;
}

const BENCHMARK_DATA = generateBenchmarkData();

// Sector allocation
const SECTOR_DATA = [
  { sector: '科技', weight: 28.5 },
  { sector: '新能源', weight: 22.3 },
  { sector: '消费', weight: 15.8 },
  { sector: '金融', weight: 12.1 },
  { sector: '医药', weight: 8.6 },
  { sector: '半导体', weight: 7.2 },
  { sector: '指数', weight: 5.5 },
];

// Kanban Tasks
const KANBAN_TASKS = [
  { id: 1, title: '分析宁德时代 Q2 财报', desc: '重点关注电池出货量、毛利率变化、研发投入', status: 'researching', tags: ['research'], stock: '300750', priority: 'high', created: '2026-07-08' },
  { id: 2, title: '调研光伏行业景气度', desc: '隆基绿能、通威股份、阳光电源对比分析', status: 'researching', tags: ['research'], stock: '601012', priority: 'medium', created: '2026-07-07' },
  { id: 3, title: '腾讯 Q2 业绩前瞻', desc: '游戏收入、广告业务、金融科技板块预期', status: 'ready', tags: ['buy'], stock: '00700', priority: 'high', created: '2026-07-06' },
  { id: 4, title: '考虑加仓比亚迪', desc: '新能源汽车销量持续增长，海外扩张加速', status: 'ready', tags: ['buy'], stock: '002594', priority: 'medium', created: '2026-07-05' },
  { id: 5, title: '海天味业止损策略', desc: '连续下跌，评估是否止损或继续持有', status: 'executing', tags: ['sell'], stock: '603288', priority: 'high', created: '2026-07-04' },
  { id: 6, title: '隆基绿能减仓计划', desc: '跌破成本价，考虑减仓控制风险', status: 'executing', tags: ['sell'], stock: '601012', priority: 'medium', created: '2026-07-03' },
  { id: 7, title: '月度持仓复盘', desc: '检查各持仓基本面变化，调整配置比例', status: 'done', tags: ['review'], stock: '', priority: 'high', created: '2026-07-01' },
  { id: 8, title: '关注中芯国际产能利用率', desc: '半导体周期底部，关注产能扩张进度', status: 'backlog', tags: ['research'], stock: '688981', priority: 'low', created: '2026-07-02' },
  { id: 9, title: '小米汽车业务评估', desc: 'SU7 销量数据、毛利率、交付能力跟踪', status: 'backlog', tags: ['research'], stock: '01810', priority: 'medium', created: '2026-07-01' },
  { id: 10, title: '建立沪深300ETF定投计划', desc: '每月定投 5000 元，长期持有', status: 'done', tags: ['hold'], stock: '510300', priority: 'medium', created: '2026-06-28' },
  { id: 11, title: '美团新业务亏损分析', desc: '社区团购、优选业务亏损收窄情况', status: 'backlog', tags: ['research'], stock: '03690', priority: 'low', created: '2026-06-30' },
  { id: 12, title: '招商银行资产质量跟踪', desc: '不良贷款率、拨备覆盖率、净息差', status: 'done', tags: ['hold'], stock: '600036', priority: 'medium', created: '2026-06-25' },
];
