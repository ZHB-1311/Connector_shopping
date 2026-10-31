<template>
	<view class="container">
		<!-- 商品图 -->
		<view class="pic-box">
			<image :src="fullImg(goods.image)" mode="aspectFill"></image>
		</view>

		<!-- 信息卡 -->
		<view class="info-card">
			<view class="name">{{ goods.name }}</view>
			<view class="price-row">
				<text class="integral">{{ goods.integral }}</text>
				<text class="unit">积分</text>
				<text class="stock" v-if="goods.once_buy_limit > 0">限兑 {{ goods.once_buy_limit }} 件</text>
			</view>
			<view class="meta">已兑 {{ goods.sales || 0 }} · 库存 {{ goods.stock || 0 }}</view>
			<view class="sdesc" v-if="goods.sdesc">{{ goods.sdesc }}</view>
		</view>

		<!-- 图文介绍 -->
		<view class="desc-card" v-if="goods.desctxt">
			<view class="desc-title">商品介绍</view>
			<view class="desc-content">
				<rich-text :nodes="goods.desctxt"></rich-text>
			</view>
		</view>

		<!-- 底部兑换条 -->
		<view class="footer acea-row row-between-wrapper">
			<view class="my-integral">我的积分：<text class="font-color">{{ myIntegral }}</text></view>
			<view class="btn bg-color" @tap="openExchange">立即兑换</view>
		</view>

		<!-- 选地址弹层 -->
		<view class="mask" v-if="showAddress" @tap="showAddress = false"></view>
		<view class="popup" v-if="showAddress">
			<view class="popup-title">选择收货地址</view>
			<scroll-view scroll-y class="popup-list">
				<view class="addr-item acea-row row-between-wrapper" v-for="(a, idx) in addressList" :key="a.id"
					@tap="selectedAddress = a.id">
					<view class="addr-info">
						<view class="line1">{{ a.province }}{{ a.city }}{{ a.county }}{{ a.detail }}</view>
						<view class="addr-user">{{ a.name }} {{ a.phone }}</view>
					</view>
					<view class="radio" :class="{ on: selectedAddress == a.id }"></view>
				</view>
				<xw-empty :isShow="addressList.length == 0" text="暂无收货地址，请先到「我的-我的地址」添加" textColor="#777777"
					style="margin: 0 auto;"></xw-empty>
			</scroll-view>
			<view class="popup-btn bg-color" @tap="doExchange">确认兑换</view>
		</view>
	</view>
</template>

<script>
	import xwEmpty from '@/components/xw-empty/xw-empty';
	import {
		BASE_URL
	} from '@/config/app';
	import {
		goLogin
	} from '@/libs/login';

	export default {
		components: {
			xwEmpty
		},
		data() {
			return {
				id: 0,
				goods: {},
				myIntegral: 0,
				showAddress: false,
				addressList: [],
				selectedAddress: 0
			}
		},
		onLoad(options) {
			this.id = parseInt(options.id || 0);
			this.loadGoods();
		},
		methods: {
			// fullImg：商品图补全域名（库里存的是 /storage 相对路径）
			fullImg(path) {
				if (!path) return '/static/missing-face.png';
				return path.indexOf('http') === 0 ? path : BASE_URL + path;
			},
			// loadGoods：读取积分商品详情与我的可用积分
			async loadGoods() {
				let res = await this.$api.integral.goods.get({ id: this.id });
				if (res.code != 0) {
					uni.showToast({ title: res.msg || '商品不存在', icon: 'none' });
					return;
				}
				this.goods = res.data;

				// 顶部展示当前积分：复用商城首页接口返回的用户信息
				let home = await this.$api.integral.index.get({ page: 1, limit: 1 });
				if (home.code == 0 && home.data.info) {
					this.myIntegral = home.data.info.integral || 0;
				}
			},
			// openExchange：点立即兑换，先校验登录再拉地址列表弹出选址层
			async openExchange() {
				if (!this.$store.getters.isLogin) {
					goLogin();
					return;
				}
				if ((this.goods.stock || 0) < 1) {
					uni.showToast({ title: '库存不足', icon: 'none' });
					return;
				}
				this.showAddress = true;
				let res = await this.$api.address.info.get();
				let list = res.data || [];
				this.addressList = list;
				// 默认选中默认地址或第一个
				let def = list.find(a => a.is_default == 1) || list[0];
				this.selectedAddress = def ? def.id : 0;
			},
			// doExchange：确认兑换（数量固定 1，纯积分），成功后跳积分订单页
			async doExchange() {
				if (!this.selectedAddress) {
					uni.showToast({ title: '请选择收货地址', icon: 'none' });
					return;
				}
				uni.showLoading({ title: '兑换中' });
				let res = await this.$api.integral.exchange.post({
					id: this.id,
					num: 1,
					aid: this.selectedAddress
				});
				uni.hideLoading();
				if (res.code == 0) {
					this.showAddress = false;
					uni.showToast({ title: '兑换成功', icon: 'success' });
					setTimeout(() => {
						uni.redirectTo({ url: '/pages/integral/order' });
					}, 800);
				} else {
					uni.showToast({ title: res.msg || '兑换失败', icon: 'none' });
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.container {
		background-color: #f4f4f4;
		padding-bottom: 120rpx;
		min-height: 100%;
		width: 100%;
	}
	.pic-box {
		width: 100%;
		height: 560rpx;
		background: #fff;
		image { width: 100%; height: 100%; }
	}
	.info-card {
		background: #fff;
		margin-top: 15rpx;
		padding: 24rpx 30rpx;
		.name {
			font-size: 30rpx;
			color: #282828;
			line-height: 1.5;
		}
		.price-row {
			margin-top: 16rpx;
			display: flex;
			align-items: baseline;
			.integral { font-size: 40rpx; color: #e93323; font-weight: bold; }
			.unit { font-size: 24rpx; color: #999; margin-left: 6rpx; }
			.stock { font-size: 22rpx; color: #e93323; margin-left: 24rpx; border: 1px solid #e93323; border-radius: 6rpx; padding: 2rpx 10rpx; }
		}
		.meta {
			margin-top: 14rpx;
			font-size: 24rpx;
			color: #999;
		}
		.sdesc {
			margin-top: 14rpx;
			font-size: 24rpx;
			color: #666;
		}
	}
	.desc-card {
		background: #fff;
		margin-top: 15rpx;
		padding: 24rpx 30rpx;
		.desc-title {
			font-size: 28rpx;
			color: #282828;
			font-weight: bold;
			margin-bottom: 16rpx;
		}
		.desc-content {
			font-size: 26rpx;
			color: #666;
			line-height: 1.7;
			word-break: break-all;
		}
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
		.my-integral {
			font-size: 26rpx;
			color: #666;
			.font-color { color: #e93323; font-weight: bold; }
		}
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
	.acea-row.row-between-wrapper {
		-webkit-box-align: center;
		align-items: center;
		-webkit-box-pack: justify;
		justify-content: space-between;
		display: flex;
		flex-wrap: wrap;
	}
	.bg-color {background-color: #e93323;}
	.mask {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		background: rgba(0,0,0,.5);
		z-index: 90;
	}
	.popup {
		position: fixed;
		left: 0;
		bottom: 0;
		width: 100%;
		background: #fff;
		border-radius: 20rpx 20rpx 0 0;
		z-index: 91;
		padding-bottom: env(safe-area-inset-bottom);
		.popup-title {
			text-align: center;
			font-size: 30rpx;
			color: #282828;
			padding: 26rpx 0 16rpx;
		}
		.popup-list {
			max-height: 520rpx;
			padding: 0 30rpx;
			box-sizing: border-box;
		}
		.addr-item {
			padding: 20rpx 0;
			border-bottom: 1px solid #f5f5f5;
			.addr-info { flex: 1; }
			.line1 { font-size: 26rpx; color: #282828; }
			.addr-user { font-size: 24rpx; color: #999; margin-top: 8rpx; }
			.radio {
				width: 34rpx;
				height: 34rpx;
				border: 2rpx solid #ccc;
				border-radius: 50%;
			}
			.radio.on {
				border: 8rpx solid #e93323;
			}
		}
		.popup-btn {
			margin: 24rpx 30rpx;
			height: 80rpx;
			border-radius: 40rpx;
			color: #fff;
			font-size: 28rpx;
			text-align: center;
			line-height: 80rpx;
		}
	}
	.line1 {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.font-color {color: #e93323 !important}
</style>
