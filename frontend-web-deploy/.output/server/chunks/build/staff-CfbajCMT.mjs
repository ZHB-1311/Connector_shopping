import { K as executeAsync } from '../_/nitro.mjs';
import { q as defineNuxtRouteMiddleware, a as useAuth, u as useRoute, n as navigateTo } from './server.mjs';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import 'vue';
import '../routes/renderer.mjs';
import 'vue-bundle-renderer/runtime';
import 'vue/server-renderer';
import 'unhead/server';
import 'devalue';
import 'unhead/utils';
import 'unhead/plugins';
import 'vue-router';

const staff = defineNuxtRouteMiddleware(async () => {
  var _a;
  let __temp, __restore;
  const { token, user, fetchUser } = useAuth();
  if (!token.value) {
    const route = useRoute();
    return navigateTo(`/login?redirect=${encodeURIComponent(route.fullPath)}`);
  }
  if (!user.value) [__temp, __restore] = executeAsync(() => fetchUser(true)), __temp = await __temp, __restore();
  const g = Number(((_a = user.value) == null ? void 0 : _a.group_id) || 0);
  if (g !== 1 && g !== 2) return navigateTo("/");
});

export { staff as default };
//# sourceMappingURL=staff-CfbajCMT.mjs.map
