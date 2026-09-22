<template>
	<!-- 辅助空白 -->
	<div class="component-item">
		<div class="blank-diy"
			 :style="{'background': item.bgColor, 'height': item.height + 'px'}"></div>
	</div>
</template>

<script>
	export default {
		name: "cTitle",
		props: {
			item: {
				type: Object,
				default() {
					return {}
				}
			}
		}
	}
</script>

<style scoped>
.blank-diy {
    width: 100%;
    height: 10px;
}	
</style>