<template>
	<view class="modern-container">
		<!-- 背景装饰 -->
		<view class="bg-decoration">
			<view class="bg-circle bg-circle-1"></view>
			<view class="bg-circle bg-circle-2"></view>
			<view class="bg-circle bg-circle-3"></view>
		</view>
		
		<!-- 主内容区域 -->
		<view class="main-content">
			<!-- Logo和标题 -->
			<view class="header-section">
				
				<view class="welcome-text">欢迎回来</view>
				<view class="subtitle">登录您的账户继续购物</view>
			</view>
			
			<!-- 登录表单卡片 -->
			<view class="login-card">
				<!-- 登录方式切换标签 -->
				<view class="tab-container">
					<view
						class="tab-item"
						:class="{ 'active': login_type === 1 }"
						@click="accountLogin"
						v-show="login_type === 1 || login_type === 2 || login_type === 3"
					>
						密码登录
					</view>
					<view
						class="tab-item"
						:class="{ 'active': login_type === 2 }"
						@click="smsLogin"
						v-show="login_type === 1 || login_type === 2 || login_type === 3"
					>
						短信登录
					</view>
					<view
						class="tab-item"
						:class="{ 'active': login_type === 3 }"
						@click="goRegist"
						v-show="login_type === 3"
					>
						注册账号
					</view>
				</view>
				
				<!-- 表单内容 -->
				<view class="form-container">
					<!-- 账号密码登录 -->
					<view class="form-content" v-if="login_type == 1">
						<view class="input-group" :class="{ 'error-group': errors.phone }">
							<view class="input-wrapper">
								<input
									type="number"
									maxlength="11"
									v-model="phone"
									@input="inputChange"
									data-key="phone"
									class="modern-input"
									placeholder="请输入手机号码"
								/>
							</view>
							<text class="error-message" v-if="errors.phone">{{ errors.phone }}</text>
						</view>
						
						<view class="input-group" :class="{ 'error-group': errors.password }">
							<view class="input-wrapper">
								<input
									type="password"
									maxlength="20"
									v-model="password"
									@input="inputChange"
									data-key="password"
									class="modern-input"
									placeholder="请输入密码"
								/>
							</view>
							<text class="error-message" v-if="errors.password">{{ errors.password }}</text>
						</view>
					</view>
					
					<!-- 短信登录 -->
					<view class="form-content" v-if="login_type == 2">
						<view class="input-group" :class="{ 'error-group': errors.phone }">
							<view class="input-wrapper">
								<input
									type="number"
									maxlength="11"
									v-model="phone"
									@input="inputChange"
									data-key="phone"
									class="modern-input"
									placeholder="请输入手机号码"
								/>
							</view>
							<text class="error-message" v-if="errors.phone">{{ errors.phone }}</text>
						</view>
						
						<view class="input-group" :class="{ 'error-group': errors.code }">
							<view class="input-wrapper with-button">
								<input
									type="number"
									maxlength="6"
									v-model="code"
									@input="inputChange"
									data-key="code"
									class="modern-input"
									placeholder="请输入验证码"
								/>
								<view class="code-button" @click="sendMsg" :class="{ 'disabled': timeInterval }">
									<text>{{ text }}</text>
								</view>
							</view>
							<text class="error-message" v-if="errors.code">{{ errors.code }}</text>
						</view>
					</view>
					
					<!-- 注册 -->
					<view class="form-content" v-if="login_type == 3">
						<view class="input-group" :class="{ 'error-group': errors.phone }">
							<view class="input-wrapper">
								<input
									type="number"
									maxlength="11"
									v-model="phone"
									@input="inputChange"
									data-key="phone"
									class="modern-input"
									placeholder="请输入手机号码"
								/>
							</view>
							<text class="error-message" v-if="errors.phone">{{ errors.phone }}</text>
						</view>
						
						<view class="input-group" :class="{ 'error-group': errors.password }">
							<view class="input-wrapper">
								<input
									type="password"
									maxlength="20"
									v-model="password"
									@input="inputChange"
									data-key="password"
									class="modern-input"
									placeholder="请设置密码（至少6位）"
								/>
							</view>
							<text class="error-message" v-if="errors.password">{{ errors.password }}</text>
						</view>
						
						<view class="input-group" :class="{ 'error-group': errors.code }">
							<view class="input-wrapper with-button">
								<input
									type="number"
									maxlength="6"
									v-model="code"
									@input="inputChange"
									data-key="code"
									class="modern-input"
									placeholder="请输入验证码"
								/>
								<view class="code-button" @click="sendMsg" :class="{ 'disabled': timeInterval }">
									<text>{{ text }}</text>
								</view>
							</view>
							<text class="error-message" v-if="errors.code">{{ errors.code }}</text>
						</view>
					</view>
					
					<!-- 登录按钮 -->
					<button class="modern-button" @click="goLogin" :loading="logining">
						<text class="button-text">{{ btnTxt }}</text>
					</button>

					<!-- 用户协议 -->
					<view class="agreement-section">
						<checkbox-group @change="agreeChange">
							<checkbox :class="agree?'checked':' '" class="round red" :checked="agree" color="#e93939"/>
						</checkbox-group>
						<view class="agreement-text">
							已阅读并同意 <text class="link" @click="toAgreement(1)">《用户协议》</text>和<text class="link" @click="toAgreement(2)">《隐私协议》</text>
						</view>
					</view>

					<!-- 切换登录方式 -->
					<view class="switch-section" v-if="login_type !== 3">
						<text class="switch-text" @click="smsLogin" v-show="login_type === 1">使用短信登录</text>
						<text class="switch-text" @click="accountLogin" v-show="login_type === 2">使用密码登录</text>
					</view>
				</view>
			</view>
			
			<!-- 注册提示 -->
			<view class="register-prompt" v-if="login_type !== 3">
				<text class="prompt-text">还没有账号？</text>
				<text class="prompt-link" @click="goRegist">立即注册</text>
			</view>
			
			<!-- 返回登录提示 -->
			<view class="register-prompt" v-if="login_type === 3">
				<text class="prompt-text">已有账号？</text>
				<text class="prompt-link" @click="accountLogin">返回登录</text>
			</view>
			
			<!-- 商城信息 -->
			<view class="powered-by">
				<text class="powered-text">本商城由 SparkShop 强力驱动</text>
			</view>
		</view>
	</view>
</template>

<script>

	export default{
		data() {
			return {
				phone: '',
				password: '',
				code: '',
				btnTxt: '登录',
				login_type_text: '短信登录',
				reg_text: '马上注册',
				logining: false,
				login_type: 1,
				agree: false,
				text: '获取验证码',
				timeInterval: null,
				msg_type: "login_sms_code",
				// 表单验证错误信息
				errors: {
					phone: '',
					password: '',
					code: ''
				}
			}
		},
		onLoad(){
			
		},
		mounted() {
			if (this.login_type == 2) {
				this.countdown()
			}
			// 添加页面离开时的清理
			uni.$on('beforeUnload', this.cleanup);
		},
		beforeDestroy() {
			this.cleanup();
			uni.$off('beforeUnload', this.cleanup);
		},
		methods: {
			// 清理定时器等资源
			cleanup() {
				if (this.timeInterval) {
					clearInterval(this.timeInterval);
					this.timeInterval = null;
				}
			},
			inputChange(e){
				const key = e.currentTarget.dataset.key;
				this[key] = e.detail.value;
				// 实时清除对应字段的错误信息
				if (this.errors[key]) {
					this.errors[key] = '';
				}
			},
			// 验证手机号格式
			validatePhone(phone) {
				const phoneRegex = /^1[3-9]\d{9}$/;
				return phoneRegex.test(phone);
			},
			// 验证密码强度
			validatePassword(password) {
				return password.length >= 6;
			},
			// 验证验证码格式
			validateCode(code) {
				return code.length === 6 && /^\d{6}$/.test(code);
			},
			// 清空错误信息
			clearErrors() {
				this.errors = {
					phone: '',
					password: '',
					code: ''
				};
			},
			// 验证表单
			validateForm() {
				this.clearErrors();
				let isValid = true;
				
				// 验证手机号
				if (!this.phone) {
					this.errors.phone = '请输入手机号';
					isValid = false;
				} else if (!this.validatePhone(this.phone)) {
					this.errors.phone = '请输入正确的手机号格式';
					isValid = false;
				}
				
				// 根据登录类型验证其他字段
				if (this.login_type === 1 || this.login_type === 3) {
					// 账号密码登录或注册需要验证密码
					if (!this.password) {
						this.errors.password = '请输入密码';
						isValid = false;
					} else if (!this.validatePassword(this.password)) {
						this.errors.password = '密码长度不能少于6位';
						isValid = false;
					}
				}
				
				if (this.login_type === 2 || this.login_type === 3) {
					// 短信登录或注册需要验证验证码
					if (!this.code) {
						this.errors.code = '请输入验证码';
						isValid = false;
					} else if (!this.validateCode(this.code)) {
						this.errors.code = '验证码应为6位数字';
						isValid = false;
					}
				}
				
				return isValid;
			},
			// 切换登录类型的通用方法
			switchLoginType(type, btnText, msgType = 'login_sms_code') {
				this.login_type = type;
				this.btnTxt = btnText;
				this.msg_type = msgType;
				this.clearErrors();
				// 重置验证码相关状态
				if (type !== 3) {
					uni.removeStorageSync('send-msg-time');
					this.text = '获取验证码';
					clearInterval(this.timeInterval);
				}
			},
			navBack(){
				uni.navigateBack();
			},
			// 同意协议
			agreeChange(val) {
				this.agree = (val.detail.value.length == 1) ? true : false
			},
			// 协议前往
			toAgreement(type) {
				uni.navigateTo({
					url: `/pages/public/agreement?type=${type}`
				})
			},
			goRegist(){
				this.switchLoginType(3, '注册', 'reg_sms_code');
			},
			accountLogin() {
				this.switchLoginType(1, '登录');
			},
			smsLogin() {
				this.switchLoginType(2, '登录');
			},
			// 发送短信验证码
			async sendMsg() {
				// 防止重复点击
				if (this.timeInterval) {
					return;
				}
				
				// 验证手机号
				if (!this.phone) {
					this.errors.phone = '请输入手机号';
					return;
				}
				
				if (!this.validatePhone(this.phone)) {
					this.errors.phone = '请输入正确的手机号格式';
					return;
				}
				
				try {
					const res = await this.$api.common.sendSms.post({
						phone: this.phone,
						type: this.msg_type
					});
					
					if (res.code === 0) {
						uni.setStorageSync('send-msg-time', 60);
						this.countdown();
						this.$tool.msg(res.msg || '验证码已发送');
					} else {
						this.$tool.msg(res.msg || '发送失败，请重试');
					}
				} catch (error) {
					console.error('发送短信验证码失败:', error);
					this.$tool.msg('网络错误，请稍后重试');
				}
			},
			// 倒计时
			countdown() {
				let localTime = uni.getStorageSync('send-msg-time');
				if (parseInt(localTime) === 0) {
					localTime = null;
					return;
				}
				
				let time = (localTime == null) ? 60 : parseInt(localTime);
				this.timeInterval = setInterval(() => {
					time -= 1;
					uni.setStorageSync('send-msg-time', time);
					if (time <= 0) {
						this.text = '获取验证码';
						clearInterval(this.timeInterval);
						this.timeInterval = null;
					} else {
						this.text = `${time} 秒`;
					}
				}, 1000);
			},
			// 执行登录/注册的通用方法
			async performLogin(apiCall, params) {
				this.logining = true;
				try {
					const res = await apiCall(params);
					
					if (res.code === 0) {
						// 清理验证码倒计时
						uni.removeStorageSync('send-msg-time');
						clearInterval(this.timeInterval);
						
						// 处理登录成功
						await this.handleLoginSuccess(res);
						return true;
					} else {
						this.$tool.msg(res.msg || '操作失败，请重试');
						return false;
					}
				} catch (error) {
					console.error('登录/注册请求失败:', error);
					this.$tool.msg('网络错误，请稍后重试');
					return false;
				} finally {
					this.logining = false;
				}
			},
			
			// 处理登录成功
			async handleLoginSuccess(res) {
				// 如果是注册成功，切换到登录模式
				if (this.login_type === 3) {
					this.btnTxt = '登录';
					this.$tool.msg(res.msg || '注册成功', 1500, false, 'success');
					this.login_type = 1;
					return;
				}
				
				// 设置store
				try {
					await this.$store.dispatch('app/login', res);
					
					// 根据平台跳转到首页
					// #ifdef APP-PLUS
					uni.switchTab({
						url: '/pages/index/index'
					});
					// #endif
					// #ifdef H5 || MP-WEIXIN
					this.$router.push({ path: '/' });
					// #endif
				} catch (storeError) {
					console.error('存储登录信息失败:', storeError);
					this.$tool.msg('登录信息保存失败');
				}
			},
			
			async goLogin() {
				// 需先同意协议
				if (!this.agree) {
					this.$tool.msg('请同意用户协议');
					return;
				}

				// 使用统一的表单验证
				if (!this.validateForm()) {
					return;
				}
				
				let success = false;
				
				// 根据登录类型执行不同的API调用
				switch (this.login_type) {
					case 1: // 账号密码登录
						success = await this.performLogin(
							this.$api.login.loginByAccount.post,
							{
								phone: this.phone,
								password: this.password
							}
						);
						break;
						
					case 2: // 短信登录
						success = await this.performLogin(
							this.$api.login.loginBySms.post,
							{
								phone: this.phone,
								code: this.code,
								type: this.msg_type
							}
						);
						break;
						
					case 3: // 注册
						success = await this.performLogin(
							this.$api.login.regAccount.post,
							{
								phone: this.phone,
								code: this.code,
								password: this.password,
								type: this.msg_type,
								spId: uni.getStorageSync('spId')
							}
						);
						break;
				}
				
				return success;
			}
		},

	}
</script>

<style lang='scss' scoped>
	page {
		background-color: #f4f4f4;
		min-height: 100vh;
	}
	
	.modern-container {
		min-height: 100vh;
		display: flex;
		align-items: flex-start;
		justify-content: center;
		padding: 40rpx 20rpx;
		position: relative;
		overflow: hidden;
		padding-top: 100rpx;
	}
	
	/* 添加红色弧度背景 */
	.modern-container::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 55%;
		background-color: #e93939;
		border-radius: 0 0 50% 50% / 0 0 20% 20%;
		z-index: 1;
	}
	
	// 移除背景装饰，保持简洁
	.bg-decoration {
		display: none;
	}
	
	// 主内容区域
	.main-content {
		width: 100%;
		max-width: 700rpx;
		z-index: 10;
		position: relative;
		margin-top: 180rpx;
	}
	
	// 头部区域
	.header-section {
		text-align: center;
		margin-bottom: 40rpx;
		
		.logo-container {
			margin-bottom: 20rpx;
			
			.logo-text {
				font-size: 64rpx;
				font-weight: bold;
				color: #ffffff;
				text-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.2);
				letter-spacing: 2rpx;
			}
		}
		
		.welcome-text {
			font-size: 48rpx;
			font-weight: 600;
			color: #ffffff;
			margin-bottom: 16rpx;
		}
		
		.subtitle {
			font-size: 28rpx;
			color: rgba(255, 255, 255, 0.9);
			line-height: 1.5;
		}
	}
	
	// 登录卡片
	.login-card {
		background: rgba(255, 255, 255, 0.98);
		backdrop-filter: blur(10rpx);
		border-radius: 20rpx;
		padding: 40rpx;
		margin-bottom: 30rpx;
		box-shadow: 0 8rpx 30rpx rgba(0, 0, 0, 0.08);
		
		// 标签切换
		.tab-container {
			display: flex;
			margin-bottom: 40rpx;
			background: rgba(233, 57, 57, 0.08);
			border-radius: 16rpx;
			padding: 8rpx;
			
			.tab-item {
				flex: 1;
				text-align: center;
				padding: 20rpx 16rpx;
				font-size: 28rpx;
				color: #666;
				border-radius: 12rpx;
				transition: all 0.3s ease;
				cursor: pointer;
				position: relative;
				
				&.active {
					background: #e93939;
					color: #ffffff;
					font-weight: 600;
					box-shadow: 0 4rpx 12rpx rgba(233, 57, 57, 0.2);
				}
				
				&:not(.active):active {
					transform: scale(0.98);
				}
			}
		}
		
		// 表单容器
		.form-container {
			.form-content {
				.input-group {
					margin-bottom: 32rpx;
					
					&.error-group {
						.input-wrapper {
							border-color: #ff4757;
							box-shadow: 0 0 0 4rpx rgba(255, 71, 87, 0.1);
						}
					}
					
					.input-wrapper {
						display: flex;
						align-items: center;
						background: #f8f9fa;
						border: 2rpx solid transparent;
						border-radius: 16rpx;
						padding: 0 24rpx;
						transition: all 0.3s ease;
						height: 96rpx;
						
						&.with-button {
							padding-right: 8rpx;
						}
						
						&:focus-within {
							border-color: #e93939;
							background: #ffffff;
							box-shadow: 0 0 0 4rpx rgba(233, 57, 57, 0.1);
						}
						
						.modern-input {
							flex: 1;
							height: 100%;
							font-size: 30rpx;
							color: #333;
							background: transparent;
							border: none;
							outline: none;
							
							&::placeholder {
								color: #999;
							}
						}
						
						.code-button {
							padding: 16rpx 24rpx;
							background: #e93939;
							color: white;
							border-radius: 12rpx;
							font-size: 24rpx;
							white-space: nowrap;
							transition: all 0.3s ease;
							
							&.disabled {
								opacity: 0.6;
								pointer-events: none;
							}
							
							&:not(.disabled):active {
								transform: scale(0.95);
							}
						}
					}
					
					.error-message {
						color: #ff4757;
						font-size: 24rpx;
						margin-top: 12rpx;
						padding-left: 24rpx;
						line-height: 1.4;
					}
				}
			}
			
			// 现代化按钮
			.modern-button {
				width: 100%;
				height: 96rpx;
				background: #e93939;
				border-radius: 16rpx;
				border: none;
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 40rpx;
				box-shadow: 0 8rpx 24rpx rgba(233, 57, 57, 0.3);
				transition: all 0.3s ease;
				position: relative;
				overflow: hidden;
				
				&::before {
					content: '';
					position: absolute;
					top: 0;
					left: -100%;
					width: 100%;
					height: 100%;
					background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent);
					transition: left 0.6s;
				}
				
				&:active::before {
					left: 100%;
				}
				
				&:active {
					transform: translateY(2rpx);
					box-shadow: 0 4rpx 12rpx rgba(233, 57, 57, 0.3);
				}
				
				.button-text {
					color: white;
					font-size: 32rpx;
					font-weight: 600;
					letter-spacing: 1rpx;
				}
			}

			// 用户协议
			.agreement-section {
				display: flex;
				align-items: center;
				justify-content: center;
				margin-top: 30rpx;
				font-size: 24rpx;
				color: #7f8c8d;

				.agreement-text {
					margin-left: 10rpx;
					line-height: 1.6;

					.link {
						color: #e93939;
					}
				}
			}
			
			// 切换登录方式
			.switch-section {
				text-align: center;
				margin-top: 32rpx;
				
				.switch-text {
					color: #e93939;
					font-size: 28rpx;
					text-decoration: underline;
					text-underline-offset: 4rpx;
					transition: opacity 0.3s ease;
					
					&:active {
						opacity: 0.7;
					}
				}
			}
		}
	}
	
	// 注册提示
	.register-prompt {
		text-align: center;
		padding: 24rpx;
		
		.prompt-text {
			color: #7f8c8d;
			font-size: 28rpx;
		}
		
		.prompt-link {
			color: #e93939;
			font-size: 28rpx;
			font-weight: 600;
			margin-left: 8rpx;
			text-decoration: underline;
			text-underline-offset: 4rpx;
			transition: opacity 0.3s ease;
			
			&:active {
				opacity: 0.7;
			}
		}
	}
	
	// 商城信息
	.powered-by {
		text-align: center;
		padding: 30rpx 20rpx 50rpx;

		.powered-text {
			color: #999;
			font-size: 24rpx;
			opacity: 0.8;
		}
	}
</style>

<style lang="scss">
	uni-checkbox .uni-checkbox-input {
		border-radius: 50%;
		width: 19px;
		height: 19px;
	}
</style>
