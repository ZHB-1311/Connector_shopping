<template>
	<view class="flash-sale">
		<!-- 头部 -->
		<view class="sk-head">
			<view class="sk-head__bg"></view>
			<view class="sk-head__row">
				<view class="sk-head__brand">
					<image class="sk-head__ico" src="../../static/hotsale.png" mode="aspectFit"></image>
					<view class="sk-head__txt">
						<text class="sk-head__ttl">限时秒杀</text>
						<text class="sk-head__sub">整点开抢 · 限量特价</text>
					</view>
				</view>
				<text class="sk-head__badge">{{ activeSlotLabel }}</text>
			</view>
		</view>

		<!-- 场次 -->
		<scroll-view class="sk-times" scroll-x scroll-with-animation :scroll-left="scrollLeft">
			<view class="sk-times__inner">
				<view
					v-for="(item, index) in timeList"
					:key="index"
					class="sk-time"
					:class="active == index ? 'is-on' : ''"
					:id="'sort' + index"
					@tap="setTimeList(item, index)"
				>
					<text class="sk-time__h">{{ item.start_hour }}</text>
					<text class="sk-time__s" v-if="item.status == 2">进行中</text>
					<text class="sk-time__s" v-else-if="item.status == 1">即将开始</text>
					<text class="sk-time__s" v-else>已结束</text>
				</view>
			</view>
		</scroll-view>

		<!-- 商品列表 -->
		<view class="sk-list">
			<view v-for="(item, index) in seckillList" :key="index" class="sk-item" @tap="seckillDetailPage(item)">
				<view class="sk-item__pic">
					<image :src="item.pic" mode="aspectFill"></image>
				</view>

				<view class="sk-item__body">
					<text class="sk-item__name">{{ item.name }}</text>

					<view class="sk-item__price">
						<text class="sk-item__cur">￥<text class="sk-item__cur-num">{{ item.seckill_price }}</text></text>
						<text class="sk-item__old">￥{{ item.original_price }}</text>
					</view>

					<view class="sk-item__limit">
						<text>限量 {{ item.stock }} 件</text>
						<text class="sk-item__sold">已抢 {{ getProgress(item) }}%</text>
					</view>

					<view class="sk-item__bar">
						<view class="sk-item__bar-in" :style="'width:' + getProgress(item) + '%;'"></view>
					</view>
				</view>

				<view class="sk-item__act">
					<view class="sk-item__btn is-running" v-if="nowStatus == 2">立即抢购</view>
					<view class="sk-item__btn is-wait" v-else-if="nowStatus == 1">未开始</view>
					<view class="sk-item__btn is-end" v-else>已结束</view>
				</view>
			</view>

			<xw-empty :isShow="seckillList.length == 0" text="本场次暂无秒杀商品" textColor="#909399"></xw-empty>
		</view>

		<uni-load-more :status="loadingType"></uni-load-more>
	</view>
</template>

<script>
	import uniLoadMore from '@/components/uni-load-more/uni-load-more.vue';
	export default {
		components: {
			uniLoadMore
		},
		data() {
			return {
				loadingType: 'more', // 加载更多状态
				timeList: [],
				active: 1,
				scrollLeft: 0,
				seckillList: [],
				seachForm: {
					page: 1,
					limit: 6,
					time: ''
				},
				nowStatus: 2
			}
		},
		computed: {
			// 当前场次文案
			activeSlotLabel() {
				const t = this.timeList[this.active]
				if (!t) return '进行中'
				if (t.status == 2) return '进行中'
				return t.status == 1 ? '即将开始' : '已结束'
			}
		},
		// 分享给好友
		onShareAppMessage(res) {
			return {
				title: 'SparkShop商城',
				path: '/pages/seckill/index'
			}
		},
		// 分享到朋友圈
		onShareTimeline() {
			return {
				title: 'SparkShop商城',
				path: '/pages/seckill/index'
			};
		},
		mounted() {
			this.getSeckillGoods()
		},
		methods: {
			// 计算进度百分比
			getProgress(item) {
				const sales = Number(item.sales) || 0;
				const stock = Number(item.stock) || 0;
				const total = stock + sales;

				if (total === 0) return 0;

				const percentage = (sales / total) * 100;
				return Math.round(percentage);
			},
			// 切换场次
			setTimeList(item, index) {
				this.nowStatus = item.status
				this.active = index
				this.seachForm.time = item.start_hour
				this.seachForm.page = 1
				this.loadingType = 'more'
				this.getSeckillGoods()
			},
			// 去商品详情
			seckillDetailPage(item) {
				uni.navigateTo({
					url: '/pages/seckill/product?id=' + item.id
				})
			},
			// 获取秒杀商品
			async getSeckillGoods(type) {
				let res = await this.$api.seckill.list.get(this.seachForm)
				if (type == 'refresh') {
					uni.stopPullDownRefresh()
				}

				if (type == 'more') {
					if (res.data.list.data.length > 0) {
						this.seckillList = this.seckillList.concat(res.data.list.data)
					} else {
						this.loadingType = 'empty'
					}
				} else {
					this.seckillList = res.data.list.data
					if (this.seckillList.length == 0) {
						this.loadingType = 'empty'
					}
					this.timeList = res.data.time_line
					this.active = res.data.active
				}
			},
			// 下拉刷新
			onPullDownRefresh() {
				this.seachForm.page = 1
				this.getSeckillGoods('refresh')
			},
			// 加载更多
			onReachBottom() {
				this.seachForm.page += 1
				this.getSeckillGoods('more')
			},
		}
	}
</script>

<style scoped>
	page {
		background: #f5f6f8;
	}

	.flash-sale {
		min-height: 100vh;
		padding-bottom: 60rpx;
		background: #f5f6f8;
	}

	/* ---------- 头部 ---------- */
	.sk-head {
		position: relative;
		padding: 32rpx 30rpx 40rpx;
		overflow: hidden;
	}
	.sk-head__bg {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: linear-gradient(135deg, #e93323 0%, #ff7931 100%);
	}
	.sk-head__row {
		position: relative;
		z-index: 1;
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.sk-head__brand {
		display: flex;
		align-items: center;
	}
	.sk-head__ico {
		width: 56rpx;
		height: 56rpx;
		margin-right: 16rpx;
	}
	.sk-head__txt {
		display: flex;
		flex-direction: column;
	}
	.sk-head__ttl {
		font-size: 38rpx;
		font-weight: 700;
		color: #fff;
		line-height: 1.2;
	}
	.sk-head__sub {
		margin-top: 6rpx;
		font-size: 22rpx;
		color: rgba(255, 255, 255, 0.82);
	}
	.sk-head__badge {
		padding: 8rpx 20rpx;
		border-radius: 999rpx;
		background: rgba(255, 255, 255, 0.22);
		font-size: 22rpx;
		color: #fff;
	}

	/* ---------- 场次 ---------- */
	.sk-times {
		position: relative;
		margin: -20rpx 20rpx 0;
		padding: 12rpx 8rpx;
		border-radius: 20rpx;
		background: #fff;
		box-shadow: 0 6rpx 20rpx rgba(11, 31, 51, 0.06);
		white-space: nowrap;
	}
	.sk-times__inner {
		display: inline-flex;
		align-items: center;
	}
	.sk-time {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-width: 132rpx;
		height: 96rpx;
		margin-right: 8rpx;
		border-radius: 16rpx;
		transition: background 0.2s ease;
	}
	.sk-time__h {
		font-size: 32rpx;
		font-weight: 700;
		color: #333;
		line-height: 1.2;
	}
	.sk-time__s {
		margin-top: 4rpx;
		font-size: 20rpx;
		color: #909399;
	}
	.sk-time.is-on {
		background: linear-gradient(135deg, #e93323 0%, #ff7931 100%);
	}
	.sk-time.is-on .sk-time__h,
	.sk-time.is-on .sk-time__s {
		color: #fff;
	}

	/* ---------- 列表 ---------- */
	.sk-list {
		padding: 20rpx;
	}
	.sk-item {
		display: flex;
		align-items: center;
		padding: 22rpx;
		margin-bottom: 20rpx;
		border-radius: 20rpx;
		background: #fff;
		box-shadow: 0 6rpx 20rpx rgba(11, 31, 51, 0.05);
	}
	.sk-item:active {
		background: #fafbfc;
	}
	.sk-item__pic {
		flex: none;
		width: 180rpx;
		height: 180rpx;
		margin-right: 22rpx;
		border-radius: 14rpx;
		background: #f5f6f8;
		overflow: hidden;
	}
	.sk-item__pic image {
		width: 100%;
		height: 100%;
		border-radius: 14rpx;
	}
	.sk-item__body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.sk-item__name {
		font-size: 28rpx;
		color: #333;
		line-height: 1.4;
		overflow: hidden;
		text-overflow: ellipsis;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
	}
	.sk-item__price {
		display: flex;
		align-items: baseline;
		margin-top: 14rpx;
	}
	.sk-item__cur {
		font-size: 24rpx;
		color: #e93323;
		font-weight: 500;
	}
	.sk-item__cur-num {
		font-size: 40rpx;
		font-weight: 700;
	}
	.sk-item__old {
		margin-left: 14rpx;
		font-size: 22rpx;
		color: #909399;
		text-decoration: line-through;
	}
	.sk-item__limit {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 14rpx;
		font-size: 22rpx;
		color: #909399;
	}
	.sk-item__sold {
		color: #e93323;
	}
	.sk-item__bar {
		height: 14rpx;
		margin-top: 10rpx;
		border-radius: 999rpx;
		background: #ffeceb;
		overflow: hidden;
	}
	.sk-item__bar-in {
		height: 100%;
		border-radius: 999rpx;
		background: linear-gradient(90deg, #e93323 0%, #ff7931 100%);
		transition: width 0.4s ease;
	}
	.sk-item__act {
		flex: none;
		margin-left: 18rpx;
	}
	.sk-item__btn {
		min-width: 148rpx;
		height: 58rpx;
		line-height: 58rpx;
		text-align: center;
		border-radius: 999rpx;
		font-size: 26rpx;
		color: #fff;
		background: #c0c4cc;
	}
	.sk-item__btn.is-running {
		background: linear-gradient(90deg, #e93323 0%, #ff7931 100%);
	}
	.sk-item__btn.is-wait {
		background: #ffb020;
	}
	.sk-item__btn.is-end {
		background: #c0c4cc;
	}
</style>
