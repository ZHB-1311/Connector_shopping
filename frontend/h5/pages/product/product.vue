<template>
	<view class="container">
		<view class="carousel">
			<swiper indicator-dots circular=true duration="400">
				<swiper-item class="swiper-item" v-for="(item,index) in imgList" :key="index">
					<view class="image-wrapper">
						<image
							:src="item"
							class="loaded"
							mode="aspectFill"
							@click="previewCarouselImage(index)"
						></image>
					</view>
				</swiper-item>
			</swiper>
		</view>
		
		<view class="introduce-section base-style">
			<text class="title">{{ goodsInfo.name }}</text>
			<view class="price-box">
				<text class="price-tip">¥</text>
				<text class="price">{{ goodsInfo.price }}</text>
				<text class="m-price">¥ {{ goodsInfo.original_price }} </text>
				<!--<text class="coupon-tip">7折</text>-->
				<div style="margin-left:auto;" @click="share" v-if="nowUserId > 0 && canShare">
					<uni-icons type="redo-filled" size="23" color="#e93323"></uni-icons>
				</div>
			</view>
			<view class="bot-row">
				<text>销量: {{ goodsInfo.sales }}</text>
				<text>库存: {{ goodsInfo.stock }}</text>
				<text>浏览量: {{ goodsInfo.views }}</text>
			</view>
		</view>
		
		<view class="c-list base-style">
			<view class="c-row b-b" @click="toggleSpec" v-if="specChildList.length > 0">
				<text class="tit">选择</text>
				<view class="con">
					<text class="selected-text" v-for="(sItem, sIndex) in specSelected" :key="sIndex">
						{{sItem.name}}
					</text>
				</view>
				<text class="yticon icon-you"></text>
			</view>
			<view class="c-row b-b" v-if="couponOpen == 1 && couponList.length > 0" @click="toggleMask('show')" @click.stop.prevent="stopPrevent">
				<text class="tit">优惠券</text>
				<text class="con t-r red">领取优惠券</text>
				<text class="yticon icon-you"></text>
			</view>
			<view class="c-row b-b" v-if="goodsAttr.length > 0">
				<text class="tit">参数</text>
				<view class="con-list">
					<text v-for="(item, index) in goodsAttr" :key="index">{{ item.name }}: {{ item.value }}</text>
				</view>
			</view>
			<view class="c-row b-b">
				<text class="tit">服务</text>
				<view class="bz-list con">
					<text>7天无理由退换货 ·</text>
					<text>假一赔十 ·</text>
				</view>
			</view>
		</view>
		
		<!-- 评价 -->
		<view class="eva-section base-style">
			<view class="e-header">
				<text class="tit">评价</text>
				<text>({{ commentTotal }})</text>
				<text class="tip" @click="goComment">好评率 {{ goodPercent }}%</text>
				<uni-icons type="forward" size="14" color="#909399"></uni-icons>
			</view> 
			<view class="eva-box" v-if="comments.content">
				<image class="portrait" :src="comments.user_avatar" mode="aspectFill"></image>
				<view class="right">
					<text class="name">{{ comments.user_name }}</text>
					<text class="con">{{ comments.content }}</text>
					<view class="bot">
						<text class="attr">购买规格：{{ comments.sku }}</text>
						<text class="time">{{ comments.create_time }}</text>
					</view>
				</view>
			</view>
		</view>
		
		<view class="detail-desc base-style">
			<view class="d-header">
				<text>详情</text>
			</view>
			<rich-text :nodes="desc"></rich-text>
		</view>
		
		<!-- 底部操作菜单 -->
		<view class="page-bottom">
			<navigator url="/pages/index/index" open-type="switchTab" class="p-b-btn">
				<uni-icons custom-prefix="iconfont" type="icon-shangpu" size="20" color="#909399" class="icon-class"></uni-icons>
				<text>首页</text>
			</navigator>
			<navigator url="/pages/cart/cart" open-type="switchTab" class="p-b-btn">
				<uni-badge class="uni-badge-left-margin" :text="cartNum" absolute="rightTop" size="small" :customStyle="{background: '#e93323'}">
					<uni-icons custom-prefix="iconfont" type="icon-gouwuche" size="22" color="#909399" class="icon-class"></uni-icons>
				</uni-badge>
				<text>购物车</text>
			</navigator>
			<view class="p-b-btn" @click="toFavorite">
				<uni-icons custom-prefix="iconfont" type="icon-shoucang" size="20" color="#e93323" class="icon-class" v-if="favorite"></uni-icons>
				<uni-icons custom-prefix="iconfont" type="icon-shoucang" size="20" color="#909399" class="icon-class" v-else></uni-icons>
				<text style="margin-top: 2px;">收藏</text>
			</view>
			
			<view class="action-btn-group" v-if="goodsInfo.type != 2">
				<button type="primary" class="action-btn no-border buy-now-btn" @click="addCart">加入购物车</button>
				<button type="primary" class="action-btn no-border add-cart-btn" @click="buy">立即购买</button>
			</view>
			<view class="action-btn" v-else>
				<button type="primary" class="action-btn no-border" @click="buy" style="width: 200px;background: #e93323;">立即购买</button>
			</view>
		</view>
		
		<!-- 优惠券面板 -->
		<view class="mask" :class="maskState===0 ? 'none' : maskState===1 ? 'show' : ''" @click="toggleMask">
			<view class="mask-content" @click.stop.prevent="stopPrevent">
				<!-- 优惠券页面，仿mt -->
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
						<view class="btn" v-if="item.received == 0" @click="receive(item.id)" style="width: 60px;">领取</view>
						<view class="btn gray" v-else style="width: 60px;">领取</view>
					</view>
				</view>
				
				<xw-empty :isShow="couponList.length == 0" text="暂无可用的优惠券" textColor="#777777"></xw-empty>
			</view>
			
		</view>
		
		<!-- 多规格-模态层弹窗 -->
		<view 
			class="popup spec" 
			:class="specClass"
			@touchmove.stop.prevent="stopPrevent"
			@click="toggleSpec"
		>
			<!-- 遮罩层 -->
			<view class="mask"></view>
			<view class="layer attr-content" @click.stop="stopPrevent" :style="{'min-height':height + 'vh'}">
				<view class="a-t">
					<image :src="skuInfo.image" @click="previewImage(skuInfo.image)"></image>
					<view class="right">
						<text class="price">¥ {{ skuInfo.price }}</text>
						<text class="stock">库存：{{ skuInfo.stock }} {{ goodsInfo.unit }}</text>
						<view class="selected" v-if="spec == 2">
							已选：
							<text class="selected-text" v-for="(sItem, sIndex) in specSelected" :key="sIndex">
								{{sItem.name}}
							</text>
						</view>
					</view>
				</view>
				<view 
					v-for="(item,index) in specList" 
					:key="index" 
					class="attr-list" 
					v-if="spec == 2">
					<text>{{item.name}}</text>
					<view class="item-list">
						<text 
							v-for="(childItem, childIndex) in specChildList" 
							v-if="childItem.pid === item.id"
							:key="childIndex" class="tit"
							:class="{selected: childItem.selected}"
							@click="selectSpec(childIndex, childItem.pid)"
						>
							{{childItem.name}}
						</text>
					</view>
				</view>
				<view class="attr-list" style="margin-top: 16upx;">
					<text style="width: 20%;">数量</text>
					<view style="margin-left:70%;margin-top: -34upx;">
						<uni-number-box :min="1" :max="skuInfo.stock" @change="changeNum" v-model="buyNum"/>
					</view>
				</view>
				<button class="buy-btn" @click="confirm" v-if="canBuy && optType == 2">立即购买</button>
				<button class="buy-btn" @click="confirm" v-else-if="optType == 1">加入购物车</button>
				<button class="buy-btn" style="background: #bbb!important;" v-else>暂无产品</button> 
			</view>
		</view>
		
		<uni-popup ref="poster" type="bottom">
			<view class="poster-box">
				<!--<view class="poster-menu-item">
					<uni-icons type="weixin" size="40" color="#5eae72"></uni-icons><br/>
					分享给好友
					<button id="shareBtn" open-type="share" style="width: 40%;"></button>
				</view>-->
				<view class="poster-menu-item" @click="makePoster">
					<uni-icons type="image-filled" size="40" color="#5391f1"></uni-icons><br/>
					生成海报
				</view>
			</view>
		</uni-popup>
		
		
		<view class="poster-pop" v-if="showPoster">
			<image src="/static/poster-close.png" class="close" @click="closePoster"></image>
			<image :src="posterSrc"></image>
			<!-- #ifndef H5  -->
			<view class="save-poster" @click="savePosterPath">保存到手机</view>
			<!-- #endif -->
			<!-- #ifdef H5 -->
			<view class="keep">长按图片可以保存到手机</view>
			<!-- #endif -->
		</view>
		<view class="mask" v-if="showPoster"></view>

		<canvas class="canvas" canvas-id="myCanvas" v-show="canvasStatus"></canvas>
		<canvas class="canvas" canvas-id="qrcode" v-show="qrStatus"/>
	</view>
</template>

<script>
	import xwEmpty from '@/components/xw-empty/xw-empty';
	import utils from '@/utils/util';
	// #ifdef H5
	import uQRCode from '@/components/qrcode/qrcode.js' // 引入uqrcode.js
	// #endif
	import {
		UID
	} from '@/config/cache';
	import Cache from '@/utils/cache';
	
	export default{
		components: {
			xwEmpty
		},
		data() {
			return {
				maskState: 0, //优惠券面板显示状态
				couponList: [], // 优惠券
				specClass: 'none',
				favorite: false, // 收藏
				specSelected:[], // 已选择的规格
				imgList: [],
				goodsInfo: {}, // 商品数据
				goodsRuleMap: {}, // 规格数据
				skuInfo: {}, // 规格信息
				desc: '',
				specList: [], // 商品规格数据
				goodsAttr: [], // 参数
				specChildList: [], // 子规格
				commentTotal: 0, // 累计评价数量
				goodPercent: 0,
				goodsId: 0,
				comments: {
					content: ''
				},
				height: 40,
				cartNum: 0,
				couponOpen: 1, // 是否打开优惠券
				order_type: 1,
				spec: 1, // 1:单规格 2:多规格
				buyNum: 1,
				canBuy: true,
				spId: 0, // 推广人id
				optType: 1 ,// 1:加入购物车 2:购买
				posterSrc: '' ,// 临时路径
				showPoster: false,
				canvasStatus: false,
				qrStatus: false,
				nowUserId: 0,
				canShare: true // 可以分享
			};
		},
		// 分享给好友
		onShareAppMessage(res) {
			return {
				title: this.goodsInfo.name,
				path: '/pages/product/product?id=' + this.goodsId
			}
		},
		// 分享到朋友圈
		onShareTimeline() {
			return {
				title: this.goodsInfo.name,
				path: '/pages/product/product?id=' + this.goodsId,
				imageUrl: this.imgList[0]
			};
		},
		async onLoad(options) {
			let id = 0
			// 通过分享进入 scene值是id=1&spId=1 id是商品id spId是推广人id
			// #ifdef MP || APP-PLUS
			let scene = options.scene
			if (scene) {
				scene = decodeURIComponent(scene)
				let sceneMap = scene.split('&')
				id = this.goodsId = sceneMap[0].split('=')[1]
				this.spId = sceneMap[1].split('=')[1]
			} else {
				id = this.goodsId = options.id
			}
			// #endif
			
			// #ifdef H5
			id = this.goodsId = options.id
			this.spId = options.spId ? options.spId : 0
			// #endif
	
			// 当前用户
			this.nowUserId = Cache.get(UID) ? Cache.get(UID) : 0
			// 存储推广用户
			if (this.nowUserId == 0 && this.canShare) {
				uni.setStorageSync('spId', this.spId)
			} else {
				uni.removeStorageSync('spId')
			}
	
			this.getConfig()
			this.getGoodsDetail(id)
			this.getComments()
			this.getCarNum()
		},
		methods: {
			// 获取基础配置
			async getConfig() {
				let res = await this.$api.order.getConfig.get({goods_id: this.goodsId})
				this.couponOpen = res.data.coupon
				if (this.couponOpen == 1) {
					this.getCouponList()
				}
				this.canShare = res.data.agent == 1
			},
			// 商品详情
			async getGoodsDetail(goodsId) {
				let res = await this.$api.goods.detail.get({id: goodsId})
				if (res.code != 0) {
					this.$tool.msg(res.msg)
					setTimeout(() => {
						window.location.href = '/'
					}, 1000)
					return ;
				}
				this.imgList = res.data.goodsDetail.slider_image
				this.goodsInfo = res.data.goodsDetail
				this.spec = res.data.goodsDetail.spec
				
				if (this.spec == 2) {
					this.height = 40
				} else {
					this.height = 25
					this.skuInfo.image = res.data.goodsDetail.slider_image[0]
					this.skuInfo.price = res.data.goodsDetail.price
					this.skuInfo.stock = res.data.goodsDetail.stock
				}
				
				// 如果是多规格
				if (res.data.goodsRule) {
					let index = 1;
					res.data.goodsRule.rule.forEach(item => {
						
						this.specList.push({
							id: index,
							name: item.title
						});
						
						item.item.forEach(item2 => {
							this.specChildList.push({
								pid: index,
								name: item2
							});
						})
						index++;
					});
					
					this.goodsRuleMap = res.data.goodsRuleMap
					
					// 规格 默认选中第一条
					let sku = this.goodsRuleMap[0].sku
					let skuMap = sku.split('※')
					skuMap.forEach(item => {
						for (let cItem of this.specChildList) {
							if (cItem.name === item) {
								this.$set(cItem, 'selected', true);
								this.specSelected.push(cItem);
								break;
							}
						}
					})
					
					this.goodsRuleMap.forEach (item => {
						if (item.sku == sku) {
							this.skuInfo = item
						}
					})
					
					this.goodsInfo.price = this.skuInfo.price
					this.goodsInfo.original_price = this.skuInfo.original_price
				}
				
				this.goodsAttr = utils.filterGoodsAttr(res.data.goodsAttr)
				this.desc = res.data.goodsContent.content.replace(/\<img/gi, '<img style="max-width:100%;height:auto"')
				this.commentTotal = res.data.commentTotal
				this.goodPercent = res.data.goodPercent
				this.favorite = res.data.favorite
			},
			// 规格弹窗开关
			toggleSpec() {
				if (this.specClass === 'show') {
					this.specClass = 'hide';
					setTimeout(() => {
						this.specClass = 'none';
					}, 250);
				} else if (this.specClass === 'none') {
					this.specClass = 'show';
				}
			},
			//选择规格
			selectSpec(index, pid) {
				let list = this.specChildList;
				list.forEach(item => {
					if (item.pid === pid) {
						this.$set(item, 'selected', false);
					}
				})

				this.$set(list[index], 'selected', true);
				// 存储已选择
				this.specSelected = []; 
				let sku = '';
				list.forEach(item => { 
					if(item.selected === true){ 
						sku += item.name + '※'
						this.specSelected.push(item); 
					} 
				})
				sku = sku.substr(0, sku.length - 1)
				let hasRule = false
				this.goodsRuleMap.forEach (item => {
					if (item.sku == sku && item.stock > 0) {
						hasRule = true
						this.skuInfo = item
					}
				})
				
				if (hasRule) {
					this.goodsInfo.price = this.skuInfo.price
					this.goodsInfo.original_price = this.skuInfo.original_price
					this.canBuy = true
				} else {
					this.canBuy = false // 不可购买
				}
			},
			// 优惠券
			toggleMask(type) {
				let timer = type === 'show' ? 10 : 300;
				let	state = type === 'show' ? 1 : 0;
				this.maskState = 2;
				setTimeout(() => {
					this.maskState = state;
				}, timer)
			},
			// 购买
			buy() {
				this.optType = 2
				this.specClass = 'show';
			},
			// 选择数量
			changeNum(val) {
				this.buyNum = val
			},
			// 收藏
			async toFavorite() {
				if (this.favorite) {
					let res = await this.$api.collect.removeByGoods.get({goods_id: this.goodsId})
					if (res.code == 0) {
						this.favorite = false
					} else {
						this.$tool.msg(res.msg);
					}
					return ;
				}
				
				let res = await this.$api.collect.add.post({
					goods_id: this.goodsId,
					goods_name: this.goodsInfo.name,
					goods_pic: this.goodsInfo.slider_image[0],
					price: this.goodsInfo.price
				})
				
				if (res.code == 0) {
					this.$tool.msg(res.msg)
					this.favorite = true
				} else {
					this.$tool.msg(res.msg)
				}
			},
			// 获取评论
			async getComments() {
				let res = await this.$api.goods.comments.get({
					limit: 1,
					goods_id: this.goodsId,
					type: 0
				})
				
				if (res.data.list.data[0]) {
					this.comments = res.data.list.data[0]
				}
			},
			// 获取购物车数量
			async getCarNum() {
				let res = await this.$api.cart.num.get();
				this.cartNum = res.data
			},
			// 增加购物车
			async addCart() {
				this.optType = 1
				this.specClass = 'show';
			},
			// 规格选择确定
			async confirm() {
				let rule = [];
				this.specSelected.forEach(item => {
					rule.push(item.name)
				})
				
				this.specClass = 'hide';
				setTimeout(() => {
					this.specClass = 'none';
				}, 250);
				
				// 加入购物车
				if (this.optType == 1) {
					
					let res = await this.$api.cart.add.post({
						goods_id: this.goodsId,
						rule: rule,
						num: this.buyNum
					});
					
					this.$tool.msg(res.msg);
					this.getCarNum()
					this.buyNum = 1
					// 通知购物车页立即刷新（否则切到购物车仍显示旧数据）
					if (res.code == 0) {
						try { uni.$emit('cart:changed') } catch (e) {}
					}
				} else { // 购买
					
					let param = [];
					// 多规格
					if (this.spec == 2) {
						let res = await this.$api.goods.sku.get({
							goods_id: this.goodsId,
							sku: rule.join('※')
						})
						
						if (res.code == 0) {
							param = [{id: parseInt(this.goodsId), num: this.buyNum, rule_id: res.data.id}];
						} else {
							this.$tool.msg(res.msg);
						}
					} else if (this.spec == 1) { // 单规格
						param = [{id: parseInt(this.goodsId), num: this.buyNum, rule_id: 0}];
					}
					
					uni.setStorage({
						key: 'CREATE_ORDER',
						data: JSON.stringify(param)
					})
					
					uni.navigateTo({
						url: `/pages/order/createOrder`
					})
				}
			},
			// 获取优惠券列表
			async getCouponList() {
				let res = await this.$api.coupon.couponList.get({
					goods_id: this.goodsId
				})
				this.couponList = res.data
			},
			// 领取优惠券
			async receive(id) {
				
				let res = await this.$api.coupon.receive.post({id: id})
				if (res.code == 0) {
					this.$tool.msg(res.msg)
					this.getCouponList()
				} else {
					this.$tool.msg(res.msg, 3000, false, 'error')
				}
			},
			stopPrevent() {},
			// 商品评价
			goComment() {
				uni.navigateTo({
					url: `/pages/product/comment?goods_id=` + this.goodsId
				})
			},
			// 分销分享
			share() {
				this.$refs.poster.open()
			},
			// 生成海报
			async makePoster() {
				this.$refs.poster.close()
				uni.showLoading({
					title: '海报生成中...'
				})
				this.canvasStatus = true
				
				// #ifdef MP
				uni.downloadFile({
					url: this.imgList[0],
					success: async (res) => {
						let qrcode = await this.$api.agent.getQrCode.post({goods_id: this.goodsId, spId: this.nowUserId})
						uni.downloadFile({
							url: qrcode.data,
							success: (res2) => {
								let imgs = [
									'/static/poster-bg.png',
									res.tempFilePath, // 产品图片
									res2.tempFilePath // 太阳码
								];
								this.toMakePoster(imgs)
							}
						});
					}
				});
				// #endif
				// #ifdef H5
				let goodsImg = await this.$api.common.path2Base64.post({path: this.imgList[0]})
				let qrcode = ''
				let imgs = [
					'/static/poster-bg.png',
					goodsImg.data,
					qrcode
				];
				this.qrStatus = true
				uQRCode.make({
					canvasId: 'qrcode',
					componentInstance: this,
					text: window.location.href + '&spId=' + this.nowUserId,
					size: 220,
					margin: 0,
					backgroundColor: '#ffffff',
					foregroundColor: '#000000',
					fileType: 'jpg',
					errorCorrectLevel: uQRCode.errorCorrectLevel.H,
					success: res => {
						imgs[2] = res
						this.toMakePoster(imgs)
					}
				})
				// #endif
			},
			// 关闭海报
			closePoster() {
				this.showPoster = false
			},
			toMakePoster(imgs) {
				utils.poster2canvas(imgs, this.goodsInfo.name, this.goodsInfo.price, this.goodsInfo.original_price, (res) => {
					uni.hideLoading()
					this.showPoster = true
					this.canvasStatus = false
					this.posterSrc = res
				});
			},
			// 保存海报
			// #ifdef MP
			savePosterPath: function() {
				let that = this;
				uni.getSetting({
					success(res) {
						if (!res.authSetting["scope.writePhotosAlbum"]) {
							uni.authorize({
								scope: "scope.writePhotosAlbum",
								success() {
									uni.saveImageToPhotosAlbum({
										filePath: that.posterSrc,
										success: function(res) {
											that.showPoster = false
											that.$tool.msg('保存成功', 1500, false, 'success')
										},
										fail: function(res) {
											that.$tool.msg('保存失败', 1500, false, 'error')
										},
									});
								},
							});
						} else {
							uni.saveImageToPhotosAlbum({
								filePath: that.posterSrc,
								success: function(res) {
									that.showPoster = false
									that.$tool.msg('保存成功', 1500, false, 'success')
								},
								fail: function(res) {
									that.$tool.msg('保存失败', 1500, false, 'error')
								},
							});
						}
					},
				});
			},
			// #endif
			//#ifdef APP-PLUS
			savePosterPath() {
				let that = this;
				uni.saveImageToPhotosAlbum({
					filePath: that.posterSrc,
					success: function(res) {
						that.showPoster = false
						that.$tool.msg('保存成功', 1500, false, 'success')
					},
					fail: function(res) {
						that.$tool.msg('保存失败', 1500, false, 'error')
					},
				});
			},
			// #endif
			// 预览图片
			previewImage(imageUrl) {
				if (!imageUrl) {
					this.$tool.msg('图片不存在');
					return;
				}
				uni.previewImage({
					urls: [imageUrl],
					current: imageUrl
				});
			},
			// 预览轮播图
			previewCarouselImage(index) {
				uni.previewImage({
					urls: this.imgList,
					current: index
				});
			}
		},
	}
</script>

<style lang='scss' scoped>
	.container {
		background: #f4f4f4;
	}
	.icon-you{
		font-size: $font-base + 2upx;
		color: #888;
	}
	.carousel {
		height: 750upx;
		position: relative;
		border-radius: 0 0 30upx 30upx;
		overflow: hidden;
		box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
		swiper{
			height: 100%;
		}
		.image-wrapper{
			width: 100%;
			height: 100%;
		}
		.swiper-item {
			display: flex;
			justify-content: center;
			align-content: center;
			height: 750upx;
			overflow: hidden;
			image {
				width: 100%;
				height: 100%;
				transition: transform 0.3s ease;
				cursor: pointer;
			}
			image:hover {
				transform: scale(1.03);
			}
			image:active {
				transform: scale(0.98);
			}
		}
	}
	
	/* 标题简介 */
	.introduce-section{
		background: #fff;
		padding: 30upx;
		border-radius: 20upx;
		position: relative;
		z-index: 2;
		
		.title{
			font-size: 36upx;
			font-weight: 600;
			color: $font-color-dark;
			line-height: 1.4;
			margin-bottom: 15upx;
		}
		.price-box{
			display:flex;
			align-items:baseline;
			padding: 15upx 0;
			border-bottom: 1px solid #f5f5f5;
			margin-bottom: 15upx;
		}
		.price-tip{
			font-size: 28upx;
			color: $base-color;
			font-weight: 500;
		}
		.price{
			font-size: 48upx;
			font-weight: 700;
			color: $base-color;
			margin-right: 15upx;
		}
		.m-price{
			margin-right: 15upx;
			color: $font-color-light;
			text-decoration: line-through;
			font-size: 26upx;
		}
		.coupon-tip{
			align-items: center;
			padding: 6upx 12upx;
			background: linear-gradient(135deg, #ff6b6b, #ee5a24);
			font-size: $font-sm;
			color: #fff;
			border-radius: 20upx;
			line-height: 1;
			transform: translateY(-2upx);
			box-shadow: 0 4upx 10upx rgba(238, 90, 36, 0.3);
		}
		.bot-row{
			display:flex;
			align-items:center;
			padding-top: 15upx;
			font-size: $font-sm;
			color: $font-color-light;
			text{
				flex: 1;
				position: relative;
				padding-left: 24upx;
			}
			text:before {
				content: '';
				position: absolute;
				left: 0;
				top: 50%;
				transform: translateY(-50%);
				width: 16upx;
				height: 16upx;
				background-color: #f0f0f0;
				border-radius: 50%;
			}
			text:nth-child(1):before {
				background-color: #4cd964;
			}
			text:nth-child(2):before {
				background-color: #f0ad4e;
			}
			text:nth-child(3):before {
				background-color: #5391f1;
			}
		}
	}
	
	.c-list{
		font-size: $font-sm + 2upx;
		color: $font-color-base;
		background: #fff;
		border-radius: 20upx;
		overflow: hidden;
		.c-row{
			display:flex;
			align-items:center;
			padding: 30upx;
			position:relative;
			transition: background-color 0.3s ease;
			&:last-child {
				border-bottom: none;
			}
			&:active {
				background-color: #f9f9f9;
			}
		}
		.tit{
			width: 140upx;
			font-weight: 600;
			color: $font-color-dark;
		}
		.con{
			flex: 1;
			color: $font-color-dark;
			.selected-text{
				margin-right: 10upx;
				padding: 6upx 12upx;
				background-color: #f5f5f5;
				border-radius: 15upx;
				font-size: $font-sm;
			}
		}
		.bz-list{
			height: 40upx;
			font-size: $font-sm+2upx;
			color: $font-color-dark;
			text{
				display: inline-block;
				margin-right: 30upx;
				position: relative;
				padding-left: 24upx;
			}
			text:before {
				content: '✓';
				position: absolute;
				left: 0;
				color: #4cd964;
				font-weight: bold;
			}
		}
		.con-list{
			flex: 1;
			display:flex;
			flex-direction: column;
			color: $font-color-dark;
			line-height: 40upx;
		}
		.red{
			color: $uni-color-primary;
			font-weight: 500;
		}
	}
	
	/* 评价 */
	.eva-section{
		display: flex;
		flex-direction: column;
		padding: 30upx;
		background: #fff;
		border-radius: 20upx;

		.e-header{
			display: flex;
			align-items: center;
			height: 70upx;
			font-size: $font-sm + 2upx;
			color: $font-color-light;
			border-bottom: 1px solid #f5f5f5;
			padding-bottom: 20upx;
			margin-bottom: 10upx;
			.tit{
				font-size: $font-base + 4upx;
				font-weight: 600;
				color: $font-color-dark;
				margin-right: 10upx;
			}
			.tip{
				flex: 1;
				text-align: right;
				color: $base-color;
				font-weight: 500;
			}
			.icon-you{
				margin-left: 10upx;
				color: $base-color;
			}
		}
	}
	.eva-box{
		display: flex;
		padding: 20upx 0;
		.portrait{
			flex-shrink: 0;
			width: 80upx;
			height: 80upx;
			border-radius: 50%;
			border: 2px solid #f0f0f0;
		}
		.right{
			flex: 1;
			display: flex;
			flex-direction: column;
			font-size: $font-base;
			color: $font-color-base;
			padding-left: 26upx;
			.name {
				font-weight: 600;
				margin-bottom: 10upx;
			}
			.con{
				font-size: $font-base;
				color: $font-color-dark;
				padding: 15upx 0;
				line-height: 1.5;
			}
			.bot{
				display: flex;
				justify-content: space-between;
				font-size: $font-sm;
				color:$font-color-light;
				.attr {
					color: $font-color-base;
				}
			}
		}
	}
	/*  详情 */
	.detail-desc{
		background: #fff;
		border-radius: 20upx;
		overflow: hidden;
		.d-header{
			display: flex;
			justify-content: center;
			align-items: center;
			height: 100upx;
			font-size: $font-base + 4upx;
			font-weight: 600;
			color: $font-color-dark;
			position: relative;
			background: linear-gradient(to right, #f8f9fa, #fff, #f8f9fa);
				
			text{
				padding: 0 30upx;
				background: #fff;
				position: relative;
				z-index: 1;
				border-radius: 20upx;
				box-shadow: 0 4upx 15upx rgba(0, 0, 0, 0.05);
			}
			&:after{
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translateX(-50%);
				width: 60%;
				height: 0;
				content: '';
				border-bottom: 1px solid #eee;
			}
		}
	}
	
	/* 规格选择弹窗 */
	.attr-content{
		padding: 30upx;
		.a-t{
			display: flex;
			align-items: center;
			padding-bottom: 30upx;
			border-bottom: 1px solid #f5f5f5;
			image{
				width: 180upx;
				height: 180upx;
				flex-shrink: 0;
				border-radius: 16upx;
				box-shadow: 0 8upx 20upx rgba(0, 0, 0, 0.1);
				cursor: pointer;
				transition: all 0.3s ease;
			}
			image:hover {
				transform: scale(1.05);
				box-shadow: 0 12upx 24upx rgba(0, 0, 0, 0.15);
			}
			image:active {
				transform: scale(0.98);
			}
			.right{
				display: flex;
				flex-direction: column;
				padding-left: 30upx;
				font-size: $font-sm + 2upx;
				color: $font-color-base;
				line-height: 1.5;
				.price{
					font-size: 40upx;
					font-weight: 700;
					color: $base-color;
					margin-bottom: 15upx;
				}
				.stock {
					color: $font-color-light;
					margin-bottom: 10upx;
				}
				.selected {
					font-size: $font-sm;
					color: $font-color-base;
				}
				.selected-text{
					margin-right: 10upx;
					color: $font-color-dark;
					font-weight: 500;
				}
			}
		}
		.attr-list{
			display: flex;
			flex-direction: column;
			font-size: $font-base + 2upx;
			color: $font-color-base;
			padding-top: 30upx;
			padding-left: 10upx;
			> text:first-child {
				font-weight: 600;
				color: $font-color-dark;
				margin-bottom: 20upx;
			}
		}
		.item-list{
			padding: 20upx 0 0;
			display: flex;
			flex-wrap: wrap;
			text{
				display: flex;
				align-items: center;
				justify-content: center;
				background: #f5f5f5;
				margin-right: 20upx;
				margin-bottom: 20upx;
				border-radius: 30upx;
				min-width: 120upx;
				height: 70upx;
				padding: 0 25upx;
				font-size: $font-base;
				color: $font-color-dark;
				transition: all 0.3s ease;
				border: 2px solid transparent;
			}
			text:hover {
				background: #ebebeb;
			}
			.selected{
				background: linear-gradient(135deg, #ffebeb, #ffdede);
				color: $base-color;
				font-weight: 500;
				border-color: $base-color;
				transform: scale(1.05);
			}
		}
	}
	
	/*  弹出层 */
	.popup {
		position: fixed;
		left: 0;
		top: 0;
		right: 0;
		bottom: 0;
		z-index: 99;
		
		&.show {
			display: block;
			.mask{
				animation: showPopup 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
			}
			.layer {
				animation: showLayer 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
			}
		}
		&.hide {
			.mask{
				animation: hidePopup 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
			}
			.layer {
				animation: hideLayer 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
			}
		}
		&.none {
			display: none;
		}
		.mask{
			position: fixed;
			top: 0;
			width: 100%;
			height: 100%;
			z-index: 1;
			background-color: rgba(0, 0, 0, 0.5);
			backdrop-filter: blur(5px);
		}
		.layer {
			position: fixed;
			z-index: 101;
			bottom: 0;
			width: 100%;
			min-height: 40vh;
			border-radius: 30upx 30upx 0 0;
			background-color: #fff;
			box-shadow: 0 -10upx 30upx rgba(0, 0, 0, 0.1);
			.buy-btn{
				height: 80upx;
				line-height: 80upx;
				border-radius: 40upx;
				background: linear-gradient(135deg, #ff6b6b, #ee5a24);
				font-size: $font-base + 4upx;
				font-weight: 600;
				color: #fff;
				margin: 30upx auto;
				width: 90%;
				box-shadow: 0 8upx 20upx rgba(238, 90, 36, 0.3);
				transition: all 0.3s ease;
			}
			.buy-btn:active {
				transform: scale(0.98);
			}
		}
		@keyframes showPopup {
			0% {
				opacity: 0;
			}
			100% {
				opacity: 1;
			}
		}
		@keyframes hidePopup {
			0% {
				opacity: 1;
			}
			100% {
				opacity: 0;
			}
		}
		@keyframes showLayer {
			0% {
				transform: translateY(100%);
			}
			100% {
				transform: translateY(0%);
			}
		}
		@keyframes hideLayer {
			0% {
				transform: translateY(0%);
			}
			100% {
				transform: translateY(100%);
			}
		}
	}
	
	/* 底部操作菜单 */
	.page-bottom{
		position:fixed;
		left: 30upx;
		bottom:30upx;
		z-index: 95;
		display: flex;
		justify-content: space-between;
		align-items: center;
		width: 94%;
		height: 110upx;
		background: rgba(255,255,255,.95);
		backdrop-filter: blur(10px);
		box-shadow: 0 10upx 40upx rgba(0,0,0,0.15);
		border-radius: 25upx;
		padding: 0 20upx;
		
		.p-b-btn{
			display:flex;
			flex-direction: column;
			align-items: center;
			justify-content: center;
			font-size: $font-sm;
			color: $font-color-base;
			width: 90upx;
			height: 100%;
			transition: all 0.3s ease;
			position: relative;
			
			&:active {
				transform: scale(0.95);
			}
			
			.yticon{
				font-size: 40upx;
				line-height: 48upx;
				color: $font-color-light;
				transition: all 0.3s ease;
			}
			&.active, &.active .yticon{
				color: $base-color;
			}
			.icon-fenxiang2{
				font-size: 42upx;
				transform: translateY(-2upx);
			}
			.icon-shoucang{
				font-size: 46upx;
			}
			
			&:hover .yticon {
				color: $base-color;
			}
		}
		.action-btn-group{
			display: flex;
			height: 80upx;
			border-radius: 40upx;
			overflow: hidden;
			margin-left: 20upx;
			box-shadow: 0 6upx 20upx rgba(233, 51, 35, 0.3);
			position:relative;
			
			&:after{
				content: '';
				position:absolute;
				top: 50%;
				right: 50%;
				transform: translateY(-50%);
				height: 40upx;
				width: 1px;
				background: rgba(255,255,255,.5);
			}
			
			.action-btn{
				display:flex;
				align-items: center;
				justify-content: center;
				width: 180upx;
				height: 100%;
				font-size: $font-base;
				font-weight: 600;
				padding: 0;
				border-radius: 0;
				background: transparent;
				color: #fff;
				transition: all 0.3s ease;
				
				&:first-child {
					background: linear-gradient(135deg, #ffa502, #ff6348);
				}
				
				&:last-child {
					background: linear-gradient(135deg, #ff6348, #e93323);
				}
				
				&:active {
					opacity: 0.8;
				}
			}
		}
	}
	.icon-class {color: $icon-color}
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
		z-index: 100 !important;
		transition: .3s;
		
		.mask-content{
			width: 100%;
			min-height: 50vh;
			max-height: 80vh;
			background: linear-gradient(to bottom, #f8f9fa, #f1f3f4);
			transform: translateY(100%);
			transition: .3s cubic-bezier(0.4, 0, 0.2, 1);
			overflow-y:scroll;
			border-radius: 30upx 30upx 0 0;
			padding-top: 20upx;
		}
		&.none{
			display: none;
		}
		&.show{
			background: rgba(0,0,0,.5);
			backdrop-filter: blur(5px);
			
			.mask-content{
				transform: translateY(0);
			}
		}
	}
	
	/* 优惠券列表 */
	.coupon-item{
		display: flex;
		flex-direction: column;
		margin: 20upx 30upx;
		background: #fff;
		border-radius: 20upx;
		box-shadow: 0 8upx 25upx rgba(0, 0, 0, 0.08);
		overflow: hidden;
		transition: all 0.3s ease;
		
		&:active {
			transform: scale(0.98);
		}
		
		.con{
			display: flex;
			align-items: center;
			position: relative;
			height: 140upx;
			padding: 0 30upx;
			background: linear-gradient(135deg, #fff, #f9f9f9);
			
			&:after{
				position: absolute;
				left: 0;
				bottom: 0;
				content: '';
				width: 100%;
				height: 0;
				border-bottom: 1px dashed #eee;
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
			font-weight: 600;
			color: $font-color-dark;
			margin-bottom: 10upx;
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
			font-size: 44upx;
			font-weight: 700;
			color: $base-color;
			&:before{
				content: '￥';
				font-size: 34upx;
				font-weight: normal;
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
			left: -6upx;
			bottom: 22upx;
			z-index: 10;
			width: 20upx;
			height: 20upx;
			background: linear-gradient(to bottom, #f8f9fa, #f1f3f4);
			border-radius: 100px;
			&.r{
				left: auto;
				right: -6upx;
			}
		}
	}
	.btn {
	    width: 120upx;
	    height: 50upx;
	    border-radius: 25upx;
	    font-size: 24upx;
	    font-weight: 500;
	    text-align: center;
	    line-height: 50upx;
	    color: #fff;
		background: linear-gradient(135deg, #ff6b6b, #ee5a24);
		float: right;
		margin-right: 30upx;
		margin-bottom: 10upx;
		box-shadow: 0 4upx 15upx rgba(238, 90, 36, 0.3);
		transition: all 0.3s ease;
		
		&:active {
			transform: scale(0.95);
		}
	}
	.gray {
		background: linear-gradient(135deg, #b2bec3, #95a5a6) !important;
		box-shadow: none !important;
	}
	.coupon-item .discount{
	    font-size: 44upx;
		font-weight: 700;
	    color: $base-color;
	}
	.poster-box {
		width: 100%;
		height: 120px;
		background: #fff;
		position: relative;
		z-index:100;
		display: flex;
		border-radius: 30upx 30upx 0 0;
		box-shadow: 0 -10upx 30upx rgba(0, 0, 0, 0.1);
		.poster-menu-item {
			height: 100%;
			flex: 1;
			text-align: center;
			margin-top: 20px;
			padding: 15upx;
			transition: all 0.3s ease;
			
			&:active {
				background-color: #f5f5f5;
			}
			
			#shareBtn {
				width: 100%;
				height: 100%;
				position: absolute;
				top: 0;
				left: 0;
				opacity: 0;
			}
		}
	}
	.vue-ref {
		padding-bottom: 0 !important;
	}
	.canvas {
		width: 750px;
		height: 1190px;
		top: -9999999999999rpx;
	}
	.poster-pop {
		width: 500rpx;
		height: 800rpx;
		position: fixed;
		left: 50%;
		transform: translateX(-50%);
		z-index: 399;
		top: 50%;
		margin-top: -400rpx;
		border-radius: 20upx;
		overflow: hidden;
		box-shadow: 0 20upx 60upx rgba(0, 0, 0, 0.3);
	}
	.poster-pop image {
		width: 100%;
		height: 100%;
		display: block;
	}
	.poster-pop .close {
		width: 60rpx;
		height: 60rpx;
		position: fixed;
		right: -20rpx;
		top: -20rpx;
		display: block;
		background: rgba(0, 0, 0, 0.6);
		border-radius: 50%;
		z-index: 400;
		padding: 10upx;
		box-sizing: border-box;
	}
	.poster-pop .save-poster {
		background: linear-gradient(135deg, #ff6b6b, #ee5a24);
		font-size: 26rpx;
		font-weight: 600;
		color: #fff;
		text-align: center;
		height: 90rpx;
		line-height: 90rpx;
		width: 100%;
		box-shadow: 0 8upx 20upx rgba(238, 90, 36, 0.3);
	}
	.poster-pop .keep {
		color: #fff;
		text-align: center;
		font-size: 26rpx;
		margin-top: 15rpx;
		background: rgba(0, 0, 0, 0.6);
		padding: 10upx 0;
		border-radius: 0 0 20upx 20upx;
	}
	.mask {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.7);
		z-index: 9;
		backdrop-filter: blur(5px);
	}
</style>
