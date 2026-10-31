<template>
	<view class="container">
		<!-- 状态 tabs -->
		<view class="navbar">
			<view class="nav-item" :class="{current: filterIndex === index}" v-for="(tab, index) in navList"
				:key="index" @tap="tabClick(index)">
				{{ tab.text }}
			</view>
		</view>

		<!-- 订单列表 -->
		<view class="order-list">
			<view class="item" v-for="item in orderList" :key="item.id">
				<view class="head acea-row row-between-wrapper">
					<view class="order-no">订单号：{{ item.order_no }}</view>
					<view class="status">{{ item.status_txt }}</view>
				</view>
				<view class="body acea-row" @tap="goDetail(item)">
					<view class='pictrue'>
						<image :src='fullImg(item.image)' mode="aspectFill"></image>
					</view>
					<view class='text'>
						<view class='name line1'>{{ item.name }}</view>
						<view class="num">{{ item.integral }} 积分 × {{ item.num }}</view>
					</view>
				</view>
				<!-- 发货后展示快递信息 -->
				<view class="express" v-if="item.status >= 4 && item.delivery_no">
					<text>{{ item.delivery_name || '已发货' }}</text>
					<text class="no">{{ item.delivery_no }}</text>
				</view>
				<view class="foot acea-row row-between-wrapper">
					<view class="time">{{ item.create_time }}</view>
					<view class="action-btn recom" v-if="item.status == 4" @tap="doReceived(item)">确认收货</view>
				</view>
			</view>

			<xw-empty :isShow="loadingType == 'empty'" text="暂无积分订单" textColor="#777777" style="margin: 0 auto;"></xw-empty>
		</view>
		<uni-load-more :status="loadingType"></uni-load-more>
	</view>
</template>

<script>
	import uniLoadMore from '@/components/uni-load-more/uni-load-more.vue';
	import xwEmpty from '@/components/xw-empty/xw-empty';
	import {
		BASE_URL
	} from '@/config/app';

	export default {
		components: {
			uniLoadMore,
			xwEmpty
		},
		data() {
			return {
				navList: [
					{ text: '全部', status: 0 },
					{ text: '待发货', status: 3 },
					{ text: '待收货', status: 4 },
					{ text: '已完成', status: 6 }
				],
				filterIndex: 0,
				limit: 10,
				nowPage: 0,
				pages: 1,
				orderList: [],
				loadingType: 'more'
			}
		},
		onLoad(options) {
			// 支持 ?status=3/4/6 直接落到对应 tab
			let status = parseInt(options.status || 0);
			let idx = this.navList.findIndex(t => t.status === status);
			if (idx >= 0) this.filterIndex = idx;
			this.loadData();
		},
		// 下拉刷新
		onPullDownRefresh() {
			this.loadData('refresh');
		},
		// 触底加载更多
		onReachBottom() {
			this.loadData();
		},
		methods: {
			// fullImg：商品图补全域名（库里存的是 /storage 相对路径）
			fullImg(path) {
				if (!path) return '/static/missing-face.png';
				return path.indexOf('http') === 0 ? path : BASE_URL + path;
			},
			// tabClick：切换状态 tab 并重新加载
			tabClick(index) {
				if (this.filterIndex === index) return;
				this.filterIndex = index;
				this.nowPage = 0;
				this.pages = 1;
				this.orderList = [];
				uni.pageScrollTo({ duration: 200, scrollTop: 0 });
				this.loadData();
			},
			// loadData：按当前 tab 的状态加载积分订单，带下拉刷新与触底分页
			async loadData(type = 'add') {
				this.loadingType = 'loading';
				if (type === 'refresh') {
					this.nowPage = 0;
					this.pages = 1;
				}

				if (this.nowPage >= this.pages) {
					this.loadingType = 'noMore';
					return;
				}

				this.nowPage += 1;
				let param = { page: this.nowPage, limit: this.limit };
				let status = this.navList[this.filterIndex].status;
				if (status > 0) param.status = status;

				let res = await this.$api.integral.myOrders.get(param);
				if (type === 'refresh') {
					uni.stopPullDownRefresh();
				}

				let rows = res.data.data || [];
				if (type === 'add') {
					this.orderList = this.orderList.concat(rows);
				} else {
					this.orderList = rows;
				}
				this.pages = res.data.last_page || 1;

				if (this.pages == 0 || this.pages == this.nowPage) {
					this.loadingType = (res.data.total == 0) ? 'empty' : 'noMore';
				} else {
					this.loadingType = 'more';
				}
			},
			// goDetail：进入订单详情（含地址快照与快递信息）
			goDetail(item) {
				uni.navigateTo({
					url: '/pages/integral/orderDetail?id=' + item.id
				})
			},
			// doReceived：确认收货（仅待收货可操作），成功后刷新当前 tab
			async doReceived(item) {
				let that = this;
				uni.showModal({
					title: '确认收货',
					content: '确认已收到商品？',
					success: async (m) => {
						if (!m.confirm) return;
						let res = await that.$api.integral.doReceived.post({ id: item.id });
						if (res.code == 0) {
							uni.showToast({ title: '确认收货成功', icon: 'success' });
							that.nowPage = 0;
							that.pages = 1;
							that.orderList = [];
							that.loadData();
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
		padding: 0 15px 17px 15px;
		min-height: 100%;
		width: 100%;
		box-sizing: border-box;
	}
	.navbar {
		display: flex;
		width: 100%;
		height: 80upx;
		background: #fff;
		border-radius: 10rpx;
		margin-bottom: 15rpx;
		.nav-item {
			flex: 1;
			display: flex;
			justify-content: center;
			align-items: center;
			height: 100%;
			font-size: 28rpx;
			color: #666;
			&.current {
				color: #e93323;
				font-weight: bold;
			}
		}
	}
	.order-list .item {
		background: #fff;
		border-radius: 10rpx;
		margin-bottom: 15rpx;
		padding: 0 24rpx;
	}
	.order-list .head {
		height: 76rpx;
		border-bottom: 1px solid #f5f5f5;
		.order-no { font-size: 26rpx; color: #282828; }
		.status { font-size: 26rpx; color: #e93323; }
	}
	.acea-row.row-between-wrapper {
		-webkit-box-align: center;
		align-items: center;
		-webkit-box-pack: justify;
		justify-content: space-between;
		display: flex;
		flex-wrap: wrap;
	}
	.acea-row {
		display: flex;
		flex-wrap: wrap;
	}
	.order-list .body {
		padding: 20rpx 0;
	}
	.order-list .pictrue {
		width: 130rpx;
		height: 130rpx;
		border-radius: 8rpx;
		overflow: hidden;
		background: #f7f7f7;
		image { width: 100%; height: 100%; }
	}
	.order-list .text {
		flex: 1;
		padding-left: 20rpx;
		.name {
			font-size: 28rpx;
			color: #282828;
			width: 100%;
		}
		.num {
			font-size: 26rpx;
			color: #e93323;
			margin-top: 12rpx;
		}
	}
	.order-list .express {
		font-size: 24rpx;
		color: #666;
		background: #f9f9f9;
		border-radius: 8rpx;
		padding: 12rpx 20rpx;
		display: flex;
		justify-content: space-between;
		.no { color: #282828; }
	}
	.order-list .foot {
		padding: 18rpx 0;
		.time { font-size: 24rpx; color: #999; }
		.action-btn {
			font-size: 24rpx;
			height: 54rpx;
			line-height: 54rpx;
			padding: 0 26rpx;
			border-radius: 27rpx;
			border: 1px solid #ddd;
			color: #666;
			&.recom {
				background-color: #e93323;
				border-color: #e93323;
				color: #fff;
			}
		}
	}
	.line1 {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
