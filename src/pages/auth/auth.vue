<template>
  <view class="container">
    <!-- 审核状态提示 -->
    <view class="status-banner" v-if="auditStatus" :class="'banner-' + auditStatus">
      <text class="banner-text">{{ statusText[auditStatus] }}</text>
    </view>

    <!-- 驳回原因 -->
    <view class="reject-reason" v-if="auditStatus === 'REJECTED' && auditRemark">
      <view class="reason-header">
        <uni-icons type="info" size="18" color="#ff4d4f"></uni-icons>
        <text class="reason-title">驳回原因</text>
      </view>
      <text class="reason-content">{{ auditRemark }}</text>
    </view>

    <view class="form-section">
      <!-- 公司名头 -->
      <view class="form-item">
        <text class="form-label">公司名头</text>
        <input
          class="form-input"
          v-model="formData.companyName"
          placeholder="请输入公司名头"
          :disabled="disabled"
        />
      </view>

      <!-- 公司地址 -->
      <view class="form-item">
        <text class="form-label">公司地址</text>
        <input
          class="form-input"
          v-model="formData.companyAddress"
          placeholder="请输入公司地址"
          :disabled="disabled"
        />
      </view>

      <!-- 联系电话 -->
      <view class="form-item">
        <text class="form-label">联系电话</text>
        <input
          class="form-input"
          type="number"
          v-model="formData.phone"
          placeholder="请输入联系电话"
          maxlength="11"
          :disabled="disabled"
        />
      </view>

      <!-- 资质照片 -->
      <view class="form-item">
        <text class="form-label">资质照片</text>
        <view class="photo-upload" @click="chooseImage" v-if="!formData.photoUrl && !disabled">
          <uni-icons type="plus" size="40" color="#ccc"></uni-icons>
          <text class="upload-text">点击上传</text>
        </view>
        <view class="photo-preview" v-else-if="formData.photoUrl">
          <image class="preview-img" :src="formData.photoUrl" mode="aspectFill"></image>
          <view class="delete-btn" @click="deleteImage" v-if="!disabled">
            <text class="delete-text">×</text>
          </view>
        </view>
        <view class="photo-upload photo-placeholder" v-else>
          <image class="preview-img" :src="formData.photoUrl" mode="aspectFill"></image>
        </view>
      </view>
    </view>

    <!-- 提交按钮 -->
    <view class="btn-wrapper" v-if="!disabled">
      <button class="submit-btn" :disabled="loading" @click="submitForm">
        <text v-if="!loading">{{ auditStatus === 'REJECTED' ? '重新提交' : '提交认证' }}</text>
        <text v-else>提交中...</text>
      </button>
    </view>
  </view>
</template>

<script>
import { request, UPLOAD_URL, getToken } from '@/utils/request.js'

export default {
  data() {
    return {
      loading: false,
      disabled: false,
      auditStatus: '',
      auditRemark: '',
      statusText: {
        PENDING: '审核中',
        APPROVED: '已认证',
        REJECTED: '审核拒绝',
      },
      formData: {
        companyName: '',
        companyAddress: '',
        phone: '',
        photoUrl: '',
      },
    }
  },
  onLoad() {
    this.fetchAuditInfo()
  },
  methods: {
    async fetchAuditInfo() {
      try {
        const res = await request('/api/user/audit/info')
        if (res.data) {
          this.formData = {
            companyName: res.data.companyName || '',
            companyAddress: res.data.companyAddress || '',
            phone: res.data.companyPhone || '',
            photoUrl: res.data.companyPhotoUrl || '',
          }
          this.auditStatus = res.data.status
          this.auditRemark = res.data.auditRemark
          // PENDING 和 APPROVED 禁用编辑，REJECTED 允许重新提交
          if (res.data.status === 'PENDING' || res.data.status === 'APPROVED') {
            this.disabled = true
          } else {
            this.disabled = false
          }
        }
      } catch (e) {
        // 未提交过，保持空白可填写
      }
    },
    chooseImage() {
      uni.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
        success: (res) => {
          const tempPath = res.tempFilePaths[0]
          uni.showLoading({ title: '上传中...' })
          uni.uploadFile({
            url: UPLOAD_URL,
            filePath: tempPath,
            name: 'file',
            header: {
              Authorization: `Bearer ${getToken()}`,
            },
            success: (uploadRes) => {
              uni.hideLoading()
              const data = JSON.parse(uploadRes.data)
              if (data.code === 200 && data.data) {
                this.formData.photoUrl = data.data
                uni.showToast({ title: '上传成功', icon: 'success' })
              } else {
                uni.showToast({ title: data.message || '上传失败', icon: 'none' })
              }
            },
            fail: () => {
              uni.hideLoading()
              uni.showToast({ title: '上传失败', icon: 'none' })
            },
          })
        },
        fail: () => {
          uni.showToast({ title: '请选择图片', icon: 'none' })
        },
      })
    },
    deleteImage() {
      this.formData.photoUrl = ''
    },
    validateForm() {
      if (!this.formData.companyName.trim()) {
        uni.showToast({ title: '请输入公司名头', icon: 'none' })
        return false
      }
      if (!this.formData.companyAddress.trim()) {
        uni.showToast({ title: '请输入公司地址', icon: 'none' })
        return false
      }
      if (!this.formData.phone.trim()) {
        uni.showToast({ title: '请输入联系电话', icon: 'none' })
        return false
      }
      if (!/^1\d{10}$/.test(this.formData.phone)) {
        uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
        return false
      }
      if (!this.formData.photoUrl) {
        uni.showToast({ title: '请上传资质照片', icon: 'none' })
        return false
      }
      return true
    },
    async submitForm() {
      if (this.loading) return
      if (!this.validateForm()) return

      this.loading = true
      try {
        await request('/api/user/audit', {
          companyName: this.formData.companyName,
          companyAddress: this.formData.companyAddress,
          companyPhone: this.formData.phone,
          companyPhotoUrl: this.formData.photoUrl,
        }, 'POST')
        uni.showToast({ title: '提交成功', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } catch (e) {
        uni.showToast({ title: e.message || '提交失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
  },
}
</script>

<style>
.container {
  background: #f5f5f5;
  padding-bottom: 120rpx;
}

.form-section {
  background: #fff;
  margin: 24rpx;
  border-radius: 16rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.08);
}

.form-item {
  margin-bottom: 40rpx;
}

.form-item:last-child {
  margin-bottom: 0;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #333;
  font-weight: 500;
  margin-bottom: 16rpx;
}

.form-input {
  width: 100%;
  height: 80rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333;
  box-sizing: border-box;
}

.form-input[disabled] {
  opacity: 0.6;
}

.photo-upload {
  width: 200rpx;
  height: 200rpx;
  border: 2rpx dashed #ddd;
  border-radius: 12rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: #fafafa;
}

.upload-text {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}

.photo-preview {
  position: relative;
  width: 200rpx;
  height: 200rpx;
}

.preview-img {
  width: 200rpx;
  height: 200rpx;
  border-radius: 12rpx;
}

.delete-btn {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  width: 40rpx;
  height: 40rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.delete-text {
  color: #fff;
  font-size: 24rpx;
  line-height: 1;
}

.photo-placeholder {
  border-style: solid;
  background: #fff;
}

.status-banner {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20rpx;
  margin: 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  font-weight: 500;
}

.banner-PENDING {
  background: #fff7e6;
  color: #fa8c16;
}

.banner-APPROVED {
  background: #f6ffed;
  color: #52c41a;
}

.banner-REJECTED {
  background: #fff2f0;
  color: #ff4d4f;
}

.reject-reason {
  background: #fff1f0;
  margin: 0 24rpx 24rpx;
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

.btn-wrapper {
  padding: 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
}

.submit-btn {
  width: 100%;
  height: 88rpx;
  background: #1296db;
  color: #fff;
  font-size: 32rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.submit-btn[disabled] {
  background: #b3d4ed;
}
</style>
