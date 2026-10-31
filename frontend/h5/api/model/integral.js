// +----------------------------------------------------------------------
// | 积分商城相关接口（与 PC 前台共用同一套 webIntegral 简化链路）
// +----------------------------------------------------------------------

import request from "@/utils/request.js";

export default {
	// 积分商城首页（商品列表 + 签到状态 isq）
	index: {
		get: async function(data = {}) {
			return await request.get('webIntegral/index', data);
		}
	},
	// 积分商品详情（兑换页读取介绍/限购/库存）
	goods: {
		get: async function(data = {}) {
			return await request.get('webIntegral/goods', data);
		}
	},
	// 每日签到
	sign: {
		post: async function(data = {}) {
			return await request.post('webIntegral/sign', data);
		}
	},
	// 积分兑换（id 商品id，aid 收货地址id）
	exchange: {
		post: async function(data = {}) {
			return await request.post('webIntegral/exchange', data);
		}
	},
	// 积分明细（正负流水）
	myList: {
		get: async function(data = {}) {
			return await request.get('webIntegral/myList', data);
		}
	},
	// 我的积分订单列表（status 3待发货 4待收货 6已完成，不传=全部）
	myOrders: {
		get: async function(data = {}) {
			return await request.get('webIntegral/myOrders', data);
		}
	},
	// 积分订单详情（含下单地址快照与快递单号）
	orderDetail: {
		get: async function(data = {}) {
			return await request.get('webIntegral/orderDetail', data);
		}
	},
	// 确认收货（仅待收货可操作）
	doReceived: {
		post: async function(data = {}) {
			return await request.post('webIntegral/doReceived', data);
		}
	}
}
