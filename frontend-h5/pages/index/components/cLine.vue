<template>
	<!-- 辅助线 -->
	<div class="component-item">
		<div class="line-box">
			<div class="box" :style="{
	        'border-bottom': item.height + 'px ' + ((item.lineType == 1) ? 'dashed ' : (item.lineType == 2) ? 'solid ' : 'dotted ') + item.lineColor,
	        'margin-left': item.margin + 'px',
	        'margin-right': item.margin + 'px',
	        'margin-top': item.padding + 'px'
	    }"></div>
		</div>
	</div>
</template>

<script>
	export default {
		name: "cLine",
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

<style>
</style>