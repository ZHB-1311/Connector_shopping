// 把后端 meta.icon（aminui 形如 'el-icon-HomeFilled' / 'el-icon-user'）映射到
// @element-plus/icons-vue 已注册的组件名。无法匹配时返回 null（侧边栏不渲染图标）。
//
// 后端图标名来源很杂：既有 PascalCase（el-icon-AlarmClock），也有全小写短横线
// （el-icon-chat-line-round / el-icon-user / el-icon-brush）。统一规范成 PascalCase
// 后再用 ElementPlusIcons 的真实导出名做校验，避免渲染出无效组件（Vue 警告 + 空图标）。
import * as ElementPlusIcons from '@element-plus/icons-vue'

// 兼容少数「后端名 ≠ 图标名」的历史写法（保持向后兼容）。
const aliases = {
  HomeFilled: 'HomeFilled', Home: 'Home', Histogram: 'Histogram',
  Goods: 'Goods', GoodsFilled: 'GoodsFilled', Briefcase: 'Briefcase',
  Search: 'Search', Comment: 'Comment', Notebook: 'Notebook',
  WalletFilled: 'WalletFilled', List: 'List', Shop: 'Shop', ShopFilled: 'ShopFilled',
  UserFilled: 'UserFilled', Avatar: 'Avatar', AvatarFilled: 'AvatarFilled',
  Menu: 'Menu', Ticket: 'Ticket', Timer: 'Timer', Coin: 'Coin',
  Monitor: 'Monitor', Setting: 'Setting', Tools: 'Tools',
  TrendCharts: 'TrendCharts', Money: 'Money', Reading: 'Reading',
  BrushFilled: 'BrushFilled', Cellphone: 'Cellphone', Iphone: 'Iphone',
  Bicycle: 'Bicycle', Van: 'Van', Cloudy: 'Cloudy', Collection: 'Collection',
  School: 'School', AlarmClock: 'AlarmClock', HelpFilled: 'HelpFilled',
  Checked: 'Checked', Promotion: 'Promotion', Odometer: 'Odometer',
  Scissor: 'Scissor', Headset: 'Headset', Picture: 'Picture',
  Film: 'Film', Position: 'Position', Memo: 'Memo', Medal: 'Medal',
  Postcard: 'Postcard', ChatDotRound: 'ChatDotRound', Rank: 'Rank',
  DataLine: 'DataLine', Grid: 'Grid', Operation: 'Operation', View: 'View',
  Star: 'Star', Flag: 'Flag', Bell: 'Bell', Refresh: 'Refresh'
}

function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s }

// 'chat-line-round' -> 'ChatLineRound'；'HomeFilled' -> 'HomeFilled'
function toPascal(s) {
  return String(s)
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(cap)
    .join('')
}

export function resolveIcon(name) {
  if (!name) return null
  const raw = String(name).replace(/^el-icon-/, '')
  const candidates = [
    aliases[raw],
    aliases[cap(raw)],
    toPascal(raw),
    raw
  ]
  for (const c of candidates) {
    if (c && Object.prototype.hasOwnProperty.call(ElementPlusIcons, c)) return c
  }
  return null
}
