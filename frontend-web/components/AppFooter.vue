<template>
  <!-- 右侧浮动工具栏（登录用户） -->
  <div v-if="loggedIn" class="fot-right">
    <li class="mega-menu">
      <NuxtLink to="/poster">
        <span class="layui-badge"><font id="postercount">{{ posterCount }}</font></span>
        <i class="fas fa-image"></i>
        <span class="kol">海报</span>
      </NuxtLink>
    </li>
    <li class="mega-menu">
      <NuxtLink to="/cart?type=2">
        <span class="layui-badge" v-show="type2Cart > 0"><font id="cartType2Count">{{ type2Cart }}</font></span>
        <i class="fas fa-file-alt"></i>
        <span class="kol">信息单</span>
      </NuxtLink>
    </li>
  </div>

  <!-- 快捷服务侧栏 -->
  <div class="right-sidebar" :class="{ show: sidebarOpen }">
    <div class="rs-header">
      <h3 style="color:#fff">快捷服务</h3>
      <div class="rs-close-btn" @click="sidebarOpen = false"><i class="layui-icon">&#x1006;</i></div>
    </div>
    <div class="rs-content">
      <div class="rs-item" id="customer-service">
        <a href="https://www.dzyjzj.com/addons/chat/index.index/index" target="_blank">
          <div class="rs-icon"><i class="fas fa-headset"></i></div>
        </a>
        <a href="https://www.dzyjzj.com/addons/chat/index.index/index" target="_blank">
          <div class="rs-info">
            <div class="rs-title">在线客服</div>
            <div class="rs-desc">点击开始在线咨询</div>
          </div>
        </a>
      </div>

      <template v-for="c in cus" :key="c.id">
        <div v-if="Number(c.type) === 1" class="rs-item">
          <div class="rs-icon"><i class="fas fa-headset"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">点击开始在线咨询</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 2" class="rs-item kfkf" @click="openQr(c)">
          <div class="rs-icon" style="background-color:#07C160"><i class="fab fa-weixin"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">扫码添加微信</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 3" class="rs-item kfkf" @click="openQr(c)">
          <div class="rs-icon" style="background-color:#12b7f5"><i class="fab fa-qq"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">点击联系QQ客服</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 4" class="rs-item">
          <div class="rs-icon" style="background-color:#e74c3c"><i class="fas fa-phone-alt"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">{{ c.url }}</div>
          </div>
        </div>
        <div v-else-if="Number(c.type) === 5" class="rs-item">
          <div class="rs-icon" style="background-color:#9b59b6"><i class="fas fa-envelope"></i></div>
          <div class="rs-info">
            <div class="rs-title">{{ c.name }}</div>
            <div class="rs-desc">{{ c.url }}</div>
          </div>
        </div>
      </template>
    </div>
    <div class="rs-footer">
      <div class="rs-worktime">工作时间: 周一至周六 8:00-18:00</div>
    </div>
  </div>

  <div class="rs-toggle-btn" :class="{ notoole: !loggedIn }" @click="sidebarOpen = !sidebarOpen">
    <i class="fas fa-comments"></i><br v-if="loggedIn" />
    <span>{{ loggedIn ? '客服' : '客服服务' }}</span>
  </div>

  <!-- 二维码弹层 -->
  <div v-for="c in qrList" :key="'qr' + c.id" class="qrcode-popup" :style="{ display: qrShow === c.id ? 'block' : 'none' }">
    <div class="close-btn" @click="qrShow = 0"><i class="fas fa-times"></i></div>
    <h4>{{ Number(c.type) === 2 ? '微信客服' : 'QQ客服' }}</h4>
    <img :src="c.img" :alt="c.name" />
    <p>{{ Number(c.type) === 2 ? '扫码添加微信客服' : '扫码添加QQ客服' }}</p>
    <p v-if="Number(c.type) === 3 && c.url">或直接添加QQ: {{ c.url }}</p>
  </div>

  <div class="clear"></div>
  <div class="footer-area pb-10">
    <div class="shop-service">
      <div class="container">
        <div class="service-item"><span class="icontwo icon-zhonglei"></span> 品种齐全，购物轻松</div>
        <div class="service-item"><span class="icontwo icon-yunshu"></span> 多仓直发，极速配送</div>
        <div class="service-item"><span class="icontwo icon-baozhang"></span> 正品行货，精致服务</div>
        <div class="service-item"><span class="icontwo icon-dijia"></span> 天天低价，畅选无忧</div>
      </div>
    </div>

    <div class="container">
      <div class="row">
        <div v-for="ft in footlist" :key="ft.id" class="col-lg-2 col-sm-6">
          <div class="single-footer-widget">
            <h3>{{ ft.name }}</h3>
            <ul class="import-link">
              <li v-for="fts in ft.list" :key="fts.id">
                <NuxtLink :to="`/article/${fts.id}`" :title="fts.title" target="_blank">{{ fts.title }}</NuxtLink>
              </li>
            </ul>
          </div>
        </div>
        <div class="col-lg-3 col-sm-6 nopadding">
          <div class="single-footer-widget">
            <h3 class="scont"><i class="icontwo icon-kefu1"></i>{{ conf.tel }}</h3>
            <ul class="info-list">
              <li><i class="ri-phone-line"></i><a href="javascript:;">工作时间 周一到周六（8:30-18:00）</a></li>
              <li><i class="ri-mail-send-line"></i><a href="javascript:;"><span>邮箱：{{ conf.email }}</span></a></li>
              <li><i class="ri-map-pin-line"></i>地址：{{ conf.address }}</li>
            </ul>
          </div>
        </div>
        <div class="col-lg-1 col-sm-6 nopadding center">
          <div class="single-footer-widget">
            <template v-if="adv[5] && Number(adv[5].status) === 1">
              <img class="nomasv" :src="adv[5].pic_url" :alt="adv[5].name" />
              <span class="txtwer">扫码添加微信</span>
            </template>
          </div>
        </div>
      </div>
    </div>

    <div class="container" style="display:block">
      <div class="flinks">
        <span>友情链接:</span>
        <a v-for="l in links" :key="l.id" :href="l.url" :target="Number(l.target) === 1 ? '_blank' : '_self'">{{ l.name }}</a>
      </div>
      <br />
      <div class="clear"></div>
      <div class="fullzm">
        <ul>
          <span>字母索引:</span>
          <li v-for="z in zm" :key="z"><NuxtLink :to="`/search?keyword=${z}`" target="_blank">{{ z }}</NuxtLink></li>
          <li v-for="z in sz" :key="'s' + z"><NuxtLink :to="`/search?keyword=${z}`">{{ z }}</NuxtLink></li>
        </ul>
      </div>
    </div>
  </div>

  <div class="copy-right-area">
    <div class="container" style="display:block">
      <div class="clear"></div>
      <div class="container">
        <p>Copyright &copy; {{ year }}. 备案号: <a href="http://beian.miit.gov.cn" target="_blank">{{ conf.icp_no }}</a> | 本商城由 {{ conf.website_title }} 版权所有</p>
      </div>
      <div class="clear"></div>
      <div class="fm-bt">
        <img :src="img('1.png')" />
        <img :src="img('2.png')" />
        <img :src="img('3.png')" />
        <img :src="img('4.png')" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const { loggedIn, user } = useAuth()
const { config, cus, links, footlist, adv, conf, zm, sz, load } = useSite()

const year = new Date().getFullYear()
const sidebarOpen = ref(false)
const qrShow = ref(0)
const img = (n: string) => `/statics/home/default/image/${n}`

const qrList = computed(() => cus.value.filter((c: any) => [2, 3].includes(Number(c.type))))
const posterCount = computed(() => Number(user.value?.poster_count || 0))
const type2Cart = computed(() => Number(config.value?.type2Cart || 0))

function openQr(c: any) {
  qrShow.value = c.id
}

onMounted(() => load())
</script>
