<template>
	<!-- 导航组 -->
	<view class="component-item">
		<view class="diy-menu-box"
			 :style="{'padding-left': item.borderMargin + 'px', 'padding-right': item.borderMargin + 'px', 'margin-top': item.pageMargin + 'px'}">
			<view class="menu-list" :style="{'background': item.bgColor}">
				<view class="menu-item"
					 :class="{'four' : item.num == 4, 'five': item.num == 5}"
					 v-for="(item2, index2) in item.content" :key="index2" @click="navTo(item2.link)">
					<view class="img-box">
						<!-- icon 以 / 开头视为图片，否则为 iconfont 类名 -->
						<image v-if="item2.icon && item2.icon.indexOf('/') === 0"
							   :src="item2.icon"
							   :style="{'width': item.iconSize + 'px', 'height': item.iconSize + 'px'}"
							   mode="aspectFit"></image>
						<text v-else
							  :class="item2.icon"
							  :style="{'font-size': item.iconSize + 'px', 'color': item.iconColor}"></text>
					</view>
					<text style="color: rgb(51, 51, 51);"
						  :style="{'font-size': item.fontSize + 'px'}">{{ item2.title }}</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: "sliderGroup",
		props: {
			item: {
				type: Object,
				default() {
					return {}
				}
			},
			menuMap: {
				type: Array,
				default() {
					return []
				}
			},
		},
		data() {
			return {

			}
		},
		mounted() {

		},
		methods: {
			// 页面跳转
			navTo(url) {
				if (this.menuMap.indexOf(url) != -1) {
					uni.switchTab({
						url
					})
				} else {
					uni.navigateTo({
						url
					})
				}
			},
		}
	}
</script>

<style scoped>
.diy-menu-box {
    width: 100%;
}
.menu-list {
    display: flex;
    flex-wrap: wrap;
	border-radius: 20rpx;
}
.menu-list .menu-item {
    margin-top: 12px;
    font-size: 11px;
    color: #282828;
    text-align: center;
    width: 33.3333%;
	margin-bottom: 12px;
}
.menu-item .img-box {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 40px;
}
.menu-item .img-box image {
    width: 35px;
    height: 35px;
}
.menu-item.four {
    width: 25%;
}
.menu-item.five {
    width: 20%;
}
</style>
