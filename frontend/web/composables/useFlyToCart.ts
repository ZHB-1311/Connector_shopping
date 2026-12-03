// useFlyToCart：加入购物车/信息单/海报成功后，把商品图从按钮飞到对应角标
// 只负责动画，不碰接口和提示；接口失败或没有目标角标时静默退出，不影响主流程
export function useFlyToCart() {
  // flyToCart：触发一次飞入动画
  // fromEl 是触发按钮的事件对象，imgUrl 是商品图，target 是落点角标的选择器
  function flyToCart(fromEl: EventTarget | null, imgUrl: string, target: string) {
    // 服务端渲染阶段没有 window，直接退出，避免 SSR 报错
    if (!import.meta.client) return
    // 用户开启「减少动态效果」时不播动画，照顾晕动与无障碍设置
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // 事件源可能是按钮里的 svg 或文字节点，只接受 HTMLElement 作为起点
    const btn = fromEl instanceof HTMLElement ? fromEl : null
    // 起点取按钮在视口中的位置，fixed 定位要用视口坐标而不是文档坐标
    const from = btn?.getBoundingClientRect()
    // 终点取目标角标，找不到时静默退出，不让动画阻断加购成功提示
    const toEl = document.querySelector(target)
    // 角标可能 display:none，宽高为 0 时同样退出
    const to = toEl?.getBoundingClientRect()
    if (!from || !to || !to.width) return
    // 创建一个临时图片元素作为飞行体
    const flyer = document.createElement('img')
    // 有商品图就显示商品图；没有图时用透明 gif，避免 src 为空请求当前页面
    flyer.src = imgUrl || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'
    // 装饰性图片不读屏，避免无障碍软件误报
    flyer.alt = ''
    // 挂上 class，圆形外观和阴影统一写在 main.css
    flyer.className = 'fly-to-cart-item'
    // 固定定位在视口层，不跟随页面滚动
    flyer.style.position = 'fixed'
    // 左上角归零，实际位置全靠 transform 平移
    flyer.style.left = '0'
    flyer.style.top = '0'
    // 层级压在页面内容之上，保证飞行过程可见
    flyer.style.zIndex = '9999'
    // 飞行体不接收点击，避免挡住底下的按钮
    flyer.style.pointerEvents = 'none'
    // 插入 body 后浏览器才能对它执行动画
    document.body.appendChild(flyer)
    // 起点中心横坐标
    const sx = from.left + from.width / 2
    // 起点中心纵坐标
    const sy = from.top + from.height / 2
    // 终点中心横坐标
    const tx = to.left + to.width / 2
    // 终点中心纵坐标
    const ty = to.top + to.height / 2
    // 抛物线控制点横向取中点，让弧线左右对称
    const cx = (sx + tx) / 2
    // 控制点纵向抬高 120px，形成先上后下的抛物线
    const cy = Math.min(sy, ty) - 120
    // 用 Web Animations API 播三段关键帧：起点、弧顶、终点
    const anim = flyer.animate([
      // 起点：原始大小、完全不透明
      { transform: `translate(${sx}px, ${sy}px) translate(-50%, -50%) scale(1)`, opacity: 1 },
      // 弧顶：略微缩小，仍清晰可见
      { transform: `translate(${cx}px, ${cy}px) translate(-50%, -50%) scale(0.75)`, opacity: 1, offset: 0.5 },
      // 终点：缩成小点并淡出，像落进角标里
      { transform: `translate(${tx}px, ${ty}px) translate(-50%, -50%) scale(0.2)`, opacity: 0 }
    ], {
      // 总时长 650ms，看得清又不拖沓
      duration: 650,
      // 缓入缓出模拟抛物线的重力感
      easing: 'ease-in-out'
    })
    // 动画正常结束：移除飞行体并让目标角标跳一下
    anim.onfinish = () => {
      // 飞行体任务完成，从 DOM 清掉
      flyer.remove()
      // 给落点加一次反馈动画
      pulse(toEl)
    }
    // 动画被打断也要清理，避免残留 DOM
    anim.oncancel = () => flyer.remove()
  }

  // pulse：角标收到商品后短暂放大，给用户明确的落点反馈
  function pulse(el: Element | null) {
    // 目标不存在就不用播
    if (!el) return
    // 先移除旧 class，避免连续点击时动画不重播
    el.classList.remove('fly-to-cart-pulse')
    // 读一次布局强制回流，让浏览器接受 class 被移除
    void (el as HTMLElement).offsetWidth
    // 重新加上 class 触发心跳动画
    el.classList.add('fly-to-cart-pulse')
    // 300ms 后清掉 class，保持 DOM 干净
    window.setTimeout(() => el.classList.remove('fly-to-cart-pulse'), 300)
  }

  return { flyToCart }
}
