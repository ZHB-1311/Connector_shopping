<template name="skeleton">
  <view class="sk-container">
	<view class="base-box" style="height: 110px;"></view>
	<view class="base-box" style="height: 250px;"></view>
	<view class="base-box" style="height: 260px;"></view>
	<view class="base-box" style="height: 100px;"></view>
  </view>
</template>

<script>
</script>

<style scoped>
.sk-container {
	width: 100%;
	height: 100%;
}
.base-box {
	width: calc(100% - 40rpx);
	background: #EEEEEE;
	margin: 0 auto;
	margin-top: 20rpx;
	border-radius: 20rpx;
}
</style>