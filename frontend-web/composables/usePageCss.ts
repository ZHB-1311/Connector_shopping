// 按页加载旧主题的页面级 CSS（避免把各页 CSS 全局加载造成选择器冲突）。
export function usePageCss(...names: string[]) {
  useHead({
    link: names.map((n) => ({
      rel: 'stylesheet',
      href: `/statics/home/default/css/${n}.css`
    }))
  })
}
