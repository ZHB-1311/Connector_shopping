<template>
  <!-- 实时通知栏 -->
  <div v-show="noticeOpen" class="real-time-notice" style="background: #fff8e1; padding: 8px 15px; font-size: 14px; border-bottom: 1px solid #ffecb3;">
    <div class="container" style="display: flex; align-items: center; justify-content: space-between;">
      <div style="display: flex; align-items: center;">
        <i class="layui-icon" style="color: #ff9800; margin-right: 10px;">&#xe756;</i>
        <span id="noticeText">平台公告：双十一采购节即将开启，提前锁定优惠价格！</span>
      </div>
      <button id="closeNotice" style="background: none; border: none; color: #999; cursor: pointer; font-size: 18px;" @click="noticeOpen = false">&times;</button>
    </div>
  </div>

  <!-- 快速对比栏 -->
  <div id="compareBar" class="compare-bar">
    <div class="compare-content">
      <div>
        已选择 <span id="compareCount">0</span> 个产品进行对比
        <span id="compareTotal" style="margin-left: 20px; color: #d14343;"></span>
      </div>
      <div class="compare-actions">
        <button class="clear-compare-btn" id="clearCompareBtn">清空</button>
        <button class="compare-btn" id="compareBtn">开始对比 (<span id="compareBtnCount">0</span>)</button>
      </div>
    </div>
  </div>

  <div class="container">
    <!-- 顶部区域 -->
    <div class="mian_top_t">
      <div class="mat_to_t">
        <div class="mk_p_l">
          <div id="net_box" class="ren_sli_der">
            <div class="img on" style="display: block;"><a href="javascript:;" target="_blank"><img :src="img('supply.jpg')"></a></div>
            <ul id="net_txt" class="ren_wnum">
              <span class="">&nbsp;</span>
              <span class="on">&nbsp;</span>
            </ul>
          </div>
        </div>
        <div class="mk_p_r">
          <div class="mk_p_rp1">
            <span>我是采购商</span>
            <NuxtLink v-if="loggedIn" to="/user/purchase">免费发布采购需求</NuxtLink>
            <a v-else id="open-modal" href="javascript:;" @click="showPublish = true">免费发布采购需求</a>
          </div>
          <div class="mk_p_rp2">
            <span>我是供应商</span>
            <NuxtLink target="_blank" :to="loggedIn ? '/user/supply' : '/login'">加入供应商</NuxtLink>
          </div>
          <div class="mk_p_rp3">
            <span>采购流程</span>
            <em><i class="ouy_pdo1">1</i><i>30秒发布采购信息</i></em>
            <em><i class="ouy_pdo1">2</i><i>1小时匹配供应商报价</i></em>
            <em><i class="ouy_pdo1">3</i><i>选择报价供应商，洽谈采购</i></em>
          </div>
        </div>
      </div>
    </div>

    <!-- 最新采购和供应 -->
    <div class="supply-today">
      <div class="content container">
        <div class="mian_top_c">
          <div class="mian_top_c_left">
            <div class="mian_top_c_lef_top">
              <span>最新采购</span>
              <NuxtLink class="more" to="/purchase">更多</NuxtLink>
            </div>
            <div id="liScroll1" class="mian_top_c_lef_cet s11" style="overflow:hidden;height:300px">
              <dl id="item1">
                <dd v-for="p in plist" :key="p.id">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tbody><tr>
                      <td width="193" height="30" align="left" valign="middle">
                        <span class="ouy_po1"><NuxtLink :to="`/purchase/${p.id}`" :title="p.title" target="_blank">{{ p.title }}</NuxtLink></span>
                      </td>
                      <td width="110" height="30" align="left" valign="middle">
                        <span class="ouy_po2"><template v-if="p.date"><i>{{ p.date }}后</i>过期</template><template v-else>已过期</template></span>
                      </td>
                      <td width="130" height="30" align="left" valign="middle"><em class="ouy_po3">{{ p.ctime }} 发布</em></td>
                      <td width="92" height="30" align="left" valign="middle"><NuxtLink :to="`/purchase/${p.id}`" class="ouy_po4">立即报价</NuxtLink></td>
                    </tr></tbody>
                  </table>
                </dd>
              </dl>
              <dl id="item1_cp"></dl>
            </div>
          </div>
          <div class="mian_top_c_right">
            <div class="mian_top_c_lef_top mian_top_c_lef_topu">
              <span>最新供应</span>
              <NuxtLink class="more" to="/supply">更多</NuxtLink>
            </div>
            <div id="liScroll" class="mian_top_c_lef_cet s12" style="overflow:hidden;height:300px">
              <dl id="item">
                <dd v-for="p in list" :key="p.id">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tbody><tr>
                      <td width="215" height="30" align="left" valign="middle">
                        <span class="ouy_po1" :title="p.title"><NuxtLink :to="`/supply/${p.id}`" target="_blank">{{ p.title }}</NuxtLink></span>
                      </td>
                      <td width="150" height="30" align="left" valign="middle">
                        <em class="ouy_po3">{{ Number(p.price) > 0 ? `${p.price}/${p.unit}` : '面议' }}</em>
                      </td>
                      <td width="160" height="30" align="left" valign="middle">
                        <span class="ouy_po2"><i>{{ (p.ctime || '').slice(0, 10) }}</i> 日报价</span>
                      </td>
                    </tr></tbody>
                  </table>
                </dd>
              </dl>
              <dl id="item_cp"></dl>
            </div>
          </div>
        </div>
      </div>
      <a v-if="gg1 && Number(gg1.status) === 1" :href="gg1.target_url || 'javascript:;'" target="_blank" :title="gg1.name">
        <img style="margin: 5px auto 30px auto; width: 100%" :src="gg1.pic_url" :alt="gg1.name">
      </a>
    </div>

    <!-- 搜索功能区域 -->
    <div class="search-container">
      <div class="search-box1">
        <input id="searchInput" v-model.trim="keyword" class="search-input" type="text" placeholder="搜索产品、供应商、品牌...">
        <button id="searchBtn" class="search-btn" @click="goSearch">
          <i class="layui-icon">&#xe615;</i> 搜索
        </button>
      </div>

      <div class="quick-search-tags" style="display: none">
        <div v-for="t in ['电容', '电阻', '集成电路', '传感器', '连接器', '继电器', '变压器', 'PCB板']" :key="t" class="search-tag" :data-keyword="t">{{ t }}</div>
      </div>

      <div class="advanced-filter-section">
        <div id="toggleFilter" class="filter-toggle" @click="filterOpen = !filterOpen">
          <i class="layui-icon">&#xe61a;</i>
          <span>高级筛选</span>
          <i class="layui-icon filter-arrow">&#xe61a;</i>
        </div>

        <div v-show="filterOpen" id="filterContent" class="filter-content">
          <div class="filter-grid">
            <div class="filter-group">
              <label>产品分类</label>
              <select id="filterCategory" v-model="filter.category">
                <option value="">全部分类</option>
                <option v-for="c in parentCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
              </select>
            </div>
            <div class="filter-group">
              <label>价格范围</label>
              <div class="price-range">
                <input id="minPrice" v-model="filter.min" type="number" placeholder="最低价">
                <span>至</span>
                <input id="maxPrice" v-model="filter.max" type="number" placeholder="最高价">
              </div>
            </div>
            <div class="filter-group">
              <label>供应商等级</label>
              <div class="checkbox-group">
                <label class="checkbox-item"><input v-model="filter.levels" type="checkbox" name="supplierLevel" value="vip"> 金牌</label>
                <label class="checkbox-item"><input v-model="filter.levels" type="checkbox" name="supplierLevel" value="verified"> 认证</label>
                <label class="checkbox-item"><input v-model="filter.levels" type="checkbox" name="supplierLevel" value="new"> 新入驻</label>
              </div>
            </div>
            <div class="filter-group">
              <label>发货地区</label>
              <select id="filterRegion" v-model="filter.region">
                <option value="">全部地区</option>
                <option v-for="c in city" :key="c.name" :value="c.name">{{ c.name }}</option>
              </select>
            </div>
            <div class="filter-group">
              <label>库存状态</label>
              <div class="checkbox-group">
                <label class="checkbox-item"><input v-model="filter.stock" type="checkbox" name="stockStatus" value="in_stock"> 有现货</label>
                <label class="checkbox-item"><input v-model="filter.stock" type="checkbox" name="stockStatus" value="shortage"> 货源紧张</label>
              </div>
            </div>
            <div class="filter-group">
              <label>交易方式</label>
              <div class="checkbox-group">
                <label class="checkbox-item"><input v-model="filter.trade" type="checkbox" name="tradeType" value="sample"> 样品支持</label>
                <label class="checkbox-item"><input v-model="filter.trade" type="checkbox" name="tradeType" value="inspection"> 支持验货</label>
              </div>
            </div>
          </div>

          <div class="filter-actions">
            <button class="reset-btn" @click="resetFilter">重置筛选</button>
            <button class="apply-btn" @click="applyFilter">应用筛选</button>
          </div>
        </div>
      </div>

      <div id="resultsInfo" class="search-results-info" style="display: none;">
        <div class="results-count">找到 <span id="resultsCount">0</span> 个相关产品</div>
      </div>
    </div>

    <div class="clear"></div>

    <!-- 采购需求分析工具 -->
    <div class="procurement-tool">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe628;</i>
        采购需求分析工具
      </h4>
      <p style="color: #666; font-size: 14px; margin-bottom: 15px;">快速分析您的采购需求，获取最优采购方案建议</p>
      <div class="tool-inputs">
        <div>
          <label style="display: block; margin-bottom: 5px; font-size: 14px; color: #333;">采购预算（元）</label>
          <input id="budgetInput" class="search-input" type="number" placeholder="输入预算金额" style="width: 100%;">
        </div>
        <div>
          <label style="display: block; margin-bottom: 5px; font-size: 14px; color: #333;">采购数量</label>
          <input id="quantityInput" class="search-input" type="number" placeholder="输入采购数量" style="width: 100%;">
        </div>
        <div>
          <label style="display: block; margin-bottom: 5px; font-size: 14px; color: #333;">产品类别</label>
          <select id="productTypeInput" class="search-input" style="width: 100%;">
            <option value="">选择产品类别</option>
            <option v-for="c in parentCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>
      </div>
      <div style="text-align: center; margin-top: 15px;">
        <button id="analyzeBtn" class="search-btn" style="padding: 10px 30px;">
          <i class="layui-icon">&#xe628;</i> 开始分析
        </button>
      </div>
      <div id="analysisResult" class="tool-result">
        <h5 style="margin-bottom: 10px; color: #4a6baf;">分析结果</h5>
        <div id="analysisContent"></div>
      </div>
    </div>

    <!-- 批量议价功能 -->
    <div class="bulk-negotiation" style="display: none">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe65b;</i>
        批量议价
      </h4>
      <div class="negotiation-form">
        <input id="targetPrice" class="search-input" type="number" placeholder="目标价格（元）">
        <input id="bulkQuantity" class="search-input" type="number" placeholder="采购数量">
        <select id="negotiationType" class="search-input">
          <option value="email">邮件议价</option>
          <option value="phone">电话沟通</option>
          <option value="online">在线洽谈</option>
        </select>
        <button id="startNegotiation" class="search-btn">发起议价</button>
      </div>
    </div>
    <div class="clear"></div>

    <!-- 采购需求匹配度分析 -->
    <div id="matchAnalysis" class="match-analysis" style="display: none;">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe628;</i>
        需求匹配分析
      </h4>
      <div class="match-score">
        <div class="score-circle" data-score="85"><span class="score-value">85%</span></div>
        <div class="match-details">
          <p style="font-weight: 500; margin-bottom: 10px;">与您的采购需求匹配度较高</p>
          <ul style="list-style: none; padding-left: 0; font-size: 14px;">
            <li style="margin-bottom: 5px; color: #4CAF50;">✓ 价格符合预算</li>
            <li style="margin-bottom: 5px; color: #4CAF50;">✓ 供应商信誉良好</li>
            <li style="margin-bottom: 5px; color: #4CAF50;">✓ 交货期满足要求</li>
            <li style="margin-bottom: 5px; color: #4CAF50;">✓ 质量认证齐全</li>
          </ul>
        </div>
      </div>
    </div>

    <!-- 实时数据仪表板 -->
    <div class="data-dashboard">
      <div class="dashboard-card" data-metric="totalTransactions">
        <div class="dashboard-label">今日成交额</div>
        <div class="dashboard-value">¥ 2,450,000</div>
        <div class="dashboard-change positive">+12.5%</div>
      </div>
      <div class="dashboard-card" data-metric="activeSuppliers">
        <div class="dashboard-label">活跃供应商</div>
        <div class="dashboard-value">1,248</div>
        <div class="dashboard-change positive">+3.2%</div>
      </div>
      <div class="dashboard-card" data-metric="pendingQuotes">
        <div class="dashboard-label">待处理报价</div>
        <div class="dashboard-value">342</div>
        <div class="dashboard-change negative">-5.1%</div>
      </div>
      <div class="dashboard-card" data-metric="avgResponseTime">
        <div class="dashboard-label">平均响应时间</div>
        <div class="dashboard-value">28<span style="font-size: 14px">分钟</span></div>
        <div class="dashboard-change positive">-15%</div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="chart-container">
      <div class="chart-box"><h2>2024年月度成交数据</h2><canvas id="monthlyChart"></canvas></div>
      <div class="chart-box"><h2>近30天日度成交趋势</h2><canvas id="dailyChart"></canvas></div>
      <div class="chart-box2"><h2>产品类别成交占比</h2><canvas id="categoryChart"></canvas></div>
    </div>

    <div class="clear"></div>

    <!-- 供应商排行榜 / 品类热度榜 -->
    <div class="ranking-container" style="display: flex; gap: 20px; margin: 20px 0;">
      <div class="supplier-ranking" style="flex: 2;">
        <h3 style="margin-bottom: 20px; display: flex; align-items: center;">
          <i class="layui-icon" style="color: #ffd700; margin-right: 10px;">&#xe657;</i>
          本月供应商排行榜
          <button id="refreshRanking"><i class="layui-icon">&#xe669;</i> 刷新</button>
        </h3>
        <div class="progress-container">
          <div style="display: flex; justify-content: space-between; font-size: 12px; color: #666;">
            <span>更新于：<span id="rankingUpdateTime">刚刚</span></span>
            <span>数据统计周期：本月</span>
          </div>
        </div>
        <table class="ranking-table">
          <thead>
            <tr><th width="60">排名</th><th>供应商</th><th width="120">成交额</th><th width="100">响应速度</th><th width="80">信誉</th></tr>
          </thead>
          <tbody id="rankingBody"></tbody>
        </table>
      </div>

      <div class="category-hot-rank" style="flex: 1; min-width: 300px;">
        <h3 style="margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between;">
          <span style="display: flex; align-items: center;">
            <i class="layui-icon" style="color: #ff6b6b; margin-right: 10px;">&#xe756;</i>
            热门供应品类
          </span>
          <button id="refreshCategoryRank"><i class="layui-icon">&#xe669;</i> 刷新</button>
        </h3>
        <div class="category-filter" style="margin-bottom: 15px;">
          <div style="display: flex; gap: 5px; font-size: 12px;">
            <button class="filter-btn active" data-period="month">本月</button>
            <button class="filter-btn" data-period="quarter">本季</button>
            <button class="filter-btn" data-period="year">本年</button>
          </div>
        </div>
        <div id="categoryRankBody" class="hot-category-list"></div>
      </div>
    </div>

    <!-- 供应商风险评估系统 -->
    <div class="risk-assessment" style="display: none">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe716;</i>
        供应商风险评估
      </h4>
      <div class="risk-indicators">
        <div class="risk-item" data-risk="delivery"><span>交货准时率</span><div class="risk-progress" data-value="92"></div></div>
        <div class="risk-item" data-risk="quality"><span>质量合格率</span><div class="risk-progress" data-value="98"></div></div>
        <div class="risk-item" data-risk="price"><span>价格稳定性</span><div class="risk-progress" data-value="85"></div></div>
        <div class="risk-item" data-risk="response"><span>服务响应度</span><div class="risk-progress" data-value="88"></div></div>
      </div>
    </div>

    <div class="clear"></div>

    <!-- 价格趋势分析 -->
    <div class="price-trend" style="display: none">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe65e;</i>
        价格趋势分析
      </h4>
      <div class="trend-selector">
        <select id="trendPeriod" class="search-input" style="width: 200px;">
          <option value="7d">近7天</option>
          <option value="30d">近30天</option>
          <option value="90d">近90天</option>
          <option value="180d">近180天</option>
        </select>
      </div>
      <canvas id="priceTrendChart" style="width: 100%; height: 300px;"></canvas>
      <div id="trendInsights" class="trend-insights"><p><i class="layui-icon">&#xe60c;</i> 分析中...</p></div>
    </div>

    <!-- 样品申请管理 -->
    <div class="sample-management" style="display: none">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe60d;</i>
        样品中心
      </h4>
      <div class="sample-actions">
        <button class="sample-btn" data-action="apply" id="applySampleBtn"><i class="layui-icon">&#xe654;</i> 申请样品</button>
        <button class="sample-btn" data-action="track" id="trackSampleBtn"><i class="layui-icon">&#xe615;</i> 跟踪样品</button>
        <button class="sample-btn" data-action="history" id="sampleHistoryBtn"><i class="layui-icon">&#xe60a;</i> 历史记录</button>
        <button class="sample-btn" data-action="guide" id="sampleGuideBtn"><i class="layui-icon">&#xe60c;</i> 申请指南</button>
      </div>
    </div>

    <!-- 市场情报分析 -->
    <div class="market-intelligence">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe62c;</i>
        市场情报
      </h4>
      <div class="intelligence-items">
        <div class="intel-item">
          <div class="intel-icon">📈</div>
          <div class="intel-content">
            <strong>电容器价格预测上涨</strong>
            <p style="margin: 5px 0 0; font-size: 13px; color: #666;">据行业分析，MLCC电容器价格下周预计上涨3-5%，建议提前备货</p>
            <div style="font-size: 12px; color: #999; margin-top: 5px;">来源：行业报告 | 更新时间：2024-11-28</div>
          </div>
        </div>
        <div class="intel-item">
          <div class="intel-icon">⚠️</div>
          <div class="intel-content">
            <strong>STM32芯片供货紧张</strong>
            <p style="margin: 5px 0 0; font-size: 13px; color: #666;">由于产能调整，STM32F系列芯片供货周期延长至12周，建议寻找替代方案</p>
            <div style="font-size: 12px; color: #999; margin-top: 5px;">来源：供应商通知 | 更新时间：2024-11-27</div>
          </div>
        </div>
        <div class="intel-item">
          <div class="intel-icon">🎯</div>
          <div class="intel-content">
            <strong>传感器技术新突破</strong>
            <p style="margin: 5px 0 0; font-size: 13px; color: #666;">新型MEMS传感器精度提升30%，成本下降15%，即将大规模应用</p>
            <div style="font-size: 12px; color: #999; margin-top: 5px;">来源：技术动态 | 更新时间：2024-11-26</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 采购交流社区 -->
    <div class="procurement-community">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe613;</i>
        采购交流圈
      </h4>
      <div class="community-posts">
        <div class="post">
          <div class="post-header"><span class="user">张先生（电子制造）</span><span class="time">2小时前</span></div>
          <div class="post-content">
            <p>急需100K的STM32F103C8T6，交期要求2周内，有稳定资源的供应商请联系！</p>
            <div class="tabbox"><span>集成电路</span><span>紧急采购</span></div>
          </div>
        </div>
        <div class="post">
          <div class="post-header"><span class="user">李女士（设备厂商）</span><span class="time">5小时前</span></div>
          <div class="post-content">
            <p>寻找高质量的USB Type-C连接器供应商，要求通过USB-IF认证，月需求50K</p>
            <div class="tabbox"><span>连接器</span><span>认证要求</span></div>
          </div>
        </div>
      </div>
      <div style="text-align: center; margin-top: 15px;">
        <button id="postNewQuestion" class="search-btn" style="padding: 8px 20px;"><i class="layui-icon">&#xe654;</i> 发布新问题</button>
      </div>
    </div>
    <div class="clear"></div>

    <!-- 协作看板 -->
    <div class="collaboration-board" style="display: none">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe654;</i>
        协作看板
      </h4>
      <div class="board-columns">
        <div class="column">
          <h5>待报价 (2)</h5>
          <div class="card" draggable="true" data-id="rfq-001"><div style="font-weight: 500;">RFQ-001</div><div style="font-size: 12px; color: #666;">电容器 100μF</div></div>
          <div class="card" draggable="true" data-id="rfq-002"><div style="font-weight: 500;">RFQ-002</div><div style="font-size: 12px; color: #666;">电阻器 10KΩ</div></div>
        </div>
        <div class="column">
          <h5>报价中 (1)</h5>
          <div class="card" draggable="true" data-id="rfq-003"><div style="font-weight: 500;">RFQ-003</div><div style="font-size: 12px; color: #666;">传感器模块</div></div>
        </div>
        <div class="column">
          <h5>已成交 (1)</h5>
          <div class="card" draggable="true" data-id="rfq-004"><div style="font-weight: 500;">RFQ-004</div><div style="font-size: 12px; color: #666;">PCB板 1000片</div></div>
        </div>
      </div>
    </div>

    <!-- 供应分类 -->
    <div class="supply-demand-container">
      <div class="supply-section">
        <div class="section-header">
          <h2><span class="icon-supply"></span>供应分类</h2>
          <p>实时价格 · 趋势洞察 · 优质货源</p>
        </div>
        <div class="category-grid">
          <div class="main-category-card" style="min-height: 200px">
            <div class="category-header">
              <span class="hot"><i class="layui-icon">&#xe756;</i></span>
              <div class="category-info">
                <NuxtLink to="/supply"><h3>热门分类</h3></NuxtLink>
                <span class="badge"> </span>
              </div>
            </div>
            <div class="subcategories">
              <NuxtLink v-for="s in scate" :key="s.id" :to="`/supply?cid=${s.id}`" :title="s.name" class="subcategory-item">
                <span>{{ s.name }}</span>
                <span class="arrow-right"></span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <div class="demand-section">
        <div class="section-header">
          <h2><span class="icon-demand"></span>求购分类</h2>
          <p>快速匹配 · 精准对接 · 海量买家</p>
        </div>
        <div class="category-grid">
          <div class="main-category-card" style="min-height: 200px">
            <div class="category-header">
              <span class="hot"><i class="layui-icon">&#xe756;</i></span>
              <div class="category-info">
                <NuxtLink to="/purchase"><h3>热门分类</h3></NuxtLink>
                <span class="badge"> </span>
              </div>
            </div>
            <div class="subcategories">
              <NuxtLink v-for="s in pcate" :key="s.id" :to="`/purchase?cid=${s.id}`" :title="s.name" class="subcategory-item">
                <span>{{ s.name }}</span>
                <span class="arrow-right"></span>
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>

      <div class="ad-banner" style="display: none">
        <a v-if="gg2" :href="gg2.target_url || 'javascript:;'" target="_blank" :title="gg2.name">
          <img :src="gg2.pic_url" :alt="gg2.name">
        </a>
      </div>
    </div>

    <!-- 个性化推荐增强 -->
    <div class="personalized-recommendations">
      <h4 style="margin-bottom: 15px; display: flex; align-items: center;">
        <i class="layui-icon" style="color: #4a6baf; margin-right: 10px;">&#xe6b2;</i>
        为您推荐
      </h4>
      <div class="recommendation-tabs">
        <button class="tab-btn active" data-type="browsing">浏览历史</button>
        <button class="tab-btn" data-type="purchase">采购偏好</button>
        <button class="tab-btn" data-type="similar">相似用户</button>
        <button class="tab-btn" data-type="hot">热门趋势</button>
      </div>
      <div id="personalizedRecommendations"></div>
    </div>
  </div>

  <div class="clear"></div>

  <!-- 批量采购计算器 -->
  <div id="batchCalculator" class="batch-calculator">
    <div id="toggleCalculatorBtn" class="calculator-toggle">
      <i class="layui-icon">&#xe61a;</i>
      计算器
    </div>
    <h4 style="margin-bottom: 15px; color: #4a6baf;">批量采购计算器</h4>
    <div style="margin-bottom: 15px;">
      <label style="display: block; margin-bottom: 5px; font-size: 13px;">单价（元）</label>
      <input id="unitPrice" class="search-input" type="number" placeholder="输入单价" style="width: 100%;" value="0.85">
    </div>
    <div style="margin-bottom: 15px;">
      <label style="display: block; margin-bottom: 5px; font-size: 13px;">采购数量</label>
      <input id="purchaseQuantity" class="search-input" type="number" placeholder="输入数量" style="width: 100%;" value="1000">
    </div>
    <div style="margin-bottom: 15px;">
      <label style="display: block; margin-bottom: 5px; font-size: 13px;">折扣 (%)</label>
      <input id="discountRate" class="search-input" type="number" placeholder="输入折扣" style="width: 100%;" value="0" min="0" max="100">
    </div>
    <div style="margin-bottom: 15px;">
      <label style="display: block; margin-bottom: 5px; font-size: 13px;">运费（元）</label>
      <input id="shippingCost" class="search-input" type="number" placeholder="输入运费" style="width: 100%;" value="0">
    </div>
    <button id="calculateBtn" class="search-btn" style="width: 100%; margin-bottom: 15px;"><i class="layui-icon">&#xe668;</i> 计算总价</button>
  </div>

  <!-- 消息通知按钮 -->
  <div class="notification-floating">
    <div class="notification-btn" @click="noticePanel = !noticePanel">
      <i class="layui-icon">&#xe667;</i>
      <div class="notification-badge">3</div>
    </div>
  </div>

  <div id="notificationPanel" class="notification-panel" :style="{ display: noticePanel ? 'block' : 'none' }">
    <div class="notification-header">
      <div><i class="layui-icon">&#xe667;</i><span style="margin-left: 8px;">消息通知</span></div>
      <button class="notification-btn1" style="background: none; border: none; color: white; cursor: pointer; font-size: 20px;" @click="noticePanel = false">&times;</button>
    </div>
    <div class="notification-list"></div>
  </div>

  <!-- 发布需求弹窗 -->
  <div id="modal" class="modal-overlay" :style="{ display: showPublish ? 'block' : 'none' }">
    <div class="modal-content">
      <span class="modal-close" @click="showPublish = false">×</span>
      <dl v-if="!loggedIn" class="llj">
        <span class="note"> 您还未登录，为了方便您查看管理采购信息，请点击 <NuxtLink to="/login">登录</NuxtLink> / <NuxtLink to="/register">注册</NuxtLink> </span>
      </dl>
      <h3 style="text-align: center; margin-bottom: 20px;">发布需求信息</h3>
      <form id="demandForm" autocomplete="off" @submit.prevent="submitPublish">
        <dl class="llj">
          <label class="lbl">需求标题</label>
          <input v-model.trim="form.title" class="llinp" type="text" name="title" required>
        </dl>
        <dl class="llj">
          <label class="lbl">需求内容</label>
          <textarea v-model.trim="form.details" class="loi" name="details" required></textarea>
        </dl>
        <dl class="llj">
          <label class="lbl">需求分类</label>
          <select v-model="form.parent_id" class="sle2" name="parent_id" required @change="loadSubCates">
            <option value="">请选择一级分类...</option>
            <option v-for="c in parentCategories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </dl>
        <dl class="llj">
          <label class="lbl">二级分类</label>
          <select v-model="form.category_id" class="sle2" name="category_id" :disabled="!subCates.length">
            <option value="">请先选择一级分类</option>
            <option v-for="c in subCates" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </dl>
        <dl class="llj">
          <label class="lbl">手机号<span style="color:red">（保密）</span></label>
          <input v-model.trim="form.mobile" class="llinp" type="text" name="mobile" maxlength="11" placeholder="对外保密" required>
        </dl>
        <dl class="llj">
          <button type="submit" class="sub1">提交审核</button>
        </dl>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
usePageCss('supply')
const router = useRouter()
const { loggedIn } = useAuth()

const img = (n: string) => `/statics/home/default/image/${n}`

const list = ref<any[]>([])
const plist = ref<any[]>([])
const parentCategories = ref<any[]>([])
const scate = ref<any[]>([])
const pcate = ref<any[]>([])
const city = ref<any[]>([])
const gg1 = ref<any>(null)
const gg2 = ref<any>(null)

const noticeOpen = ref(true)
const noticePanel = ref(false)
const filterOpen = ref(false)
const keyword = ref('')
const filter = reactive<{ category: any; min: any; max: any; region: any; levels: string[]; stock: string[]; trade: string[] }>({
  category: '', min: '', max: '', region: '', levels: [], stock: [], trade: []
})

async function load() {
  try {
    const d = await apiGet<any>('/api/webSupply/index', { limit: 20 })
    list.value = d.list?.data || []
    plist.value = d.plist || []
    parentCategories.value = d.parentCategories || []
    scate.value = d.scate || []
    pcate.value = d.pcate || []
    city.value = d.city || []
    gg1.value = d.gg1 || null
    gg2.value = d.gg2 || null
  } catch {
    list.value = []
  }
}

function goSearch() {
  router.push({ path: '/search', query: keyword.value ? { keyword: keyword.value } : {} })
}
function applyFilter() {
  const q: Record<string, any> = {}
  if (keyword.value) q.keyword = keyword.value
  if (filter.category) q.cid = filter.category
  if (filter.min) q.minprice = filter.min
  if (filter.max) q.maxprice = filter.max
  router.push({ path: '/search', query: q })
}
function resetFilter() {
  filter.category = ''
  filter.min = ''
  filter.max = ''
  filter.region = ''
  filter.levels = []
  filter.stock = []
  filter.trade = []
}

const showPublish = ref(false)
const subCates = ref<any[]>([])
const form = reactive({ title: '', details: '', parent_id: '', category_id: '', mobile: '' })

async function loadSubCates() {
  form.category_id = ''
  subCates.value = []
  if (!form.parent_id) return
  try {
    const d = await apiGet<any>('/api/webSupply/getSubCategories', { parent_id: form.parent_id })
    subCates.value = Array.isArray(d) ? d : d?.list || []
  } catch {
    subCates.value = []
  }
}

async function submitPublish() {
  try {
    const r: any = await apiPost('/api/webPurchase/fasesave', {
      title: form.title,
      details: form.details,
      parent_id: form.parent_id,
      category_id: form.category_id || form.parent_id,
      mobile: form.mobile
    })
    if (import.meta.client) alert(r?.msg || '需求提交成功，等待审核')
    showPublish.value = false
    form.title = ''
    form.details = ''
    form.parent_id = ''
    form.category_id = ''
    form.mobile = ''
    subCates.value = []
  } catch (e: any) {
    if (import.meta.client) alert(e?.message || '提交失败')
  }
}

useHead({ title: '供应商品 - 电子元器件B2B平台' })
await load()
</script>
