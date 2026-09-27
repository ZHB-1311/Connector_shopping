import { d as useHead } from './server.mjs';

function usePageCss(...names) {
  useHead({
    link: [
      ...names.map((n) => ({
        rel: "stylesheet",
        href: `/statics/home/default/css/${n}.css`
      })),
      { rel: "stylesheet", href: "/token-bridge.css" }
    ]
  });
}

export { usePageCss as u };
//# sourceMappingURL=usePageCss-CTghPCqY.mjs.map
