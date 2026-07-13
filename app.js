// ===== Investment Dashboard Application =====

(function() {
  'use strict';

  // ===== Utility Functions =====
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function formatMoney(n) {
    return '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function formatPct(n) {
    return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
  }

  function showToast(msg, type = 'info') {
    const container = $('#toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  function formatChange(n) {
    if (n >= 0) return `<span class="positive">+${n.toFixed(2)}%</span>`;
    return `<span class="negative">${n.toFixed(2)}%</span>`;
  }

  // ===== Navigation =====
  const pageTitles = {
    dashboard: '投资总览',
    holdings: '持仓明细',
    analysis: '收益分析',
    watchlist: '自选股',
    transactions: '交易记录',
    kanban: '工作流看板',
    settings: '设置',
  };

  function switchPage(page) {
    $$('.page').forEach(p => p.classList.remove('active'));
    $$('.nav-item').forEach(n => n.classList.remove('active'));
    $(`#page-${page}`).classList.add('active');
    $(`.nav-item[data-page="${page}"]`).classList.add('active');
    $('#pageTitle').textContent = pageTitles[page] || '';

    // Close mobile sidebar
    $('#sidebar').classList.remove('open');
  }

  $$('.nav-item').forEach(item => {
    item.addEventListener('click', () => switchPage(item.dataset.page));
  });

  $('#menuToggle').addEventListener('click', () => {
    $('#sidebar').classList.toggle('open');
  });

  // Close sidebar on outside click (mobile)
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 && !e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
      $('#sidebar').classList.remove('open');
    }
  });

  // ===== Summary Cards =====
  function updateSummary() {
    let totalValue = 0;
    let totalCost = 0;
    HOLDINGS.forEach(h => {
      totalValue += h.quantity * h.current;
      totalCost += h.quantity * h.cost;
    });
    const totalPnl = totalValue - totalCost;
    const pnlPct = ((totalPnl / totalCost) * 100).toFixed(1);

    $('#totalValue').textContent = formatMoney(totalValue);
    $('#totalPnl').textContent = (totalPnl >= 0 ? '+' : '') + formatMoney(totalPnl);
    $('#totalPnl').className = `card-value ${totalPnl >= 0 ? 'positive' : 'negative'}`;
    $('#holdingCount').textContent = HOLDINGS.length;

    // Today's PnL (simulated)
    const todayChange = totalValue * 0.0099;
    $('#todayPnl').textContent = (todayChange >= 0 ? '+' : '') + formatMoney(todayChange);

    // Last update time
    const now = new Date();
    $('#lastUpdate').textContent = `更新于 ${now.toLocaleTimeString('zh-CN')}`;
  }

  // ===== Charts =====
  let charts = {};

  function destroyChart(id) {
    if (charts[id]) {
      charts[id].destroy();
      delete charts[id];
    }
  }

  // Performance Chart
  function renderPerformanceChart(period = '1M') {
    destroyChart('performance');
    const ctx = $('#performanceChart').getContext('2d');
    let filtered = PERFORMANCE_DATA;
    const now = new Date('2026-07-10');

    if (period === '1M') {
      const start = new Date(now);
      start.setMonth(start.getMonth() - 1);
      filtered = PERFORMANCE_DATA.filter(d => new Date(d.date) >= start);
    } else if (period === '3M') {
      const start = new Date(now);
      start.setMonth(start.getMonth() - 3);
      filtered = PERFORMANCE_DATA.filter(d => new Date(d.date) >= start);
    } else if (period === '6M') {
      const start = new Date(now);
      start.setMonth(start.getMonth() - 6);
      filtered = PERFORMANCE_DATA.filter(d => new Date(d.date) >= start);
    } else if (period === '1Y') {
      const start = new Date(now);
      start.setFullYear(start.getFullYear() - 1);
      filtered = PERFORMANCE_DATA.filter(d => new Date(d.date) >= start);
    }

    charts.performance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: filtered.map(d => d.date),
        datasets: [{
          label: '组合净值',
          data: filtered.map(d => d.value),
          borderColor: '#4f8cff',
          backgroundColor: 'rgba(79, 140, 255, 0.1)',
          fill: true,
          tension: 0.3,
          pointRadius: 0,
          pointHoverRadius: 5,
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
            displayColors: false,
            callbacks: {
              label: (ctx) => `净值: ${formatMoney(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: { color: '#6b7185', maxTicksLimit: 8, font: { size: 11 } },
          },
          y: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: {
              color: '#6b7185',
              font: { size: 11 },
              callback: (v) => '¥' + (v / 10000).toFixed(1) + '万',
            },
          },
        },
      },
    });
  }

  // Allocation Chart
  function renderAllocationChart() {
    destroyChart('allocation');
    const ctx = $('#allocationChart').getContext('2d');
    const colors = ['#4f8cff', '#00c896', '#ffa726', '#ab7cfb', '#ff4757', '#ffd93d', '#26c6da'];

    // Group by market
    const marketMap = {};
    HOLDINGS.forEach(h => {
      const key = h.marketLabel;
      if (!marketMap[key]) marketMap[key] = 0;
      marketMap[key] += h.quantity * h.current;
    });

    const labels = Object.keys(marketMap);
    const data = Object.values(marketMap);

    charts.allocation = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: colors.slice(0, labels.length),
          borderWidth: 0,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#9aa0b4', padding: 16, usePointStyle: true, pointStyleWidth: 10, font: { size: 12 } },
          },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => {
                const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                const pct = ((ctx.parsed / total) * 100).toFixed(1);
                return `${ctx.label}: ${formatMoney(ctx.parsed)} (${pct}%)`;
              },
            },
          },
        },
      },
    });
  }

  // Sector Chart
  function renderSectorChart() {
    destroyChart('sector');
    const ctx = $('#sectorChart').getContext('2d');
    const colors = ['#4f8cff', '#00c896', '#ffa726', '#ab7cfb', '#ff4757', '#ffd93d', '#26c6da'];

    charts.sector = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: SECTOR_DATA.map(s => s.sector),
        datasets: [{
          data: SECTOR_DATA.map(s => s.weight),
          backgroundColor: colors,
          borderWidth: 0,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: '#9aa0b4', padding: 12, usePointStyle: true, pointStyleWidth: 10, font: { size: 11 } },
          },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => `${ctx.label}: ${ctx.parsed}%`,
            },
          },
        },
      },
    });
  }

  // Top Holdings Chart
  function renderTopHoldingsChart() {
    destroyChart('topHoldings');
    const ctx = $('#topHoldingsChart').getContext('2d');

    const sorted = [...HOLDINGS].sort((a, b) => (b.quantity * b.current) - (a.quantity * a.current)).slice(0, 5);
    const labels = sorted.map(h => h.name);
    const data = sorted.map(h => h.quantity * h.current);
    const colors = ['#4f8cff', '#00c896', '#ffa726', '#ab7cfb', '#26c6da'];

    charts.topHoldings = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{
          label: '市值',
          data,
          backgroundColor: colors,
          borderRadius: 6,
          barThickness: 32,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        indexAxis: 'y',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => formatMoney(ctx.parsed.x),
            },
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: { color: '#6b7185', font: { size: 11 }, callback: (v) => '¥' + (v / 10000).toFixed(0) + '万' },
          },
          y: {
            grid: { display: false },
            ticks: { color: '#9aa0b4', font: { size: 12 } },
          },
        },
      },
    });
  }

  // Monthly Return Chart
  function renderMonthlyReturnChart() {
    destroyChart('monthlyReturn');
    const ctx = $('#monthlyReturnChart').getContext('2d');

    charts.monthlyReturn = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: MONTHLY_RETURNS.map(m => m.month),
        datasets: [{
          label: '月度收益率 (%)',
          data: MONTHLY_RETURNS.map(m => m.return),
          backgroundColor: MONTHLY_RETURNS.map(m => m.return >= 0 ? 'rgba(0, 200, 150, 0.7)' : 'rgba(255, 71, 87, 0.7)'),
          borderRadius: 4,
          barThickness: 28,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => `收益率: ${ctx.parsed.y >= 0 ? '+' : ''}${ctx.parsed.y}%`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: '#6b7185', font: { size: 10 }, maxRotation: 45 },
          },
          y: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: { color: '#6b7185', font: { size: 11 }, callback: (v) => v + '%' },
          },
        },
      },
    });
  }

  // Benchmark Chart
  function renderBenchmarkChart() {
    destroyChart('benchmark');
    const ctx = $('#benchmarkChart').getContext('2d');
    const filtered = BENCHMARK_DATA.slice(-180); // Last 6 months

    charts.benchmark = new Chart(ctx, {
      type: 'line',
      data: {
        labels: filtered.map(d => d.date),
        datasets: [
          {
            label: '我的组合',
            data: filtered.map(d => d.portfolio),
            borderColor: '#4f8cff',
            backgroundColor: 'rgba(79, 140, 255, 0.05)',
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 2,
          },
          {
            label: '沪深300',
            data: filtered.map(d => d.benchmark),
            borderColor: '#ffa726',
            backgroundColor: 'rgba(255, 167, 38, 0.05)',
            fill: true,
            tension: 0.3,
            pointRadius: 0,
            borderWidth: 2,
            borderDash: [5, 5],
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { intersect: false, mode: 'index' },
        plugins: {
          legend: {
            labels: { color: '#9aa0b4', usePointStyle: true, pointStyleWidth: 10, font: { size: 11 } },
          },
          tooltip: {
            backgroundColor: '#1e2130',
            titleColor: '#e8eaed',
            bodyColor: '#9aa0b4',
            borderColor: '#2a2d3e',
            borderWidth: 1,
            padding: 12,
          },
        },
        scales: {
          x: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: { color: '#6b7185', maxTicksLimit: 8, font: { size: 11 } },
          },
          y: {
            grid: { color: 'rgba(42, 45, 62, 0.5)', drawBorder: false },
            ticks: { color: '#6b7185', font: { size: 11 } },
          },
        },
      },
    });
  }

  // ===== Holdings Table =====
  function renderHoldingsTable(filter = 'all', search = '') {
    const tbody = $('#holdingsBody');
    tbody.innerHTML = '';

    let data = [...HOLDINGS];
    if (filter !== 'all') data = data.filter(h => h.market === filter);
    if (search) {
      const s = search.toLowerCase();
      data = data.filter(h => h.name.toLowerCase().includes(s) || h.code.includes(s));
    }

    data.forEach(h => {
      const marketValue = h.quantity * h.current;
      const costValue = h.quantity * h.cost;
      const pnl = marketValue - costValue;
      const pnlPct = ((pnl / costValue) * 100);
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${h.name}</strong></td>
        <td>${h.code}</td>
        <td><span class="badge badge-market">${h.marketLabel}</span></td>
        <td>${h.quantity}</td>
        <td>${formatMoney(h.cost)}</td>
        <td>${formatMoney(h.current)}</td>
        <td>${formatMoney(marketValue)}</td>
        <td class="${pnl >= 0 ? 'positive' : 'negative'}">${pnl >= 0 ? '+' : ''}${formatMoney(pnl)}</td>
        <td class="${pnlPct >= 0 ? 'positive' : 'negative'}">${formatPct(pnlPct)}</td>
        <td>
          <button class="btn btn-sm btn-secondary" onclick="window.viewHolding(${h.id})">详情</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  window.viewHolding = function(id) {
    const h = HOLDINGS.find(x => x.id === id);
    if (!h) return;
    const marketValue = h.quantity * h.current;
    const costValue = h.quantity * h.cost;
    const pnl = marketValue - costValue;
    const pnlPct = ((pnl / costValue) * 100);

    $('#modalTitle').textContent = h.name;
    $('#modalBody').innerHTML = `
      <div class="risk-metrics">
        <div class="metric-item">
          <span class="metric-label">股票代码</span>
          <span class="metric-value" style="font-size:14px">${h.code} (${h.marketLabel})</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">持仓数量</span>
          <span class="metric-value" style="font-size:16px">${h.quantity} 股</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">成本价 / 现价</span>
          <span class="metric-value" style="font-size:14px">${formatMoney(h.cost)} / ${formatMoney(h.current)}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">市值</span>
          <span class="metric-value" style="font-size:16px">${formatMoney(marketValue)}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">盈亏金额</span>
          <span class="metric-value ${pnl >= 0 ? 'positive' : 'negative'}" style="font-size:16px">${pnl >= 0 ? '+' : ''}${formatMoney(pnl)}</span>
        </div>
        <div class="metric-item">
          <span class="metric-label">收益率</span>
          <span class="metric-value ${pnlPct >= 0 ? 'positive' : 'negative'}" style="font-size:16px">${formatPct(pnlPct)}</span>
        </div>
      </div>
    `;
    openModal();
  };

  // ===== Watchlist Table =====
  function renderWatchlistTable() {
    const tbody = $('#watchlistBody');
    tbody.innerHTML = '';

    WATCHLIST.forEach((w, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${w.name}</strong></td>
        <td>${w.code}</td>
        <td>${formatMoney(w.price)}</td>
        <td class="${w.change >= 0 ? 'positive' : 'negative'}">${formatPct(w.change)}</td>
        <td>${w.volume}</td>
        <td>${w.marketCap}</td>
        <td>
          <button class="btn btn-sm btn-primary" onclick="window.addToHoldings(${i})">买入</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  window.addToHoldings = function(index) {
    const w = WATCHLIST[index];
    if (!w) return;
    showToast(`已将 ${w.name} 添加到持仓（模拟）`, 'success');
  };

  // ===== Transactions Table =====
  function renderTransactionTable() {
    const tbody = $('#transactionBody');
    tbody.innerHTML = '';

    TRANSACTIONS.forEach((t, i) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${t.date}</td>
        <td><strong>${t.name}</strong></td>
        <td>${t.code}</td>
        <td><span class="badge ${t.direction === 'buy' ? 'badge-buy' : 'badge-sell'}">${t.direction === 'buy' ? '买入' : '卖出'}</span></td>
        <td>${formatMoney(t.price)}</td>
        <td>${t.quantity}</td>
        <td>${formatMoney(t.amount)}</td>
        <td>${formatMoney(t.fee)}</td>
        <td>
          <button class="btn btn-sm btn-secondary" onclick="window.deleteTransaction(${i})">删除</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  }

  window.deleteTransaction = function(index) {
    TRANSACTIONS.splice(index, 1);
    renderTransactionTable();
    showToast('交易记录已删除', 'success');
  };

  // ===== Modal =====
  function openModal() {
    $('#modalOverlay').classList.add('active');
  }

  function closeModal() {
    $('#modalOverlay').classList.remove('active');
  }

  $('#modalClose').addEventListener('click', closeModal);
  $('#modalCancel').addEventListener('click', closeModal);
  $('#modalOverlay').addEventListener('click', (e) => {
    if (e.target === $('#modalOverlay')) closeModal();
  });

  $('#addTransactionBtn').addEventListener('click', () => {
    $('#modalTitle').textContent = '添加交易记录';
    $('#modalBody').innerHTML = `
      <div class="form-group">
        <label>日期</label>
        <input type="date" class="date-input" style="width:100%" value="${new Date().toISOString().split('T')[0]}">
      </div>
      <div class="form-group">
        <label>名称</label>
        <input type="text" class="search-input" style="width:100%" placeholder="如: 贵州茅台">
      </div>
      <div class="form-group">
        <label>代码</label>
        <input type="text" class="search-input" style="width:100%" placeholder="如: 600519">
      </div>
      <div class="form-group">
        <label>方向</label>
        <select style="width:100%;padding:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:var(--radius-sm);color:var(--text-primary)">
          <option value="buy">买入</option>
          <option value="sell">卖出</option>
        </select>
      </div>
      <div class="form-group">
        <label>价格</label>
        <input type="number" class="search-input" style="width:100%" placeholder="0.00">
      </div>
      <div class="form-group">
        <label>数量</label>
        <input type="number" class="search-input" style="width:100%" placeholder="0">
      </div>
    `;
    openModal();
  });

  $('#addWatchBtn').addEventListener('click', () => {
    $('#modalTitle').textContent = '添加自选股';
    $('#modalBody').innerHTML = `
      <div class="form-group">
        <label>名称</label>
        <input type="text" class="search-input" style="width:100%" placeholder="如: 阿里巴巴">
      </div>
      <div class="form-group">
        <label>代码</label>
        <input type="text" class="search-input" style="width:100%" placeholder="如: 09988">
      </div>
    `;
    openModal();
  });

  // ===== Period Buttons =====
  $$('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.period-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderPerformanceChart(btn.dataset.period);
    });
  });

  // ===== Holdings Filter & Search =====
  $('#marketFilter').addEventListener('change', () => {
    renderHoldingsTable($('#marketFilter').value, $('#holdingSearch').value);
  });

  $('#holdingSearch').addEventListener('input', () => {
    renderHoldingsTable($('#marketFilter').value, $('#holdingSearch').value);
  });

  // ===== Table Sort =====
  let sortState = { column: null, asc: true };

  document.querySelectorAll('#holdingsTable thead th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const col = th.dataset.sort;
      if (sortState.column === col) {
        sortState.asc = !sortState.asc;
      } else {
        sortState.column = col;
        sortState.asc = true;
      }

      HOLDINGS.sort((a, b) => {
        let va, vb;
        switch (col) {
          case 'name': va = a.name; vb = b.name; break;
          case 'code': va = a.code; vb = b.code; break;
          case 'quantity': va = a.quantity; vb = b.quantity; break;
          case 'cost': va = a.cost; vb = b.cost; break;
          case 'current': va = a.current; vb = b.current; break;
          case 'marketValue': va = a.quantity * a.current; vb = b.quantity * b.current; break;
          case 'pnl':
            va = (a.quantity * a.current) - (a.quantity * a.cost);
            vb = (b.quantity * b.current) - (b.quantity * b.cost);
            break;
          case 'pnlPercent':
            va = ((a.current - a.cost) / a.cost) * 100;
            vb = ((b.current - b.cost) / b.cost) * 100;
            break;
          default: return 0;
        }
        if (typeof va === 'string') return sortState.asc ? va.localeCompare(vb) : vb.localeCompare(va);
        return sortState.asc ? va - vb : vb - va;
      });

      renderHoldingsTable($('#marketFilter').value, $('#holdingSearch').value);
    });
  });

  // ===== Settings =====
  $('#themeSelect').addEventListener('change', (e) => {
    if (e.target.value === 'light') {
      document.body.classList.add('light');
    } else {
      document.body.classList.remove('light');
    }
    showToast('主题已切换', 'success');
  });

  $('#exportBtn').addEventListener('click', () => {
    const data = JSON.stringify({ holdings: HOLDINGS, watchlist: WATCHLIST, transactions: TRANSACTIONS }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `investment-data-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('数据已导出', 'success');
  });

  $('#importBtn').addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target.result);
          if (data.holdings) Object.assign(HOLDINGS, data.holdings);
          showToast('数据导入成功', 'success');
          init();
        } catch (err) {
          showToast('导入失败: 文件格式错误', 'error');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });

  $('#resetBtn').addEventListener('click', () => {
    if (confirm('确定要重置所有数据吗？此操作不可撤销。')) {
      showToast('数据已重置', 'success');
      init();
    }
  });

  // ===== Kanban Board =====
  let kanbanTasks = [];
  let draggedTaskId = null;
  let activeKanbanFilter = 'all';

  function loadKanbanTasks() {
    const saved = localStorage.getItem('kanbanTasks');
    if (saved) {
      try {
        kanbanTasks = JSON.parse(saved);
      } catch (e) {
        kanbanTasks = [...KANBAN_TASKS];
      }
    } else {
      kanbanTasks = [...KANBAN_TASKS];
    }
  }

  function saveKanbanTasks() {
    localStorage.setItem('kanbanTasks', JSON.stringify(kanbanTasks));
  }

  const tagLabels = {
    research: '研究',
    buy: '买入',
    sell: '卖出',
    hold: '持有',
    review: '复盘',
  };

  const priorityLabels = { high: '🔴 高', medium: '🟡 中', low: '🟢 低' };

  function renderKanban() {
    const statuses = ['backlog', 'researching', 'ready', 'executing', 'done'];
    statuses.forEach(status => {
      const container = $(`#cards-${status}`);
      const countEl = $(`#count-${status}`);
      container.innerHTML = '';

      let tasks = kanbanTasks.filter(t => t.status === status);
      if (activeKanbanFilter !== 'all') {
        tasks = tasks.filter(t => t.tags.includes(activeKanbanFilter));
      }

      // Sort by priority
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      tasks.sort((a, b) => (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1));

      countEl.textContent = tasks.length;

      tasks.forEach(task => {
        const card = document.createElement('div');
        card.className = 'kanban-card';
        card.draggable = true;
        card.dataset.id = task.id;

        const tagsHtml = task.tags.map(t =>
          `<span class="kanban-tag tag-${t}">${tagLabels[t] || t}</span>`
        ).join('');

        card.innerHTML = `
          <div class="kanban-card-title">${priorityLabels[task.priority] || ''} ${task.title}</div>
          ${task.desc ? `<div class="kanban-card-desc">${task.desc}</div>` : ''}
          <div class="kanban-card-meta">
            <div class="kanban-tags">${tagsHtml}</div>
            <span class="kanban-card-date">${task.created}</span>
          </div>
          ${task.stock ? `<div style="font-size:11px;color:var(--text-muted);margin-top:4px">📌 ${task.stock}</div>` : ''}
          <div class="kanban-card-actions">
            <button class="btn btn-sm btn-secondary" onclick="window.moveTaskLeft(${task.id})">← 左移</button>
            <button class="btn btn-sm btn-secondary" onclick="window.moveTaskRight(${task.id})">右移 →</button>
            <button class="btn btn-sm btn-danger" onclick="window.deleteTask(${task.id})">×</button>
          </div>
        `;

        // Drag events
        card.addEventListener('dragstart', (e) => {
          draggedTaskId = task.id;
          card.classList.add('dragging');
          e.dataTransfer.effectAllowed = 'move';
        });

        card.addEventListener('dragend', () => {
          card.classList.remove('dragging');
          draggedTaskId = null;
          $$('.kanban-drop-zone').forEach(z => z.classList.remove('active'));
        });

        container.appendChild(card);
      });
    });
  }

  // Drop zone setup
  function setupKanbanDropZones() {
    $$('.kanban-column').forEach(column => {
      const cardsContainer = column.querySelector('.column-cards');

      column.addEventListener('dragover', (e) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        cardsContainer.classList.add('kanban-drop-zone', 'active');
      });

      column.addEventListener('dragleave', (e) => {
        if (!column.contains(e.relatedTarget)) {
          cardsContainer.classList.remove('kanban-drop-zone', 'active');
        }
      });

      column.addEventListener('drop', (e) => {
        e.preventDefault();
        cardsContainer.classList.remove('kanban-drop-zone', 'active');
        const newStatus = column.dataset.status;
        if (draggedTaskId) {
          const task = kanbanTasks.find(t => t.id === draggedTaskId);
          if (task && task.status !== newStatus) {
            task.status = newStatus;
            saveKanbanTasks();
            renderKanban();
            showToast(`任务已移至 ${getStatusLabel(newStatus)}`, 'success');
          }
        }
      });
    });
  }

  function getStatusLabel(status) {
    const labels = {
      backlog: '待办池',
      researching: '研究中',
      ready: '待执行',
      executing: '执行中',
      done: '已完成',
    };
    return labels[status] || status;
  }

  window.moveTaskLeft = function(id) {
    const task = kanbanTasks.find(t => t.id === id);
    if (!task) return;
    const order = ['backlog', 'researching', 'ready', 'executing', 'done'];
    const idx = order.indexOf(task.status);
    if (idx > 0) {
      task.status = order[idx - 1];
      saveKanbanTasks();
      renderKanban();
      showToast(`任务已移至 ${getStatusLabel(task.status)}`, 'success');
    }
  };

  window.moveTaskRight = function(id) {
    const task = kanbanTasks.find(t => t.id === id);
    if (!task) return;
    const order = ['backlog', 'researching', 'ready', 'executing', 'done'];
    const idx = order.indexOf(task.status);
    if (idx < order.length - 1) {
      task.status = order[idx + 1];
      saveKanbanTasks();
      renderKanban();
      showToast(`任务已移至 ${getStatusLabel(task.status)}`, 'success');
    }
  };

  window.deleteTask = function(id) {
    if (!confirm('确定删除此任务？')) return;
    kanbanTasks = kanbanTasks.filter(t => t.id !== id);
    saveKanbanTasks();
    renderKanban();
    showToast('任务已删除', 'success');
  };

  // Add task modal
  function openAddTaskModal(status = 'backlog') {
    $('#modalTitle').textContent = '新建任务';
    $('#modalBody').innerHTML = `
      <div class="form-group">
        <label>任务标题 *</label>
        <input type="text" class="search-input" style="width:100%" id="taskTitle" placeholder="如: 分析贵州茅台半年报">
      </div>
      <div class="form-group">
        <label>描述</label>
        <textarea class="search-input" style="width:100%;min-height:80px;resize:vertical" id="taskDesc" placeholder="任务详情..."></textarea>
      </div>
      <div class="form-group">
        <label>关联股票</label>
        <input type="text" class="search-input" style="width:100%" id="taskStock" placeholder="如: 600519">
      </div>
      <div class="form-group">
        <label>标签</label>
        <select style="width:100%;padding:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:var(--radius-sm);color:var(--text-primary)" id="taskTag">
          <option value="research">研究</option>
          <option value="buy">买入</option>
          <option value="sell">卖出</option>
          <option value="hold">持有</option>
          <option value="review">复盘</option>
        </select>
      </div>
      <div class="form-group">
        <label>优先级</label>
        <select style="width:100%;padding:10px;background:var(--bg-input);border:1px solid var(--border-color);border-radius:var(--radius-sm);color:var(--text-primary)" id="taskPriority">
          <option value="high">高</option>
          <option value="medium" selected>中</option>
          <option value="low">低</option>
        </select>
      </div>
      <input type="hidden" id="taskStatus" value="${status}">
    `;

    $('#modalConfirm').onclick = () => {
      const title = $('#taskTitle').value.trim();
      if (!title) {
        showToast('请输入任务标题', 'error');
        return;
      }
      const newTask = {
        id: Date.now(),
        title,
        desc: ($('#taskDesc').value || '').trim(),
        stock: ($('#taskStock').value || '').trim(),
        tags: [$('#taskTag').value],
        status: $('#taskStatus').value,
        priority: $('#taskPriority').value,
        created: new Date().toISOString().split('T')[0],
      };
      kanbanTasks.push(newTask);
      saveKanbanTasks();
      renderKanban();
      closeModal();
      showToast('任务已创建', 'success');
    };

    openModal();
  }

  // Kanban filter
  $('#kanbanFilter').addEventListener('change', (e) => {
    activeKanbanFilter = e.target.value;
    renderKanban();
  });

  // Add task buttons
  $('#addTaskBtn').addEventListener('click', () => openAddTaskModal('backlog'));
  $$('.add-card-btn').forEach(btn => {
    btn.addEventListener('click', () => openAddTaskModal(btn.dataset.status));
  });

  // ===== Deploy Guide =====
  $('#deployGuideBtn').addEventListener('click', () => {
    $('#modalTitle').textContent = '🚀 部署指南';
    $('#modalBody').innerHTML = `
      <div style="font-size:13px;color:var(--text-secondary);line-height:1.8">
        <p style="margin-bottom:16px">本项目是纯静态 HTML 应用，无需后端服务，可部署到以下平台：</p>
        <h4 style="color:var(--text-primary);margin-bottom:8px">方法一：GitHub Pages（推荐）</h4>
        <ol style="padding-left:20px;margin-bottom:16px">
          <li>创建 GitHub 仓库，上传 investment-dashboard 文件夹所有文件</li>
          <li>进入 Settings → Pages → Source 选择 main 分支</li>
          <li>访问 https://你的用户名.github.io/仓库名/</li>
        </ol>
        <h4 style="color:var(--text-primary);margin-bottom:8px">方法二：Vercel</h4>
        <ol style="padding-left:20px;margin-bottom:16px">
          <li>访问 <a href="https://vercel.com" target="_blank" style="color:var(--accent)">vercel.com</a> 并注册</li>
          <li>New Project → 导入 GitHub 仓库</li>
          <li>Root Directory 设为 investment-dashboard</li>
          <li>自动部署，获得公网链接</li>
        </ol>
        <h4 style="color:var(--text-primary);margin-bottom:8px">方法三：Netlify</h4>
        <ol style="padding-left:20px;margin-bottom:16px">
          <li>访问 <a href="https://netlify.com" target="_blank" style="color:var(--accent)">netlify.com</a></li>
          <li>拖拽 investment-dashboard 文件夹到 Deploy 区域</li>
          <li>即刻获得公网链接</li>
        </ol>
        <h4 style="color:var(--text-primary);margin-bottom:8px">方法四：Cloudflare Pages</h4>
        <ol style="padding-left:20px;margin-bottom:16px">
          <li>连接 GitHub 仓库到 Cloudflare Pages</li>
          <li>Build 留空，Output directory 设为 investment-dashboard</li>
          <li>自动部署，全球 CDN 加速</li>
        </ol>
        <p style="color:var(--green);font-weight:600">💡 所有数据存储在浏览器 localStorage，无需数据库。</p>
      </div>
    `;
    openModal();
  });

  // ===== Initialize =====
  function init() {
    loadKanbanTasks();
    updateSummary();
    renderPerformanceChart('1M');
    renderAllocationChart();
    renderSectorChart();
    renderTopHoldingsChart();
    renderHoldingsTable();
    renderWatchlistTable();
    renderTransactionTable();
    renderMonthlyReturnChart();
    renderBenchmarkChart();
    renderKanban();
    setupKanbanDropZones();

    // Set default date range
    const today = new Date().toISOString().split('T')[0];
    const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0];
    if ($('#dateFrom')) $('#dateFrom').value = monthAgo;
    if ($('#dateTo')) $('#dateTo').value = today;
  }

  // Start the app
  init();

  // Simulate periodic update
  setInterval(() => {
    const now = new Date();
    $('#lastUpdate').textContent = `更新于 ${now.toLocaleTimeString('zh-CN')}`;
  }, 30000);

})();
