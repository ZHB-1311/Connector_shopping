<template>
	<view class="container">
		<!-- 顶部积分卡 -->
		<div class="header-card">
			<div class="headerCon">
				<div class="account acea-row row-top row-between">
					<div class="assets">
						<div class="title-color">可用积分</div>
						<div class="money">{{ integralNum }}</div>
					</div>
				</div>
				<div class="cumulative acea-row row-top">
					<div class="item">
						<div class="title-color">签到 / 购物 / 兑换的积分变动都会记录在这里</div>
					</div>
				</div>
			</div>
		</div>

		<!-- 流水列表 -->
		<div class="log-list">
			<div class="itemn acea-row row-between-wrapper" v-for="item in logList" :key="item.id">
				<div>
					<div class="name line1">{{ typeText(item.type) }} · {{ item.remark }}</div>
					<div>{{ item.create_time }}</div>
				</div>
				<div class="num font-color" v-if="item.integral > 0">+{{ item.integral }}</div>
				<div class="num" v-else>{{ item.integral }}</div>
			</div>
			<xw-empty :isShow="loadingType == 'empty'" text="暂无积分记录" textColor="#777777" style="margin: 0 auto;"></xw-empty>
		</div>
		<uni-load-more :status="loadingType"></uni-load-more>
	</view>
</template>

<script>
	import uniLoadMore from '@/components/uni-load-more/uni-load-more.vue';
	import xwEmpty from '@/components/xw-empty/xw-empty';

	export default {
		components: {
			uniLoadMore,
			xwEmpty
		},
		data() {
			return {
				integralNum: 0,
				limit: 10,
				nowPage: 0,
				pages: 1,
				logList: [],
				loadingType: 'more'
			}
		},
		onLoad() {
			this.loadData();
			this.getMyIntegral();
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
			// typeText：流水类型文案（1签到 2购物赠送 3后台增加 4兑换消耗 5后台减少 8退款扣除 9购物抵扣 10退款返还）
			typeText(type) {
				const map = { 1: '签到', 2: '购物赠送', 3: '后台增加', 4: '兑换消耗', 5: '后台减少', 8: '退款扣除', 9: '购物抵扣', 10: '退款返还' };
				return map[type] || '积分变动';
			},
			// loadData：加载积分明细，带下拉刷新与触底分页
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
				let res = await this.$api.integral.myList.get({
					page: this.nowPage,
					limit: this.limit
				});
				if (type === 'refresh') {
					uni.stopPullDownRefresh();
				}

				let rows = res.data.data || [];
				if (type === 'add') {
					this.logList = this.logList.concat(rows);
				} else {
					this.logList = rows;
				}
				this.pages = res.data.last_page || 1;

				if (this.pages == 0 || this.pages == this.nowPage) {
					this.loadingType = (res.data.total == 0) ? 'empty' : 'noMore';
				} else {
					this.loadingType = 'more';
				}
			},
			// getMyIntegral：取当前可用积分展示在顶部卡片
			async getMyIntegral() {
				let res = await this.$api.integral.index.get({ page: 1, limit: 1 });
				if (res.code == 0 && res.data.info) {
					this.integralNum = res.data.info.integral || 0;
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
		height: 150px;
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
	.acea-row.row-top {
		-webkit-box-align: start;
		align-items: flex-start;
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
	.headerCon .cumulative {
		margin-top: 23px;
	}
	.cumulative .item {
		flex: 1;
		padding-left: 17px;
	}
	.log-list {
		background-color: #fff;
		font-size: 12px;
		color: #999;
		border-radius: 20rpx;
		margin-top: 15px;
	}
	.log-list .itemn {
		padding: 15px 20px;
	}
	.log-list .name {
		font-size: 14px;
		color: #282828;
		width: 420rpx;
		margin-bottom: 5px;
	}
	.line1 {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.font-color {font-size: 18px;color: #e93323 !important}
	.num {
		font-size: 18px;
		font-family: Guildford Pro;
		color: #16ac57;
	}
</style>
