<template>
	<view class="container">
		<!-- 状态卡 -->
		<div class="header-card">
			<div class="headerCon">
				<div class="status-line">{{ order.status_txt }}</div>
				<div class="sub-line" v-if="order.status >= 4 && order.delivery_no">
					{{ order.delivery_name || '已发货' }}　{{ order.delivery_no }}
				</div>
				<div class="sub-line" v-else-if="order.status == 3">商家准备发货中</div>
			</div>
		</div>

		<!-- 商品卡 -->
		<view class="goods-card acea-row" v-if="order.order_no">
			<view class='pictrue'>
				<image :src='fullImg(order.image)' mode="aspectFill"></image>
			</view>
			<view class='text'>
				<view class='name'>{{ order.name }}</view>
				<view class="num font-color">{{ order.integral }} 积分 × {{ order.num }}</view>
			</view>
		</view>

		<!-- 订单信息 -->
		<view class="info-card" v-if="order.order_no">
			<view class="row"><text class="label">订单号</text><text>{{ order.order_no }}</text></view>
			<view class="row"><text class="label">兑换时间</text><text>{{ order.create_time }}</text></view>
			<view class="row" v-if="order.delivery_time"><text class="label">发货时间</text><text>{{ order.delivery_time }}</text></view>
			<view class="row" v-if="order.received_time"><text class="label">收货时间</text><text>{{ order.received_time }}</text></view>
		</view>

		<!-- 收货信息（下单时的地址快照） -->
		<view class="info-card" v-if="addr">
			<view class="card-title">收货信息</view>
			<view class="row"><text class="label">收货人</text><text>{{ addr.name }}　{{ addr.phone }}</text></view>
			<view class="row"><text class="label">地址</text><text>{{ addrText }}</text></view>
		</view>

		<!-- 底部操作 -->
		<view class="footer acea-row row-between-wrapper" v-if="order.status == 4">
			<view class="tip">商品已发出，请注意查收</view>
			<view class="btn bg-color" @tap="doReceived">确认收货</view>
		</view>
	</view>
</template>

<script>
	import {
		BASE_URL
	} from '@/config/app';

	export default {
		data() {
			return {
				id: 0,
				order: {}
			}
		},
		computed: {
			// addr：下单时的收货地址快照（后端已反 JSON）
			addr() {
				return this.order.address_info || null;
			},
			// addrText：省市区详址拼接
			addrText() {
				let a = this.addr;
				if (!a) return '';
				return [a.province, a.city, a.county, a.detail].filter(Boolean).join(' ');
			}
		},
		onLoad(options) {
			this.id = parseInt(options.id || 0);
			this.loadDetail();
		},
		methods: {
			// fullImg：商品图补全域名（库里存的是 /storage 相对路径）
			fullImg(path) {
				if (!path) return '/static/missing-face.png';
				return path.indexOf('http') === 0 ? path : BASE_URL + path;
			},
			// loadDetail：读取积分订单详情（仅本人订单可见）
			async loadDetail() {
				let res = await this.$api.integral.orderDetail.get({ id: this.id });
				if (res.code != 0) {
					uni.showToast({ title: res.msg || '订单信息错误', icon: 'none' });
					return;
				}
				this.order = res.data.order || {};
			},
			// doReceived：确认收货，成功后返回订单列表并刷新
			async doReceived() {
				let that = this;
				uni.showModal({
					title: '确认收货',
					content: '确认已收到商品？',
					success: async (m) => {
						if (!m.confirm) return;
						let res = await that.$api.integral.doReceived.post({ id: that.id });
						if (res.code == 0) {
							uni.showToast({ title: '确认收货成功', icon: 'success' });
							setTimeout(() => {
								uni.redirectTo({ url: '/pages/integral/order?status=6' });
							}, 800);
						} else {
							uni.showToast({ title: res.msg || '操作失败', icon: 'none' });
						}
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.container {
		background-color: #f4f4f4;
		padding: 16px 15px 130rpx 15px;
		min-height: 100%;
		width: 100%;
		box-sizing: border-box;
	}
	.header-card {
		height: 130px;
		width: 100%;
		background: #e93323;
		border-radius: 10px;
	}
	.header-card .headerCon {
		background-image: url('@/static/balance_bg.png');
		background-repeat: no-repeat;
		background-size: 100%;
		height: 100%;
		width: 100%;
		padding: 30px 20px 14px 20px;
		box-sizing: border-box;
	}
	.status-line {
		color: #fff;
		font-size: 20px;
		font-weight: bold;
	}
	.sub-line {
		color: hsla(0,0%,100%,.8);
		font-size: 13px;
		margin-top: 10px;
	}
	.acea-row {
		display: flex;
		flex-wrap: wrap;
	}
	.goods-card {
		background: #fff;
		border-radius: 10rpx;
		margin-top: 15rpx;
		padding: 20rpx 24rpx;
		.pictrue {
			width: 130rpx;
			height: 130rpx;
			border-radius: 8rpx;
			overflow: hidden;
			background: #f7f7f7;
			image { width: 100%; height: 100%; }
		}
		.text {
			flex: 1;
			padding-left: 20rpx;
			.name {
				font-size: 28rpx;
				color: #282828;
				width: 100%;
			}
			.num {
				font-size: 26rpx;
				margin-top: 12rpx;
			}
		}
	}
	.info-card {
		background: #fff;
		border-radius: 10rpx;
		margin-top: 15rpx;
		padding: 10rpx 24rpx;
		.card-title {
			font-size: 28rpx;
			color: #282828;
			font-weight: bold;
			padding: 16rpx 0 4rpx;
		}
		.row {
			display: flex;
			padding: 16rpx 0;
			font-size: 26rpx;
			border-bottom: 1px solid #f8f8f8;
			&:last-child { border-bottom: none; }
			.label {
				width: 150rpx;
				color: #999;
				flex-shrink: 0;
			}
			text:last-child {
				flex: 1;
				color: #282828;
				word-break: break-all;
			}
		}
	}
	.acea-row.row-between-wrapper {
		-webkit-box-align: center;
		align-items: center;
		-webkit-box-pack: justify;
		justify-content: space-between;
		display: flex;
		flex-wrap: wrap;
	}
	.footer {
		position: fixed;
		left: 0;
		bottom: 0;
		width: 100%;
		height: 100rpx;
		background: #fff;
		padding: 0 30rpx;
		box-sizing: border-box;
		box-shadow: 0 -2rpx 10rpx rgba(0,0,0,.05);
		.tip { font-size: 26rpx; color: #666; }
		.btn {
			width: 220rpx;
			height: 72rpx;
			border-radius: 36rpx;
			color: #fff;
			font-size: 28rpx;
			text-align: center;
			line-height: 72rpx;
		}
	}
	.bg-color {background-color: #e93323;}
	.font-color {color: #e93323 !important}
</style>
