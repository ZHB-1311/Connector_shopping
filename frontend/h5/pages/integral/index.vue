<template>
	<view class="container">
		<!-- 顶部积分卡：当前积分 + 签到 -->
		<div class="header-card">
			<div class="headerCon">
				<div class="account acea-row row-between-wrapper">
					<div class="assets">
						<div class="title-color">我的积分</div>
						<div class="money">{{ integralNum }}</div>
					</div>
					<div class="sign-btn" :class="{ disabled: isq == 1 }" @click="doSign">
						{{ isq == 1 ? '今日已签到' : '签到' }}
					</div>
				</div>
			</div>
		</div>

		<!-- 商品列表 -->
		<view class='list' :style="{background: goodsList.length == 0 ? '#fff' : ''}">
			<block v-for="(item,index) in goodsList" :key='index'>
				<view class='item acea-row row-between-wrapper' @tap="goDetail(item)">
					<view class='pictrue'>
						<image :src='fullImg(item.image)' mode="aspectFill"></image>
					</view>
					<view class='text acea-row row-column-around'>
						<view class='name line1'>{{ item.name }}</view>
						<view class='money'>
							<text class='num font-color'>{{ item.integral }}</text>
							<text class="unit">积分</text>
						</view>
						<view class="stock">已兑 {{ item.sales || 0 }} · 库存 {{ item.stock || 0 }}</view>
					</view>
					<view class="grab bg-color">兑换</view>
				</view>
			</block>

			<xw-empty :isShow="goodsList.length == 0" text="暂无积分商品" textColor="#777777" style="margin: 0 auto;"></xw-empty>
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
	import {
		goLogin
	} from '@/libs/login';

	export default {
		components: {
			uniLoadMore,
			xwEmpty
		},
		data() {
			return {
				integralNum: 0,
				isq: 0, // 1=今日已签到
				goodsList: [],
				nowPage: 0,
				pages: 1,
				limit: 10,
				loadingType: 'more'
			}
		},
		// 分享给好友
		onShareAppMessage(res) {
			return {
				title: '积分商城',
				path: '/pages/integral/index'
			}
		},
		onLoad() {
			this.loadData()
		},
		// 下拉刷新
		onPullDownRefresh() {
			this.loadData('refresh')
		},
		// 触底加载更多
		onReachBottom() {
			this.loadData()
		},
		methods: {
			// fullImg：商品图补全域名（库里存的是 /storage 相对路径）
			fullImg(path) {
				if (!path) return '/static/missing-face.png';
				return path.indexOf('http') === 0 ? path : BASE_URL + path;
			},
			// loadData：加载积分商品列表，带下拉刷新与触底分页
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
				let res = await this.$api.integral.index.get({
					page: this.nowPage,
					limit: this.limit
				});
				uni.hideLoading();
				if (type === 'refresh') {
					uni.stopPullDownRefresh();
				}

				// 签到状态与积分数字（info 为当前用户信息，未登录时为 null）
				this.isq = res.data.isq || 0;
				this.integralNum = (res.data.info && res.data.info.integral) || 0;

				let rows = res.data.list.data || [];
				if (type === 'add') {
					this.goodsList = this.goodsList.concat(rows);
				} else {
					this.goodsList = rows;
				}
				this.pages = res.data.list.last_page || 1;

				if (this.pages == 0 || this.pages == this.nowPage) {
					this.loadingType = (res.data.list.total == 0) ? 'empty' : 'noMore';
				} else {
					this.loadingType = 'more';
				}
			},
			// goDetail：进入商品详情/兑换页
			goDetail(item) {
				uni.navigateTo({
					url: '/pages/integral/detail?id=' + item.id
				})
			},
			// doSign：每日签到，成功后刷新积分与商品列表
			async doSign() {
				if (!this.$store.getters.isLogin) {
					goLogin();
					return;
				}
				if (this.isq == 1) {
					uni.showToast({ title: '今日已签到', icon: 'none' });
					return;
				}
				let res = await this.$api.integral.sign.post();
				if (res.code == 0) {
					uni.showToast({ title: '签到成功', icon: 'success' });
					this.nowPage = 0;
					this.pages = 1;
					this.goodsList = [];
					this.loadData();
				} else {
					uni.showToast({ title: res.msg || '签到失败', icon: 'none' });
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.container {
		background-color: #f4f4f4;
		padding: 16px 15px 17px 15px;
		height: 100%;
		width: 100%;
		position: absolute;
	}
	.header-card {
		height: 120px;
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
		padding: 18px 0 14px 0;
		box-sizing: border-box;
	}
	.headerCon .account {
		padding: 0 17px;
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
	.title-color {color: hsla(0,0%,100%,.6);font-size: 13px;}
	.assets .money {
		font-size: 24px;
		font-family: Guildford Pro;
		color: #fff !important;
		margin-top: 3px;
	}
	.sign-btn {
		font-size: 14px;
		width: 90px;
		height: 30px;
		border-radius: 15px;
		background-color: #fff9f8;
		text-align: center;
		line-height: 30px;
		color: #e93323;
	}
	.sign-btn.disabled {
		background-color: rgba(255,255,255,.4);
		color: hsla(0,0%,100%,.8);
	}
	.list {
		margin-top: 15px;
		background-color: #fff;
		border-radius: 10px;
	}
	.list .item {
		padding: 12px 15px;
		border-bottom: 1px solid #f5f5f5;
	}
	.list .pictrue {
		width: 140rpx;
		height: 140rpx;
		border-radius: 8rpx;
		overflow: hidden;
		background: #f7f7f7;
		image {
			width: 100%;
			height: 100%;
		}
	}
	.list .text {
		flex: 1;
		padding-left: 15px;
	}
	.acea-row.row-column-around {
		flex-direction: column;
		justify-content: space-around;
		-webkit-box-orient: vertical;
		display: flex;
		flex-wrap: wrap;
	}
	.list .name {
		width: 100%;
		font-size: 15px;
		color: #282828;
	}
	.list .money {
		width: 100%;
		.num { font-size: 17px; }
		.unit { font-size: 12px; color: #999; margin-left: 4px; }
	}
	.list .stock {
		width: 100%;
		font-size: 12px;
		color: #999;
	}
	.font-color {color: #e93323 !important}
	.grab {
		font-size: 13px;
		width: 60px;
		height: 30px;
		border-radius: 15px;
		text-align: center;
		line-height: 30px;
		color: #fff;
	}
	.bg-color {background-color: #e93323;}
	.line1 {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
