<template>
  <view class="container">
    <!-- 状态提示 -->
    <view class="status-banner" :class="'banner-' + detailData.status">
      <uni-icons :type="statusIcon[detailData.status]" size="20" color="#fff"></uni-icons>
      <text class="banner-text">{{ statusText[detailData.status] }}</text>
      <text class="banner-time" v-if="detailData.auditTime && (detailData.status === 'APPROVED' || detailData.status === 'REJECTED')">
        {{ formatTime(detailData.auditTime) }}
      </text>
    </view>

    <!-- 驳回原因 -->
    <view class="reject-reason" v-if="detailData.status === 'REJECTED' && detailData.auditRemark">
      <view class="reason-header">
        <uni-icons type="info" size="18" color="#ff4d4f"></uni-icons>
        <text class="reason-title">驳回原因</text>
      </view>
      <text class="reason-content">{{ detailData.auditRemark }}</text>
    </view>

    <!-- 认证信息 -->
    <view class="form-section">
      <view class="section-title">认证信息</view>

      <view class="form-item">
        <text class="form-label">申请人</text>
        <view class="user-info-row">
          <image v-if="detailData.avatarUrl" class="avatar" :src="detailData.avatarUrl" mode="aspectFill"></image>
          <text class="nickname-text">{{ detailData.nickname || '-' }}</text>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">公司名头</text>
        <text class="form-value">{{ detailData.companyName }}</text>
      </view>

      <view class="form-item">
        <text class="form-label">公司地址</text>
        <text class="form-value">{{ detailData.companyAddress }}</text>
      </view>

      <view class="form-item">
        <text class="form-label">联系电话</text>
        <text class="form-value">{{ detailData.companyPhone }}</text>
      </view>

      <view class="form-item">
        <text class="form-label">提交时间</text>
        <text class="form-value">{{ formatTime(detailData.createTime) }}</text>
      </view>

      <view class="form-item">
        <text class="form-label">资质照片</text>
        <view class="photo-preview" v-if="detailData.companyPhotoUrl">
          <image class="preview-img" :src="detailData.companyPhotoUrl" mode="aspectFill" @click="previewImage"></image>
        </view>
        <view class="photo-placeholder" v-else>
          <uni-icons type="image" size="40" color="#ddd"></uni-icons>
          <text class="placeholder-text">暂无照片</text>
        </view>
      </view>
    </view>

    <!-- 审核按钮 -->
    <view class="btn-wrapper" v-if="canAudit">
      <button class="btn-reject" @click="handleReject">
        <uni-icons type="close" size="18" color="#fff"></uni-icons>
        <text>驳回</text>
      </button>
      <button class="btn-approve" @click="handleApprove">
        <uni-icons type="checkmark" size="18" color="#fff"></uni-icons>
        <text>通过</text>
      </button>
    </view>

    <!-- 移除审核按钮（已通过时显示） -->
    <view class="btn-wrapper btn-wrapper--single" v-if="detailData.status === 'APPROVED'">
      <button class="btn-reset" @click="handleReset">
        <uni-icons type="reload" size="18" color="#fff"></uni-icons>
        <text>移除审核</text>
      </button>
    </view>

    <!-- 底部占位 -->
    <view class="bottom-safe" v-if="!canAudit && detailData.status !== 'APPROVED'"></view>
  </view>
</template>

<script>
import { request } from '@/utils/request.js'

export default {
  data() {
    return {
      detailData: {},
      statusText: {
        PENDING: '待审核',
        APPROVED: '已通过',
        REJECTED: '已驳回',
      },
      statusIcon: {
        PENDING: 'info',
        APPROVED: 'checkmark',
        REJECTED: 'close',
      },
    }
  },
  computed: {
    canAudit() {
      return this.detailData.status === 'PENDING'
    },
  },
  onLoad(options) {
    if (options.data) {
      this.detailData = JSON.parse(decodeURIComponent(options.data))
    }
  },
  methods: {
    formatTime(time) {
      if (!time) return ''
      return time.replace('T', ' ').substring(0, 16)
    },
    previewImage() {
      if (this.detailData.companyPhotoUrl) {
        uni.previewImage({
          urls: [this.detailData.companyPhotoUrl],
        })
      }
    },
    handleApprove() {
      uni.showModal({
        title: '确认通过',
        content: `确认通过「${this.detailData.companyName}」的认证申请？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await request(`/api/audit/approve/${this.detailData.id}`, {}, 'POST')
              uni.showToast({ title: '审核通过', icon: 'success' })
              setTimeout(() => { uni.navigateBack() }, 1500)
            } catch (e) {
              uni.showToast({ title: e.message || '操作失败', icon: 'none' })
            }
          }
        },
      })
    },
    handleReject() {
      uni.showModal({
        title: '确认驳回',
        content: `确认驳回「${this.detailData.companyName}」的认证申请？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await request(`/api/audit/reject/${this.detailData.id}`, {}, 'POST')
              uni.showToast({ title: '已驳回', icon: 'success' })
              setTimeout(() => { uni.navigateBack() }, 1500)
            } catch (e) {
              uni.showToast({ title: e.message || '操作失败', icon: 'none' })
            }
          }
        },
      })
    },
    handleReset() {
      uni.showModal({
        title: '确认移除审核',
        content: `确认移除「${this.detailData.companyName}」的审核状态？移除后将恢复为待审核状态。`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await request(`/api/audit/reset/${this.detailData.id}`, {}, 'POST')
              uni.showToast({ title: '已移除审核', icon: 'success' })
              setTimeout(() => { uni.navigateBack() }, 1500)
            } catch (e) {
              uni.showToast({ title: e.message || '操作失败', icon: 'none' })
            }
          }
        },
      })
    },
  },
}
</script>

<style>
.container {
  min-height: 100vh;
  background: #f5f5f5;
  padding-bottom: 180rpx;
}

.status-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
  padding: 24rpx;
  color: #fff;
  font-size: 28rpx;
  font-weight: 500;
}

.banner-PENDING {
  background: linear-gradient(135deg, #fa8c16 0%, #faad14 100%);
}

.banner-APPROVED {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
}

.banner-REJECTED {
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
}

.banner-time {
  font-size: 24rpx;
  opacity: 0.9;
  margin-left: 12rpx;
}

.reject-reason {
  background: #fff1f0;
  margin: 24rpx;
  margin-top: 0;
  padding: 24rpx;
  border-radius: 12rpx;
}

.reason-header {
  display: flex;
  align-items: center;
  gap: 8rpx;
  margin-bottom: 12rpx;
}

.reason-title {
  font-size: 28rpx;
  color: #ff4d4f;
  font-weight: 500;
}

.reason-content {
  font-size: 26rpx;
  color: #666;
  line-height: 1.6;
}

.form-section {
  background: #fff;
  margin: 24rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 32rpx;
  padding-bottom: 20rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.form-item {
  margin-bottom: 32rpx;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 26rpx;
  color: #999;
  margin-bottom: 12rpx;
}

.form-value {
  display: block;
  font-size: 28rpx;
  color: #333;
  line-height: 1.5;
}

.user-info-row {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.avatar {
  width: 48rpx;
  height: 48rpx;
  border-radius: 24rpx;
}

.nickname-text {
  font-size: 28rpx;
  color: #333;
}

.photo-preview {
  width: 240rpx;
  height: 240rpx;
  border-radius: 12rpx;
  overflow: hidden;
}

.preview-img {
  width: 240rpx;
  height: 240rpx;
}

.photo-placeholder {
  width: 240rpx;
  height: 240rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12rpx;
}

.placeholder-text {
  font-size: 24rpx;
  color: #999;
}

.btn-wrapper {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  display: flex;
  gap: 24rpx;
  padding: 24rpx;
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  background: #fff;
  box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.btn-reject, .btn-approve {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 88rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  border-radius: 50rpx;
}

.btn-reject {
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: #fff;
  box-shadow: 0 4rpx 16rpx rgba(255, 77, 79, 0.3);
}

.btn-approve {
  background: linear-gradient(135deg, #52c41a 0%, #73d13d 100%);
  color: #fff;
  box-shadow: 0 4rpx 16rpx rgba(82, 196, 26, 0.3);
}

.btn-wrapper--single .btn-reset {
  width: 100%;
}

.btn-reset {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  height: 88rpx;
  font-size: 32rpx;
  font-weight: 500;
  border: none;
  border-radius: 50rpx;
  background: linear-gradient(135deg, #ff4d4f 0%, #ff7875 100%);
  color: #fff;
  box-shadow: 0 4rpx 16rpx rgba(255, 77, 79, 0.3);
}

.bottom-safe {
  height: calc(180rpx + env(safe-area-inset-bottom));
}
</style>
