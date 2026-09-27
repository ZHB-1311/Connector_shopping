import { u as useSite } from './useSite-hHssm-K2.mjs';
import { computed } from 'vue';

function useCart() {
  const { config, load } = useSite();
  const count = computed(() => {
    var _a;
    return Number(((_a = config.value) == null ? void 0 : _a.type1Cart) || 0);
  });
  const amount = computed(() => {
    var _a;
    return Number(((_a = config.value) == null ? void 0 : _a.cartAmount) || 0);
  });
  async function refresh() {
    await load(true);
  }
  return { count, amount, refresh };
}

export { useCart as u };
//# sourceMappingURL=useCart-DyEamre3.mjs.map
