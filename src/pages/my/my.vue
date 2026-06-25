<template>
  <view class="container">
    <!-- 用户信息卡片 - 未登录 -->
    <view
      v-if="!isLoggedIn"
      class="user-card user-card--login"
      @click="goToLogin"
    >
      <image class="avatar avatar--placeholder" src="/static/logo.png" mode="aspectFill"></image>
      <view class="user-info">
        <text class="nickname">请登录</text>
      </view>
      <uni-icons type="right" size="16" color="#ccc"></uni-icons>
    </view>

    <!-- 用户信息卡片 - 已登录 -->
    <view v-else class="user-card">
      <image class="avatar" :src="userInfo.avatarUrl" mode="aspectFill"></image>
      <view class="user-info">
        <text class="nickname">{{ userInfo.nickName || userInfo.nickname }}</text>
        <text class="phone">{{ userInfo.phone }}</text>
      </view>
    </view>

    <!-- 菜单列表 -->
    <view class="menu-list">
      <!-- 商品管理 - 仅管理员可见 -->
      <view
        v-if="isAdmin"
        class="menu-item"
        @click="goToProductManage"
      >
        <uni-icons type="shop" size="20" color="#1296db"></uni-icons>
        <text class="menu-text">商品管理</text>
        <uni-icons type="right" size="16" color="#ccc"></uni-icons>
      </view>
      <!-- 审核管理 - 仅管理员可见 -->
      <view
        v-if="isAdmin"
        class="menu-item"
        @click="goToAuditManage"
      >
        <uni-icons type="checkbox" size="20" color="#1296db"></uni-icons>
        <text class="menu-text">审核管理</text>
        <uni-icons type="right" size="16" color="#ccc"></uni-icons>
      </view>
      <!-- 身份认证 - 非管理员可见 -->
      <view
        v-if="!isAdmin && isLoggedIn"
        class="menu-item"
        :class="{ 'menu-item--disabled': authStatus === 'PENDING' }"
        @click="goToAuth"
      >
        <uni-icons type="auth" size="20" color="#1296db"></uni-icons>
        <text class="menu-text">身份认证</text>
        <view :class="['auth-status', getStatusClass(authStatus)]">
          {{ getStatusText(authStatus) }}
        </view>
        <uni-icons type="right" size="16" color="#ccc"></uni-icons>
      </view>
      <button class="menu-item contact-btn" open-type="contact">
        <uni-icons type="chat" size="20" color="#1296db"></uni-icons>
        <text class="menu-text">联系商家</text>
        <uni-icons type="right" size="16" color="#ccc"></uni-icons>
      </button>
    </view>

    <!-- 商家信息卡片 -->
    <view class="merchant-card">
      <image class="merchant-logo" src="/static/img/basicprofile.jpeg" mode="aspectFill"></image>
      <view class="merchant-info">
        <text class="merchant-name">建三江三角轮胎批发</text>
        <text class="merchant-phone">13763631463</text>
      </view>
      <view class="merchant-decoration">
        <view class="deco-circle deco-circle--1"></view>
        <view class="deco-circle deco-circle--2"></view>
      </view>
    </view>
  </view>
</template>

<script>
import { getUserInfo, fetchUserInfo } from '@/utils/request.js'

export default {
  data() {
    return {
      isLoggedIn: false,
      userInfo: {
        nickName: '',
        avatarUrl: '/static/logo.png',
        phone: '',
        isAdmin: false,
      },
      authStatus: 'PENDING',
    }
  },
  computed: {
    isAdmin() {
      return !!this.userInfo.isAdmin
    },
  },
  async onShow() {
    const user = getUserInfo()
    if (user) {
      this.isLoggedIn = true
      // 每次进入页面重新获取最新用户信息
      const latestUser = await fetchUserInfo()
      if (latestUser) {
        this.userInfo = latestUser
        this.authStatus = latestUser.auditStatus || 'NONE'
      } else {
        this.userInfo = user
        this.authStatus = user.auditStatus || 'NONE'
      }
    } else {
      this.isLoggedIn = false
      this.authStatus = 'NONE'
    }
  },
  methods: {
    goToLogin() {
      uni.navigateTo({ url: '/pages/login/login' })
    },
  
    goToAuth() {
      if (this.authStatus === 'PENDING' || this.authStatus === 'APPROVED') return
      uni.navigateTo({ url: '/pages/auth/auth' })
    },
    goToProductManage() {
      uni.navigateTo({ url: '/pages/product/list' })
    },
    goToAuditManage() {
      uni.navigateTo({ url: '/pages/audit/list' })
    },
    getStatusText(status) {
      const map = {
        NONE: '未提交',
        PENDING: '待审核',
        APPROVED: '已认证',
        REJECTED: '审核拒绝',
      }
      return map[status] || '未提交'
    },
    getStatusClass(status) {
      const map = {
        NONE: 'status-default',
        PENDING: 'status-reviewing',
        APPROVED: 'status-approved',
        REJECTED: 'status-rejected',
      }
      return map[status] || 'status-default'
    },
  },
}
</script>

<style>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 220rpx;
  box-sizing: border-box;
}

.user-card {
  display: flex;
  align-items: center;
  background: #fff;
  margin: 24rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 60rpx;
  background: #eee;
}

.user-info {
  display: flex;
  flex-direction: column;
  margin-left: 24rpx;
  gap: 12rpx;
}

.nickname {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
}

.phone {
  font-size: 26rpx;
  color: #999;
}

.menu-list {
  background: #fff;
  margin: 0 24rpx;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 32rpx;
  border-bottom: 1rpx solid #f5f5f5;
}

.user-card--login {
  /* 重置 button 默认样式 */
  border: none;
  border-radius: 16rpx;
  padding: 32rpx;
  margin: 24rpx;
  line-height: normal;
  font-size: inherit;
  text-align: left;
  background: #fff;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
  width: calc(100% - 48rpx);
  box-sizing: border-box;
}

.user-card--login::after {
  border: none;
}

.avatar--placeholder {
  opacity: 0.4;
}

.menu-text {
  flex: 1;
  margin-left: 20rpx;
  font-size: 28rpx;
  color: #333;
}

.auth-status {
  font-size: 24rpx;
  padding: 4rpx 16rpx;
  border-radius: 20rpx;
  margin-right: 12rpx;
}

.status-default {
  background: #f0f0f0;
  color: #999;
}

.status-reviewing {
  background: #fff7e6;
  color: #fa8c16;
}

.status-approved {
  background: #f6ffed;
  color: #52c41a;
}

.status-rejected {
  background: #fff2f0;
  color: #ff4d4f;
}

.menu-item--disabled {
  opacity: 0.6;
}

.merchant-card {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #1296db 0%, #0979bc 50%, #065c8f 100%);
  padding: 40rpx 32rpx;
  padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
  box-shadow: 0 -4rpx 30rpx rgba(18, 150, 219, 0.3);
  z-index: 10;
}

.merchant-logo {
  width: 120rpx;
  height: 120rpx;
  border-radius: 16rpx;
  flex-shrink: 0;
  border: 4rpx solid rgba(255, 255, 255, 0.3);
}

.merchant-info {
  display: flex;
  flex-direction: column;
  margin-left: 28rpx;
  gap: 10rpx;
  z-index: 1;
}

.merchant-name {
  font-size: 30rpx;
  font-weight: bold;
  color: #fff;
}

.merchant-phone {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
}

.merchant-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  overflow: hidden;
  pointer-events: none;
}

.deco-circle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.08);
}

.deco-circle--1 {
  width: 200rpx;
  height: 200rpx;
  right: -40rpx;
  top: -60rpx;
}

.deco-circle--2 {
  width: 140rpx;
  height: 140rpx;
  right: 80rpx;
  bottom: -40rpx;
}

.contact-btn {
  border: none;
  border-radius: 0;
  padding: 32rpx;
  margin: 0;
  line-height: normal;
  font-size: inherit;
  text-align: left;
  background: transparent;
  width: 100%;
  box-sizing: border-box;
}

.contact-btn::after {
  border: none;
}
</style>
