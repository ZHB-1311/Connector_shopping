<template>
	<order-skeleton v-if="!loadingComplete" />
	<view v-else>
		<!-- 地址 -->
		<navigator url="/pages/address/address" class="address-section base-style" v-if="goodsList[0] && goodsList[0].goods.type == 1">
			<view class="order-content">
				<view class="cen">
					<view class="top">
						<text class="set-address" v-if="!addressData.name">设置收货地址</text>
						<text class="name">{{addressData.name}}</text>
						<text class="mobile">{{addressData.mobile}}</text>
					</view>
					<text class="address">{{addressData.address}} {{addressData.area}}</text>
				</view>
				<text class="yticon icon-you"></text>
			</view>

			<image class="a-bg" src="@/static/bg_line.png"></image>
		</navigator>		
		<view class="goods-section">
			<!-- 商品列表 -->
			<view class="g-item" v-for="item,index in goodsList" :key="index">
				<image :src="item.ruleInfo.image"></image>
				<view class="right">
					<text class="title clamp" style="padding-top: 20rpx;">{{ item.goods.name }}</text>
					<text class="spec" v-if="item.ruleInfo.sku">{{ item.ruleInfo.sku }}</text>
					<view class="price-box">
						<text class="price" style="color:#e93323">￥ {{ item.ruleInfo.price }}</text>
						<text class="number">x {{ item.num }}</text>
					</view>
				</view>
			</view>
			
		</view>

		<!-- 优惠明细 -->
		<view class="yt-list" v-if="couponOpen == 1">
			<view class="yt-list-cell b-b" @click="toggleMask('show')">
				<view class="cell-icon">
					券
				</view>
				<text class="cell-tit clamp">优惠券</text>
				<text class="cell-tip active" v-if="trailData.coupon == 0">
					选择优惠券
				</text>
				<text class="cell-tip active" v-else>
					{{ checkedCouponName }}
				</text>
				<text class="cell-more wanjia wanjia-gengduo-d"></text>
			</view>
		</view>
		<!-- 金额明细 -->
		<view class="yt-list">
			<view class="yt-list-cell b-b">
				<text class="cell-tit clamp">商品金额</text>
				<text class="cell-tip">￥{{ orderInfo.totalPrice }}</text>
			</view>
			<view class="yt-list-cell b-b" v-if="trailData.coupon !=''">
				<text class="cell-tit clamp">优惠券抵扣</text>
				<text class="cell-tip red">-￥{{ orderInfo.coupon }}</text>
			</view>
			<view class="yt-list-cell b-b" v-if="userVipOpen == 1">
				<text class="cell-tit clamp">会员折扣</text>
				<text class="cell-tip red">-￥{{ orderInfo.vipDiscount }}</text>
			</view>
			<view class="yt-list-cell b-b">
				<text class="cell-tit clamp">运费</text>
				<text class="cell-tip red">{{ orderInfo.postage }}</text>
			</view>
			<view class="yt-list-cell desc-cell">
				<text class="cell-tit clamp">备注</text>
				<input class="desc" type="text" v-model="trailData.remark" placeholder="请填写备注信息" placeholder-class="placeholder" />
			</view>
		</view>
		
		<view class="yt-list" style="margin-top: 20rpx;">
			<view class="pay-way-header">
				<text class="pay-way-title">选择支付方式</text>
			</view>
			
			<view class="yt-list-cell b-b pay-option" @click="changePayType('wechat_pay')" v-if="payWay.wechat_pay == 1">
				<view class="pay-icon-wrapper">
					<uni-icons custom-prefix="iconfont" type="icon-weixinzhifu" size="28" color="#09bb07" class="icon-class"></uni-icons>
				</view>
				<text class="cell-tit clamp">微信支付</text>
				<label class="radio">
					<radio value="" color="#e93323" :checked="trailData.pay_way == 'wechat_pay'" />
					</radio>
				</label>
			</view>
			<view class="yt-list-cell b-b pay-option" v-if="canAlipay && payWay.alipay == 1" @click="changePayType('alipay')">
				<view class="pay-icon-wrapper">
					<uni-icons custom-prefix="iconfont" type="icon-zhifubao" size="28" color="#00aaea" class="icon-class"></uni-icons>
				</view>
				<text class="cell-tit clamp">支付宝</text>
				<label class="radio">
					<radio value="" color="#e93323" :checked="trailData.pay_way == 'alipay'" />
					</radio>
				</label>
			</view>
			<view class="yt-list-cell b-b pay-option" @click="changePayType('balance')" v-if="payWay.balance_pay == 1">
				<view class="pay-icon-wrapper">
					<uni-icons custom-prefix="iconfont" type="icon-jifen" size="28" color="#f90" class="icon-class"></uni-icons>
				</view>
				<view class="cell-tit clamp">
					<text>余额支付</text>
					<text class="balance-info">可用：￥{{ orderInfo.user_balance }}</text>
				</view>
				<label class="radio">
					<radio value="" color="#e93323" :checked="trailData.pay_way == 'balance'" />
					</radio>
				</label>
			</view>
		</view>
		<!-- 底部 -->
		<view class="footer">
			<view class="price-content">
				<text>实付款</text>
				<text class="price-tip">￥</text>
				<text class="price">{{ orderInfo.realPay }}</text>
			</view>
			<text class="submit" @click="submit">提交订单</text>
		</view>
		
		<!-- 优惠券面板 -->
		<view class="mask" :class="maskState===0 ? 'none' : maskState===1 ? 'show' : ''" @click="toggleMask">
			<view class="mask-content" @click.stop.prevent="stopPrevent">
				<view class="coupon-item" v-for="(item,index) in couponList" :key="index">
					<view class="con">
						<view class="left">
							<text class="title">{{item.name}}</text>
							<text class="time" v-if="item.validity_type == 1">{{ item.start_time }}至{{ item.end_time }}</text>
							<text class="time" v-else>领取后{{ item.receive_useful_day }}日内可用</text>
						</view>
						<view class="right">
							<text class="price" v-if="item.type == 1">{{parseFloat(item.amount)}}</text>
							<text class="discount" v-else>{{item.discount * 100}}折</text>
							<text v-if="item.is_threshold == 1">满{{ parseFloat(item.threshold_amount) }}元可用</text>
							<text v-else>无门槛</text>
						</view>
						
						<view class="circle l"></view>
						<view class="circle r"></view>
					</view>
					<view class="tips">
						<view class="btn" @click="checkCoupon(item)">使用</view>
					</view>
				</view>
				
				<xw-empty :isShow="couponList.length == 0" text="暂无可用的优惠券" textColor="#777777"></xw-empty>
			</view>
		</view>
	</view>
</template>

<script>
	import orderSkeleton from '@/components/skeleton/order.vue'
	export default {
		components: {
			orderSkeleton
		},
		data() {
			return {
				maskState: 0, //优惠券面板显示状态
				desc: '', //备注
				couponList: [],
				canAlipay: false,
				userVipOpen: 0,
				couponOpen: 0,
				orderInfo: {
					coupon: 0,
					postage: 0,
					realPay: 0,
					totalPrice: 0,
					vipDiscount: 0
				},
				addressData: {
					name: '',
					mobile: '',
					address: '',
					area: '',
					default: false,
				},
				orderData: [],
				goodsList: [] , // 购买商品的列表
				trailData: { // 试算数据
					goods: {},
					pay_way: '',
					coupon: 0,
					address_id: 0,
					cart_id: '',
					orderType: 1,
					other_order_param: {},
					remark: '',
				},
				payWay: {},
				checkedCouponName: '', // 选择的优惠券名
				loadingComplete: false,
				payLock: false
			}
		},
		onLoad(option) {
			uni.getStorage({
				key: 'CREATE_ORDER',
				success: (res) => {
					this.orderData = res.data
					this.getOrderInfo()
				}
			})
			
			this.getConfig()
			
			uni.$on('checkAddress', (data) => {
				this.addressData = data
				this.trailData. address_id = data.id
				this.trail()
			})
			
			//#ifdef H5
				this.canAlipay = true
			//#endif
			//#ifdef APP-VUE
				this.canAlipay = true	
			//#endif
		},
		methods: {
			// 获取支付基础配置
			async getConfig() {
				let res = await this.$api.order.getConfig.get()
				this.userVipOpen = res.data.userVip
				this.couponOpen = res.data.coupon
			},
			// 显示优惠券面板
			async toggleMask(type) {
				let timer = type === 'show' ? 10 : 300;
				let	state = type === 'show' ? 1 : 0;
				this.maskState = 2;
				setTimeout(() => {
					this.maskState = state;
				}, timer)
			},
			numberChange(data) {
				this.number = data.number;
			},
			async submit() {
				uni.showLoading({
					title: '支付中...'
				})
				if (this.payLock) {
					return 
				}
				this.payLock = true
				
				let res = await this.$api.order.createOrder.post(this.trailData)
				uni.hideLoading()
				this.payLock = false
				
				if (res.code == 0) {
					let data = res.data
					let self = this

					if (this.trailData.pay_way == 'wechat_pay') {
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
					} else if (this.trailData.pay_way == 'alipay') {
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
					this.$tool.msg(res.msg, 3000);
				}
			},
			// 获取订单信息
			async getOrderInfo() {
				let res = await this.$api.order.index.post({order_data: this.orderData})
				if (res.code == 0) {
					this.goodsList = res.data.buy_goods
					this.trailData.goods = JSON.parse(res.data.trail)
					this.trailData.cart_id = res.data.cart_ids
					this.trailData.orderType = res.data.type
					this.trailData.other_order_param = res.data.other_order_param
					this.payWay = res.data.payWayMap
					
					// 选择默认的支付
					if (this.payWay.wechat_pay == 1) {
						this.trailData.pay_way = 'wechat_pay'
					} else if (this.canAlipay && this.payWay.alipay == 1) {
						this.trailData.pay_way = 'alipay'
					} else if (this.payWay.balance_pay == 1) {
						this.trailData.pay_way = 'balance'
					}
					
					this.getAddress()
				} else {
					this.$tool.msg(res.msg)
				}
			},
			// 获取收获地址
			async getAddress() {
				let res = await this.$api.address.defaultAddress.get();
				if (res.code == 0 && res.data) {
					this.addressData.name = res.data.real_name
					this.addressData.mobile = res.data.phone
					this.addressData.address = res.data.province + res.data.city + res.data.county  
					this.addressData.area = res.data.detail
					this.addressData.default = true
					this.trailData.address_id = res.data.id
				}
				
				this.trail()
			},
			// 试算
			async trail(type) {
				let res = await this.$api.order.trail.post(this.trailData)
				if (res.code == 0) {
					this.orderInfo = res.data
					// 获取合适的优惠券
					if (type != 'ck' && this.couponOpen == 1) {
						this.getValidCoupon()
					}
				} else {
					this.$tool.msg(res.msg);
				}
				
				this.$nextTick(() => {
					this.loadingComplete = true
				})
			},
			//选择支付方式
			changePayType(type) {
				this.trailData.pay_way = type;
			},
			// 优惠券列表
			async getValidCoupon() {
				let res = await this.$api.coupon.validCoupon.post({goods: JSON.stringify(this.trailData.goods), amount: this.orderInfo.totalPrice})
				this.couponList = res.data
			},
			// 选则使用优惠券
			checkCoupon(item) {
				this.checkedCouponName = item.name
				this.trailData.coupon = item.code
				this.maskState = 0
				
				this.trail('ck')
			},
			stopPrevent(){},
			// 关闭弹窗
			closeDialog() {
				localStorage.setItem('pay_notice', 2)
				this.$refs.message.close()
			},
			// 前往订单列表
			toOrder() {
				localStorage.setItem('pay_notice', 2)
				uni.redirectTo({
					url: '/pages/order/order'
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	page {
		background: #f5f5f5;
		padding-bottom: 100upx;
	}
	
	.btn {
		width: 70px;
		height: 28px;
		border-radius: 14px;
		font-size: 12px;
		text-align: center;
		line-height: 28px;
		color: #fff;
		background: linear-gradient(135deg, #ff6b6b, #e93323);
		float: right;
		margin-right: 15px;
		margin-bottom: 10px;
		transition: all 0.3s ease;
		
		&:active {
			transform: scale(0.95);
		}
	}
	
	.set-address {
		margin-left: 30px;
		font-size: 32rpx;
		color: #606266;
		font-weight: 500;
	}
	
	.address-section {
		padding: 40upx 0;
		background: #fff;
		position: relative;
		border-radius: 16upx;
		margin: 20upx 24upx 0;
		overflow: hidden;
		border: 1px solid #f0f0f0;
		transition: all 0.3s ease;

		&:active {
			transform: scale(0.98);
			background: #f8f8f8;
		}

		.order-content {
			display: flex;
			align-items: center;
		}

		.icon-shouhuodizhi {
			flex-shrink: 0;
			display: flex;
			align-items: center;
			justify-content: center;
			width: 90upx;
			color: #888;
			font-size: 44upx;
		}

		.cen {
			display: flex;
			flex-direction: column;
			flex: 1;
			width: 90%;
			font-size: 28upx;
			color: $font-color-dark;
		}

		.name {
			font-size: 34upx;
			margin-right: 24upx;
			margin-left: 30px;
			font-weight: 600;
			color: #303133;
		}

		.address {
			margin-top: 16upx;
			margin-right: 20upx;
			margin-left: 30px;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			display: block;
			color: $font-color-light;
			line-height: 1.4;
		}

		.icon-you {
			font-size: 32upx;
			color: $font-color-light;
			margin-right: 30upx;
			transition: transform 0.3s ease;
		}

		&:active .icon-you {
			transform: translateX(4upx);
		}

		.a-bg {
			position: absolute;
			left: 0;
			bottom: 0;
			display: block;
			width: 100%;
			height: 4upx;
			background: linear-gradient(90deg, #e93323, #ff6b6b);
		}
	}

	.goods-section {
		margin-top: 20upx;
		background: #fff;
		padding-bottom: 1px;
		border-radius: 16upx;
		margin: 20upx 24upx 0;
		overflow: hidden;

		.g-header {
			display: flex;
			align-items: center;
			height: 84upx;
			padding: 0 30upx;
			position: relative;
			border-bottom: 1px solid #f0f0f0;
		}

		.logo {
			display: block;
			width: 50upx;
			height: 50upx;
			border-radius: 100px;
		}

		.name {
			font-size: 30upx;
			color: $font-color-base;
			margin-left: 24upx;
		}

		.g-item {
			display: flex;
			margin: 24upx 30upx;
			padding: 20upx;
			background: #fafafa;
			border-radius: 12upx;
			transition: all 0.3s ease;
			border: 1px solid #f0f0f0;

			&:active {
				transform: scale(0.98);
				background: #f5f5f5;
			}

			image {
				flex-shrink: 0;
				display: block;
				width: 140upx;
				height: 140upx;
				border-radius: 8upx;
				transition: transform 0.3s ease;
				
				&:active {
					transform: scale(0.95);
				}
			}

			.right {
				flex: 1;
				padding-left: 24upx;
				overflow: hidden;
				display: flex;
				flex-direction: column;
				justify-content: space-between;
			}

			.title {
				font-size: 30upx;
				color: $font-color-dark;
				font-weight: 500;
				line-height: 1.4;
			}

			.spec {
				font-size: 26upx;
				color: $font-color-light;
				margin-top: 8upx;
				background: #f0f0f0;
				padding: 4upx 8upx;
				border-radius: 4upx;
				display: inline-block;
			}

			.price-box {
				display: flex;
				align-items: center;
				justify-content: space-between;
				font-size: 32upx;
				color: $font-color-dark;
				padding-top: 16upx;

				.price {
					font-weight: 600;
					color: #e93323;
					font-size: 34upx;
				}
				
				.number{
					font-size: 26upx;
					color: $font-color-base;
					background: #f0f0f0;
					padding: 4upx 12upx;
					border-radius: 12upx;
				}
			}

			.step-box {
				position: relative;
			}
		}
	}
	
	.yt-list {
		margin-top: 20upx;
		background: #fff;
		border-radius: 16upx;
		margin: 20upx 24upx 0;
		overflow: hidden;
	}

	.yt-list-cell {
		display: flex;
		align-items: center;
		padding: 20upx 30upx;
		line-height: 50upx;
		position: relative;
		transition: background-color 0.3s ease;

		&.cell-hover {
			background: #f8f8f8;
		}

		&.b-b:after {
			left: 30upx;
			right: 30upx;
			border-color: #f0f0f0;
		}

		.cell-icon {
			height: 36upx;
			width: 36upx;
			font-size: 22upx;
			color: #fff;
			text-align: center;
			line-height: 36upx;
			background: linear-gradient(135deg, #ff6b6b, #e93323);
			border-radius: 8upx;
			margin-right: 16upx;
			font-weight: 500;

			&.hb {
				background: linear-gradient(135deg, #ffc107, #ff9800);
			}

			&.lpk {
				background: linear-gradient(135deg, #4caf50, #2e7d32);
			}
		}

		.cell-more {
			align-self: center;
			font-size: 24upx;
			color: $font-color-light;
			margin-left: 8upx;
			margin-right: -10upx;
		}

		.cell-tit {
			flex: 1;
			font-size: 28upx;
			color: $font-color-dark;
			margin-right: 10upx;
			font-weight: 500;
		}

		.cell-tip {
			font-size: 28upx;
			color: $font-color-dark;
			font-weight: 500;

			&.disabled {
				color: $font-color-light;
			}

			&.active {
				color: #e93323;
			}
			
			&.red{
				color: #e93323;
			}
		}

		&.desc-cell {
			.cell-tit {
				max-width: 90upx;
			}
		}

		.desc {
			flex: 1;
			font-size: $font-base;
			color: $font-color-dark;
			background: #f8f8f8;
			border-radius: 8upx;
			border: 1px solid #f0f0f0;
		}
	}
	
	.footer{
		position: fixed;
		left: 0;
		bottom: 0;
		z-index: 995;
		display: flex;
		align-items: center;
		width: 100%;
		height: 100upx;
		justify-content: space-between;
		font-size: 30upx;
		background-color: #fff;
		z-index: 998;
		color: $font-color-base;
		border-top: 1px solid #f0f0f0;
		
		.price-content{
			padding-left: 30upx;
			display: flex;
			align-items: center;
		}
		
		.price-tip{
			color: #e93323;
			margin-left: 8upx;
			font-weight: 500;
		}
		
		.price{
			font-size: 38upx;
			color: #e93323;
			font-weight: 600;
		}
		
		.submit{
			display:flex;
			align-items:center;
			justify-content: center;
			width: 280upx;
			height: 100%;
			color: #fff;
			font-size: 32upx;
			background: linear-gradient(135deg, #ff6b6b, #e93323);
			font-weight: 500;
			letter-spacing: 2upx;
			transition: all 0.3s ease;
			
			&:active {
				transform: scale(0.98);
			}
		}
	}
	
	/* 优惠券面板 */
	.mask{
		display: flex;
		align-items: flex-end;
		position: fixed;
		left: 0;
		top: var(--window-top);
		bottom: 0;
		width: 100%;
		background: rgba(0,0,0,0);
		z-index: 9995;
		transition: .3s;
		
		.mask-content{
			width: 100%;
			min-height: 30vh;
			max-height: 70vh;
			background: #f5f5f5;
			transform: translateY(100%);
			transition: .3s;
			overflow-y:scroll;
			border-radius: 24upx 24upx 0 0;
		}
		
		&.none{
			display: none;
		}
		
		&.show{
			background: rgba(0,0,0,.5);
			
			.mask-content{
				transform: translateY(0);
			}
		}
	}

	/* 优惠券列表 */
	.coupon-item{
		display: flex;
		flex-direction: column;
		margin: 20upx 24upx;
		background: #fff;
		border-radius: 16upx;
		overflow: hidden;
		
		.con{
			display: flex;
			align-items: center;
			position: relative;
			height: 140upx;
			padding: 0 30upx;
			background: linear-gradient(135deg, #fff5f5, #fff);
			
			&:after{
				position: absolute;
				left: 0;
				bottom: 0;
				content: '';
				width: 100%;
				height: 0;
				border-bottom: 1px dashed #f0f0f0;
				transform: scaleY(50%);
			}
		}
		
		.left{
			display: flex;
			flex-direction: column;
			justify-content: center;
			flex: 1;
			overflow: hidden;
			height: 100upx;
		}
		
		.title{
			font-size: 32upx;
			color: $font-color-dark;
			margin-bottom: 10upx;
			font-weight: 600;
		}
		
		.time{
			font-size: 24upx;
			color: $font-color-light;
		}
		
		.right{
			display: flex;
			flex-direction: column;
			justify-content: center;
			align-items: center;
			font-size: 26upx;
			color: $font-color-base;
			height: 100upx;
		}
		
		.price{
			font-size: 48upx;
			color: #e93323;
			font-weight: 600;
			
			&:before{
				content: '￥';
				font-size: 28upx;
				margin-right: 4upx;
			}
		}
		
		.tips{
			font-size: 24upx;
			color: $font-color-light;
			line-height: 70upx;
			padding-left: 30upx;
			background: #fafafa;
		}
		
		.circle{
			position: absolute;
			left: -12upx;
			bottom: 35upx;
			z-index: 10;
			width: 24upx;
			height: 24upx;
			background: #f5f5f5;
			border-radius: 100px;
			
			&.r{
				left: auto;
				right: -12upx;
			}
		}
	}
	
	radio {
		transform:scale(0.8);
	}
	
	.icon-class {
		color: $icon-color;
	}
	
	.pay-way-title {
		font-size: 28upx;
		padding: 24upx 0upx 16upx 30upx;
		color: #606266;
		font-weight: 600;
		border-bottom: 1px solid #f0f0f0;
	}
	
	.pay-notice {
		width: 250px;
		height: 150px;
		padding: 20px;
		margin: 200px auto;
		background: #fff;
		text-align: center;
		border-radius: 16upx;
	}
	
	.base-style {
		border-radius: 16upx;
		margin: 20upx 24upx 0;
		overflow: hidden;
	}
	
	.pay-way-header {
		padding: 24upx 0upx 16upx 30upx;
		border-bottom: 1px solid #f0f0f0;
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
