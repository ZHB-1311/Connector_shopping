<template>
	<view class="content">
		<view class="navbar">
			<view 
				v-for="(item, index) in navList" :key="index" 
				class="nav-item" 
				:class="{current: tabCurrentIndex === index}"
				@click="tabClick(index)"
			>
				{{ item.text }}
			</view>
		</view>

		<swiper :current="tabCurrentIndex" @change="changeStatusTab" class="swiper-box" duration="300" style="height: 100%;">
			<swiper-item class="tab-content" v-for="(tabItem,tabIndex) in navList" :key="tabIndex" style="height: 100%;">
				<scroll-view
					class="list-scroll-content"
					scroll-y
					@scrolltolower="loadData"
					style="height: 100%;"
				>
					<!-- 空白页 -->
					<empty v-if="tabItem.loaded === true && tabItem.orderList.length === 0"></empty>
					
					<!-- 订单列表 -->
					<view
						v-for="(item,index) in tabItem.orderList" :key="index"
						class="order-item base-style"
					>
						<view class="i-top b-b">
							<text class="time">{{ item.create_time }}</text>
							<text class="state"> 
								<text>{{ item.status_txt }} </text>
							</text>
							<!--<text 
								v-if="item.status===8" 
								class="del-btn yticon icon-iconfontshanchu1"
								@click="deleteOrder(index)"
							></text>-->
						</view>
						
						<scroll-view v-if="item.detail && item.detail.length > 1" class="goods-box" scroll-x>
							<view
								v-for="(goodsItem, goodsIndex) in item.detail" :key="goodsIndex"
								class="goods-item"
							>
								<image class="goods-img" :src="goodsItem.logo" mode="aspectFill"></image>
							</view>
						</scroll-view>
						<view
							v-if="item.detail && item.detail.length === 1"
							class="goods-box-single"
							v-for="(goodsItem, goodsIndex) in item.detail" :key="goodsIndex"
						>
							<image class="goods-img" :src="goodsItem.logo" mode="aspectFill"></image>
							<view class="right">
								<text class="title clamp">{{goodsItem.goods_name}}</text>
								<text class="attr-box" v-if="goodsItem.rule_text && goodsItem.rule_text.length > 0">{{goodsItem.rule_text}}  x {{goodsItem.cart_num}}</text>
								<text class="price">{{goodsItem.price}}</text>
							</view>
							<view class="left" style="font-size: 12px;color:#909399;height: 52rpx;" v-if="item.refund && item.refund.status == 1">
								{{ goodsItem.apply_refund_num }} 件退款中
							</view>
						</view>
						
						<view class="price-box">
							共
							<text class="num">{{ item.total_num }}</text>
							件商品 实付款
							<text class="price" style="color:#e93323">{{ item.pay_price }}</text><br/>
						</view>
						<view class="action-box b-t">
							<view class="action-btn" @click="cancelOrder(item)" v-if="item.status == 2">取消订单</view>
							<view class="action-btn recom" v-if="item.status == 2" @click="showPay(item)">立即支付</view>
							<view class="action-btn" @click="express(item.id)" v-if="item.status > 3 && item.status < 7 && item.goods_type == 1">查看物流</view>
							<view class="action-btn recom" @click="orderDetail(item)">查看详情</view>
						</view>
					</view>
					 
					<uni-load-more :status="tabItem.loadingType"></uni-load-more>
					
				</scroll-view>
			</swiper-item>
		</swiper>
		
		<view>
			<!-- 普通弹窗 -->
			<uni-popup ref="popup" background-color="#fff" type="bottom">
				<view class="popup-content" style="height: 400px">
					<view class="yt-list">
						<text class="cell-tit clamp pay-way-title">选择支付方式</text>
						<uni-icons type="closeempty" size="32" class="close-btn" @click="$refs.popup.close()"></uni-icons>
					</view>
					<view class="yt-list" style="margin-top: 0;">
						<view class="yt-list-cell b-b pay-option" @click="changePayType('wechat_pay')" v-if="payWayConf.wechat_pay == 1">
							<view class="pay-icon-wrapper">
								<uni-icons custom-prefix="iconfont" type="icon-weixinzhifu" size="28" color="#09bb07" class="icon-class"></uni-icons>
							</view>
							<view class="cell-tit clamp">
								<text>微信支付</text>
							</view>
							<label class="radio">
								<radio value="" color="#e93323" :checked="pay_way == 'wechat_pay'" /></radio>
							</label>
						</view>
						<view class="yt-list-cell b-b pay-option" v-if="canAlipay && payWayConf.alipay == 1" @click="changePayType('alipay')">
							<view class="pay-icon-wrapper">
								<uni-icons custom-prefix="iconfont" type="icon-zhifubao" size="28" color="#00aaea" class="icon-class"></uni-icons>
							</view>
							<view class="cell-tit clamp">
								<text>支付宝</text>
							</view>
							<label class="radio">
								<radio value="" color="#e93323" :checked="pay_way == 'alipay'" /></radio>
							</label>
						</view>
						<view class="yt-list-cell b-b pay-option" @click="changePayType('balance')" v-if="payWayConf.balance_pay == 1">
							<view class="pay-icon-wrapper">
								<uni-icons custom-prefix="iconfont" type="icon-jifen" size="28" color="#f90" class="icon-class"></uni-icons>
							</view>
							<view class="cell-tit clamp">
								<text>余额支付</text>
								<text class="balance-info">可用：￥{{balance}}</text>
							</view>
							<label class="radio">
								<radio value="" color="#e93323" :checked="pay_way == 'balance'" /></radio>
							</label>
						</view>
						<view class="pay-detail">支付：<text>￥</text><text>{{ order_price }}</text></view>
						<button type="default" class="do-appraise" @click="goPay">去付款</button>
					</view>
				</view>
			</uni-popup>
		</view>
		
	</view>
</template> 

<script>
	import uniLoadMore from '@/components/uni-load-more/uni-load-more.vue';
	import empty from "@/components/empty";
	import {
		goLogin,
		checkLogin
	} from '@/libs/login';
	export default {
		components: {
			uniLoadMore,
			empty
		},
		data() {
			return {
				loaded: false,
				pages: 1,
				param: {
					limit: 5,
					page: 1,
					status: 2,
					keywords: ''
				},
				nowOrder: 0,
				balance: 0,
				order_price: 0,
				payWayConf: {},
				canAlipay: false,
				pay_way: 'wechat_pay',
				loading: false,
				tabCurrentIndex: 0,
				navList: [
					{
						status: -1,
						text: '全部',
						loadingType: 'more',
						orderList: []
					},
					{
						status: 2,
						text: '待付款',
						loadingType: 'more',
						orderList: []
					},
					{
						status: 3,
						text: '待发货',
						loadingType: 'more',
						orderList: []
					},
					{
						status: 4,
						text: '待收货',
						loadingType: 'more',
						orderList: []
					},
					{
						status: 0,
						text: '待评价',
						loadingType: 'more',
						orderList: []
					}
				],
				payLock: false
			};
		},
		
		onLoad(options) {
			if (!checkLogin()) {
				goLogin()
			}
			
			// 订单返回刷新
			uni.$on('refreshData', () => {
				this.initData()
				this.loadData();
			})
			/**
			 * 修复app端点击除全部订单外的按钮进入时不加载数据的问题
			 * 替换onLoad下代码即可
			 */
			switch (options.status) {
				case '2':
					this.tabCurrentIndex = 1;
					break;
				case '3':
					this.tabCurrentIndex = 2;
					break;
				case '4':
					this.tabCurrentIndex = 3;
					break;
				case '0':
					this.tabCurrentIndex = 4;
					break;	
				case '-1':
					this.tabCurrentIndex = 0;
					break;	
			}
			
			//#ifdef H5
				this.canAlipay = true
			//#endif
			//#ifdef APP-VUE
				this.canAlipay = true	
			//#endif
			
			this.loadData()
		},
		onShow() {
			if (!checkLogin()) {
				goLogin()
			}
		},
		mounted() {
			this.getPayConfig()
		},
		methods: {
			// 获取支付配置
			async getPayConfig() {
				let res = await this.$api.order.getPayConf.get()
				this.payWayConf = res.data.config
				this.balance = res.data.balance
				
				// 默认支付方式
				if (this.payWayConf.wechat_pay == 1) {
					this.pay_way = 'wechat_pay';
				} else if (this.canAlipay && this.payWayConf.alipay == 1) {
					this.pay_way = 'alipay';
				} else if (this.payWayConf.balance_pay == 1) {
					this.pay_way = 'balance';
				} else {
					this.pay_way = ''
				}
			},
			// 初始化
			initData(index = 0) {
				this.tabCurrentIndex = index;
				this.navList[this.tabCurrentIndex].loadingType = 'more'
				this.navList[this.tabCurrentIndex].loaded = false
				this.pages = 1
				this.param.page = 1
				this.loaded = false
			},
			// 获取订单列表
			async loadData(source) {
				uni.showLoading({
					title: '加载中...'
				})
				let index = this.tabCurrentIndex;
				let navItem = this.navList[index];
				if (navItem.loadingType == "noMore") {
					navItem.loaded = true
					uni.hideLoading()
					return ;
				}
				
				// 如果页码是1 则还原数据
				if (this.param.page == 1) {
					navItem.orderList = [];
				}
				
				let status = navItem.status;
				this.param.status = status;
				navItem.loadingType = 'loading';
				this.loading = true
				
				let res = await this.$api.userOrder.orderList.get(this.param);
				uni.hideLoading();
				
				// 检查响应数据是否有效
				if (!res || res.code !== 0 || !res.data) {
					this.$tool.msg(res?.msg || '获取订单数据失败');
					navItem.loadingType = 'more';
					this.loading = false;
					this.loaded = false;
					return;
				}
				
				this.pages = res.data.last_page || 1;
				// 确保订单数据存在且是数组
				const orderData = res.data.data || [];
				
				orderData.forEach(item => {
					let num = 0;
					// 确保订单详情存在
					if (item.detail && Array.isArray(item.detail)) {
						item.detail.forEach((item2, index) => {
							num += parseInt(item2.cart_num || 0)
							
							let rule_text = '';
							if (item2.rule && item2.rule != '0') {
								rule_text = item2.rule.split('※').join(' ')
							}
							
							if (rule_text.length > 25) {
								item.detail[index].rule_text = rule_text.substr(0, 20) + '..'
							} else {
								item.detail[index].rule_text = rule_text
							}
						})
					}
					item.total_num = num
					
					navItem.orderList.push(item);
				})
				
				if (this.param.page >= this.pages) {
					navItem.loaded = true
					navItem.loadingType = 'noMore';
				} else {
					navItem.loaded = true
					navItem.loadingType = 'more';
					this.param.page += 1;
				}
				this.navList[index] = navItem
				this.loading = false
				// this.loaded = false // 注释掉这行，允许重新加载
			},
			// 订单详情
			orderDetail(item) {
				uni.navigateTo({
					url: `/pages/order/detail?id=${item.id}&order_no=${item.order_no}`
				})
			},
			// 去评价
			appraise(item) {
				uni.redirectTo({
					url: `/pages/order/appraise?id=${item.id}`,
				})
			},
			// 顶部tab点击
			tabClick(index) {
				this.tabCurrentIndex = index
			},
			// 处理滑动切换问题
			changeStatusTab(e) {
				let index = e.detail.current
				this.initData(index)
				// 重置loaded状态，确保切换tab时能重新加载数据
				this.loaded = false
				this.loadData()
			},
			// 取消订单
			async cancelOrder(item) {
				uni.showLoading({
					title: '请稍后'
				})
				
				let res = await this.$api.userOrder.cancel.get({
					id: item.id
				})
				uni.hideLoading()
				if (res.code == 0) {
					this.$tool.msg(res.msg);
					setTimeout(() => {
						this.param.page = 1
						this.navList[this.tabCurrentIndex].loadingType = 'more'
						this.loadData()
					}, 800)
				} else {
					this.$tool.msg(res.msg);
				}
			},
			// 展示支付方式
			showPay(item) {
				this.order_price = item.pay_price
				this.nowOrder = item
				
				this.$refs.popup.open()
			},
			// 物流详情
			express(id) {
				uni.navigateTo({
					url: `/pages/order/express?order_id=` + id
				})
			},
			changePayType(type){
				this.pay_way = type
			},
			// 去付款
			async goPay() {
				uni.showLoading({
					title: '支付中...'
				})
				if (this.payLock) {
					return 
				}
				this.payLock = true
				
				let res = await this.$api.userOrder.goPay.post({
					order_id: this.nowOrder.id,
					pay_way: this.pay_way
				})
				uni.hideLoading()
				this.payLock = false
				
				if (res.code == 0) {
					let data = res.data
					let self = this
					
					if (this.pay_way == 'wechat_pay') {
						//#ifdef H5
						window.location.href = data
						//#endif
						// #ifdef APP-PLUS
						uni.getProvider({
						    service: 'payment',
						    success: function (payProvider) {
						        if (~payProvider.provider.indexOf('wxpay')) {
						            uni.requestPayment({
						                "provider": "wxpay",
						                "orderInfo": {
											"appid": data.appId,
											"partnerid": data.partnerid,
											"prepayid": data.prepayid,
											"package": "Sign=WXPay",
											"noncestr": data.nonceStr,
											"timestamp": data.timeStamp,
											"sign": data.sign
										}, 
						                success: function (payRes) {
						                    self.$tool.msg('支付成功');
						                    uni.redirectTo({
						                    	url: '/pages/money/result?order_no=' + res.msg
						                    })
						                },
						                fail: function (err) {
						                    self.$tool.msg('支付失败');
						                    uni.redirectTo({
						                    	url: '/pages/money/result?order_no=' + res.msg
						                    })
						                }
						            });
						        }
						    }
						});
						// #endif
						//#ifdef MP
						uni.requestPayment({
						    "provider": "wxpay", 
						    "appId": data.appId,
							"timeStamp": data.timeStamp,
							"nonceStr": data.nonceStr,
							"package": data.package,
							"signType": data.signType,
							"paySign": data.paySign,
						    success(data) {
								self.$tool.msg('支付成功');
								uni.redirectTo({
									url: '/pages/money/result?order_no=' + res.msg
								})
							},
						    fail(e) {
								self.$tool.msg('支付失败');
								uni.redirectTo({
									url: '/pages/money/result?order_no=' + res.msg
								})
							}
						})
						//#endif
					} else if (this.pay_way == 'alipay') {
						//#ifdef H5
						document.querySelector('body').innerHTML = data
						document.forms[0].submit()
						//#endif
						// #ifdef APP-PLUS
						uni.getProvider({
						    service: 'payment',
						    success: function (payProvider) {
						        if (~payProvider.provider.indexOf('alipay')) {
						            uni.requestPayment({
						                "provider": "alipay",
						                "orderInfo": data,
						                success: function (payRes) {
						                    self.$tool.msg('支付成功');
						                    uni.redirectTo({
						                    	url: '/pages/money/result?order_no=' + res.msg
						                    })
						                },
						                fail: function (err) {
						                    self.$tool.msg('支付失败');
						                    uni.redirectTo({
						                    	url: '/pages/money/result?order_no=' + res.msg
						                    })
						                }
						            });
						        }
						    }
						});
						// #endif
					} else { // 余额支付
						if (res.code == 0) {
							self.$tool.msg('支付成功');
							uni.redirectTo({
								url: '/pages/money/result?order_no=' + res.msg
							})
						} else {
							this.$tool.msg(data.msg, 3000);
						}
					}
					
				} else {
					this.$tool.msg(res.msg);
				}
			}
		},
	}
</script>

<style lang="scss" scoped>
	page, .content {
		background: #f5f5f5;
		height: 100vh;
		min-height: 100vh;
	}
	.b-b:after, .b-t:after {
		border-bottom: none;
	}
	.swiper-box {
		height: calc(100vh - 50px);
		min-height: calc(100vh - 50px);
	}
	
	.list-scroll-content {
		height: 100%;
		min-height: 100%;
	}
	
	.navbar {
		display: flex;
		height: 50px;
		padding: 0 5px;
		position: relative;
		z-index: 10;
		
		.nav-item {
			flex: 1;
			display: flex;
			justify-content: center;
			align-items: center;
			height: 100%;
			font-size: 28upx;
			color: #606266;
			position: relative;
			font-weight: 500;
			transition: all 0.3s ease;
			
			&.current {
				color: #e93323;
				font-weight: 600;
				
				&:after {
					content: '';
					position: absolute;
					left: 50%;
					bottom: 0;
					transform: translateX(-50%);
					width: 44px;
					height: 3px;
					border-radius: 2px;
				}
			}
			
			&:active {
				background: #f8f8f8;
			}
		}
	}

	.uni-swiper-item {
		height: auto;
		min-height: 100%;
	}
	
	.order-item {
		display: flex;
		flex-direction: column;
		background: #fff;
		margin: 16upx 24upx;
		border-radius: 16upx;
		overflow: hidden;
		border: 1px solid #f0f0f0;
		transition: all 0.3s ease;
		
		&:active {
			transform: scale(0.98);
			box-shadow: 0 4upx 12upx rgba(0, 0, 0, 0.05);
		}
		
		.i-top {
			display: flex;
			align-items: center;
			height: 80upx;
			padding: 24upx 30upx;
			font-size: 28upx;
			color: #303133;
			position: relative;
			
			.time {
				flex: 1;
				font-weight: 500;
			}
			
			.state {
				color: #e93323;
				font-weight: 600;
				font-size: 24upx;
				background: #fff5f5;
				padding: 4upx 10upx;
				border-radius: 6upx;
				line-height: 1.2;
			}
			
			.del-btn {
				padding: 10upx 0 10upx 36upx;
				font-size: $font-lg;
				color: $font-color-light;
				position: relative;
				
				&:after {
					content: '';
					width: 0;
					height: 30upx;
					border-left: 1px solid $border-color-dark;
					position: absolute;
					left: 20upx;
					top: 50%;
					transform: translateY(-50%);
				}
			}
		}
		
		/* 多条商品 */
		.goods-box {
			height: 180upx;
			padding: 24upx 30upx;
			white-space: nowrap;
			
			.goods-item {
				width: 120upx;
				height: 120upx;
				display: inline-block;
				margin-right: 24upx;
				border-radius: 8upx;
				overflow: hidden;
				transition: transform 0.3s ease;
				
				&:active {
					transform: scale(0.95);
				}
			}
			
			.goods-img {
				display: block;
				width: 100%;
				height: 100%;
				border-radius: 8upx;
			}
		}
		
		/* 单条商品 */
		.goods-box-single {
			display: flex;
			padding: 24upx 30upx;
			transition: background-color 0.3s ease;
			
			&:active {
				background: #f8f8f8;
			}
			
			.goods-img {
				display: block;
				width: 120upx;
				height: 120upx;
				border-radius: 8upx;
				transition: transform 0.3s ease;
				
				&:active {
					transform: scale(0.95);
				}
			}
			
			.right {
				flex: 1;
				display: flex;
				flex-direction: column;
				padding: 0 30upx 0 24upx;
				overflow: hidden;
				justify-content: space-between;
				
				.title {
					font-size: 30upx;
					color: #303133;
					line-height: 1.4;
					font-weight: 500;
				}
				
				.attr-box {
					font-size: 24upx;
					color: #909399;
					padding: 6upx 12upx;
					background: #f0f0f0;
					border-radius: 4upx;
					display: inline-block;
					margin-top: 8upx;
				}
				
				.price {
					font-size: 32upx;
					color: #303133;
					font-weight: 600;
					margin-top: 12upx;
					
					&:before {
						content: '￥';
						font-size: 24upx;
						margin-right: 4upx;
						color: #e93323;
					}
				}
			}
			
			.left {
				font-size: 24upx;
				color: #909399;
				padding: 10upx 30upx;
				background: #f0f0f0;
				border-radius: 8upx;
				border: 1px solid #e0e0e0;
			}
		}
		
		.price-box {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			padding: 20upx 30upx 24upx;
			font-size: 26upx;
			color: #909399;
			
			.num {
				margin: 0 8upx;
				color: #303133;
				font-weight: 500;
			}
			
			.price {
				font-size: 32upx;
				color: #e93323;
				font-weight: 600;
				
				&:before {
					content: '￥';
					font-size: 24upx;
					margin-right: 4upx;
				}
			}
		}
		
		.action-box {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			height: 100upx;
			position: relative;
			padding-right: 30upx;
			background: #fafafa;
		}
		
		.action-btn {
			width: 160upx;
			height: 64upx;
			margin: 0;
			margin-left: 24upx;
			padding: 0;
			text-align: center;
			line-height: 64upx;
			font-size: 28upx;
			color: #606266;
			background: #fff;
			border-radius: 32upx;
			border: 1px solid #dcdfe6;
			transition: all 0.3s ease;
			font-weight: 500;
			
			&:active {
				transform: scale(0.95);
				background: #f8f8f8;
			}
			
			&.recom {
				background: linear-gradient(135deg, #ff6b6b, #e93323);
				color: #fff;
				border: none;
				
				&:active {
					transform: scale(0.95);
					opacity: 0.9;
				}
			}
		}
	}
	
	/* load-more */
	.uni-load-more {
		display: flex;
		flex-direction: row;
		height: 100upx;
		align-items: center;
		justify-content: center;
		padding: 20upx 0;
	}
	
	.uni-load-more__text {
		font-size: 26upx;
		color: #909399;
		font-weight: 500;
	}
	
	.uni-load-more__img {
		height: 24px;
		width: 24px;
		margin-right: 10px;
	}
	
	.uni-load-more__img>view {
		position: absolute;
	}
	
	.uni-load-more__img>view view {
		width: 6px;
		height: 2px;
		border-top-left-radius: 1px;
		border-bottom-left-radius: 1px;
		background: #e93323;
		position: absolute;
		opacity: .2;
		transform-origin: 50%;
		animation: load 1.56s ease infinite;
	}
	
	.uni-load-more__img>view view:nth-child(1) {
		transform: rotate(90deg);
		top: 2px;
		left: 9px;
	}
	
	.uni-load-more__img>view view:nth-child(2) {
		transform: rotate(180deg);
		top: 11px;
		right: 0;
	}
	
	.uni-load-more__img>view view:nth-child(3) {
		transform: rotate(270deg);
		bottom: 2px;
		left: 9px;
	}
	
	.uni-load-more__img>view view:nth-child(4) {
		top: 11px;
		left: 0;
	}
	
	.load1,
	.load2,
	.load3 {
		height: 24px;
		width: 24px;
	}
	
	.load2 {
		transform: rotate(30deg);
	}
	
	.load3 {
		transform: rotate(60deg);
	}
	
	.load1 view:nth-child(1) {
		animation-delay: 0s;
	}
	
	.load2 view:nth-child(1) {
		animation-delay: .13s;
	}
	
	.load3 view:nth-child(1) {
		animation-delay: .26s;
	}
	
	.load1 view:nth-child(2) {
		animation-delay: .39s;
	}
	
	.load2 view:nth-child(2) {
		animation-delay: .52s;
	}
	
	.load3 view:nth-child(2) {
		animation-delay: .65s;
	}
	
	.load1 view:nth-child(3) {
		animation-delay: .78s;
	}
	
	.load2 view:nth-child(3) {
		animation-delay: .91s;
	}
	
	.load3 view:nth-child(3) {
		animation-delay: 1.04s;
	}
	
	.load1 view:nth-child(4) {
		animation-delay: 1.17s;
	}
	
	.load2 view:nth-child(4) {
		animation-delay: 1.3s;
	}
	
	.load3 view:nth-child(4) {
		animation-delay: 1.43s;
	}
	
	@-webkit-keyframes load {
		0% {
			opacity: 1;
		}
	
		100% {
			opacity: .2;
		}
	}
	
	.yt-list-cell {
		display: flex;
		align-items: center;
		padding: 20upx 30upx;
		line-height: 50upx;
		position: relative;
		transition: background-color 0.3s ease;
		
		&:active {
			background: #f8f8f8;
		}
	}
	
	.yt-list-cell .cell-tit {
		flex: 1;
		font-size: 28upx;
		color: #606266;
		margin-right: 10upx;
		font-weight: 500;
	}
	
	.clamp {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		display: block;
	}
	
	radio {
		transform: scale(0.8);
	}
	
	.icon-class {
		color: $icon-color;
	}
	
	.pay-way-title {
		font-size: 32upx;
		padding: 24upx 0upx 16upx 30upx;
		color: #303133;
		font-weight: 600;
		border-bottom: 1px solid #f0f0f0;
		width: 100%;
	}
	
	.close-btn {
		color: #909399 !important;
		font-size: 32upx;
		position: absolute;
		right: 30upx;
		top: 24upx;
		width: 40upx;
		height: 40upx;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		transition: all 0.3s ease;
		
		&:active {
			background: #f0f0f0;
		}
	}
	
	.pay-detail {
		text-align: center;
		margin-top: 20upx;
		font-size: 28upx;
		color: #606266;
		padding: 20upx 0;
		background: #fafafa;
		border-radius: 12upx;
		
		text {
			color: #e93323;
			font-size: 36upx;
			font-weight: 600;
			margin-left: 8upx;
		}
	}
	
	.do-appraise {
		width: calc(100% - 48upx) !important;
		background: linear-gradient(135deg, #ff6b6b, #e93323) !important;
		color: #fff !important;
		margin: 20upx 24upx !important;
		font-size: 32upx !important;
		height: 80upx !important;
		line-height: 80upx !important;
		border-radius: 40upx !important;
		font-weight: 500 !important;
		letter-spacing: 2upx !important;
		transition: all 0.3s ease !important;
		border: none !important;
		
		&:active {
			transform: scale(0.98) !important;
			opacity: 0.9 !important;
		}
	}
	
	.popup-content {
		border-radius: 24upx 24upx 0 0 !important;
		overflow: hidden;
		
		.yt-list {
			margin: 0;
			border-radius: 0;
		}
	}
	
	.pay-option {
		padding: 24upx 30upx;
		transition: background-color 0.3s ease;
		
		&:active {
			background-color: #f8f8f8;
		}
		
		.pay-icon-wrapper {
			width: 56upx;
			height: 56upx;
			display: flex;
			align-items: center;
			justify-content: center;
			background: #f8f8f8;
			border-radius: 12upx;
			margin-right: 20upx;
		}
		
		.cell-tit {
			display: flex;
			flex-direction: column;
			align-items: flex-start;
			
			text {
				font-size: 28upx;
				color: #303133;
				font-weight: 500;
			}
			
			.balance-info {
				font-size: 24upx;
				color: #e93323;
				margin-top: 8upx;
				font-weight: 500;
			}
		}
		
		.radio {
			margin-left: auto;
		}
	}
</style>
