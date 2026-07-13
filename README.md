# InvestView - 个人投资分析看板 + 工作流

一个功能完整的个人投资分析网站，包含投资看板和 Kanban 工作流管理。

![看板预览](https://via.placeholder.com/1200x600/1e2130/4f8cff?text=InvestView+Dashboard)

## ✨ 功能特性

### 投资分析看板
-  **投资总览** - 总资产、今日盈亏、总收益、持仓数量
-  **收益曲线** - 支持 1 月/3 月/6 月/1 年/全部时间范围
-  **资产配置** - 按市场（A 股/港股/基金）分布
- 🏭 **行业分布** - 各行业持仓占比
- 📋 **持仓明细** - 支持搜索、筛选、排序
- 📝 **交易记录** - 完整的买卖记录管理
-  **自选股** - 关注股票实时跟踪
- 📉 **收益分析** - 月度收益、风险指标、基准对比

### 工作流看板 (Kanban)
-  **5 列工作流** - 待办池 → 研究中 → 待执行 → 执行中 → 已完成
- ️ **任务标签** - 研究/买入/卖出/持有/复盘
- 🔴 **优先级** - 高/中/低优先级标识
- 📎 **关联股票** - 任务可关联具体股票代码
- ️ **拖拽移动** - 支持拖拽改变任务状态
- 💾 **本地存储** - 数据自动保存到浏览器 localStorage
- 🔍 **筛选功能** - 按标签筛选任务

## 🚀 快速部署

### 方法一：GitHub Pages（推荐，免费）

1. 创建 GitHub 仓库
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/你的用户名/investment-dashboard.git
git push -u origin main
```

2. 启用 GitHub Pages
   - 进入仓库 Settings → Pages
   - Source 选择 `main` 分支
   - 等待 1-2 分钟部署完成

3. 访问你的网站
```
https://你的用户名.github.io/investment-dashboard/
```

### 方法二：Vercel（免费，自动部署）

1. 访问 [vercel.com](https://vercel.com) 并注册
2. New Project → 导入 GitHub 仓库
3. Root Directory 设为 `investment-dashboard`
4. 点击 Deploy，自动获得公网链接

### 方法三：Netlify（最简单，拖拽部署）

1. 访问 [netlify.com](https://netlify.com)
2. 直接将 `investment-dashboard` 文件夹拖到 Deploy 区域
3. 即刻获得公网链接（可自定义域名）

### 方法四：Cloudflare Pages（全球 CDN）

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com)
2. Pages → Create a project → Connect to Git
3. 选择仓库，Build 留空，Output directory 设为 `investment-dashboard`
4. Deploy，享受全球 CDN 加速

### 本地测试

```bash
# 使用 Python
cd investment-dashboard
python -m http.server 8080

# 或使用 Node.js
npx http-server -p 8080

# 访问 http://localhost:8080
```

## 📁 项目结构

```
investment-dashboard/
├── index.html      # 主页面
├── styles.css      # 样式文件
├── app.js          # 应用逻辑
├── data.js         # 模拟数据
└── README.md       # 部署文档
```

## 💡 使用说明

### 投资管理
1. 打开网站，默认显示投资总览
2. 点击左侧导航切换不同页面
3. 在「持仓」页面可添加/编辑持仓
4. 在「交易记录」页面记录买卖操作

### 工作流管理
1. 点击「工作流看板」进入 Kanban
2. 点击「+ 新建任务」创建新任务
3. 填写标题、描述、关联股票、标签、优先级
4. 拖拽任务卡片改变状态，或点击「左移/右移」按钮
5. 使用标签筛选器查看特定类型任务

### 数据管理
- 所有数据存储在浏览器 localStorage
- 在「设置」页面可导出/导入数据
- 更换设备时，导出 JSON 文件并导入即可

## 🛠️ 技术栈

- 纯 HTML/CSS/JavaScript（无框架依赖）
- Chart.js 4.x（图表库）
- localStorage（数据持久化）
- 响应式设计（支持手机/平板/桌面）

## 🎨 自定义

### 修改主题色
编辑 `styles.css` 中的 CSS 变量：

```css
:root {
  --accent: #4f8cff;        /* 主色调 */
  --green: #00c896;         /* 涨/成功色 */
  --red: #ff4757;           /* 跌/危险色 */
}
```

### 添加新数据
编辑 `data.js` 中的数组：
- `HOLDINGS` - 持仓数据
- `WATCHLIST` - 自选股
- `TRANSACTIONS` - 交易记录
- `KANBAN_TASKS` - 看板任务

## 📝 注意事项

1. **数据安全**：数据仅存储在本地浏览器，清除缓存会丢失数据，请定期导出备份
2. **跨设备同步**：使用导出/导入功能手动同步数据
3. **公网部署**：部署后数据仍存储在用户本地浏览器，不会上传到服务器
4. **隐私保护**：无需后端，无数据收集，完全隐私

##  常见问题

**Q: 数据会同步到云端吗？**
A: 不会。所有数据存储在浏览器 localStorage，完全本地化。

**Q: 如何备份数据？**
A: 在「设置」页面点击「导出数据」，保存 JSON 文件。

**Q: 可以多人协作吗？**
A: 当前版本为单人使用。如需协作，可定期导出 JSON 共享。

**Q: 能接入真实股票数据吗？**
A: 当前使用模拟数据。可在 `app.js` 中添加 API 调用（如腾讯行情、新浪财经）。

## 📄 许可证

MIT License - 可自由使用、修改、分发

## 🙏 致谢

- Chart.js 团队
- 开源社区

---

**祝你投资顺利！📈**
