import { q as defineNuxtRouteMiddleware, r as useCookie, u as useRoute, n as navigateTo } from './server.mjs';
import 'vue';
import '../_/nitro.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'vue/server-renderer';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';
import 'vue-router';

const auth = defineNuxtRouteMiddleware(() => {
  const token = useCookie("token");
  if (!token.value) {
    const route = useRoute();
    return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
  }
});

export { auth as default };
//# sourceMappingURL=auth-BSRMYN8U.mjs.map
