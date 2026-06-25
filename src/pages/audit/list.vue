<template>
  <view class="container">
    <!-- 状态筛选标签 -->
    <view class="status-tabs">
      <view
        class="tab-item"
        :class="{ active: currentStatus === '' }"
        @click="switchStatus('')"
      >
        <text>全部</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: currentStatus === 'PENDING' }"
        @click="switchStatus('PENDING')"
      >
        <text>待审核</text>
        <view class="badge" v-if="pendingCount > 0">{{ pendingCount }}</view>
      </view>
      <view
        class="tab-item"
        :class="{ active: currentStatus === 'APPROVED' }"
        @click="switchStatus('APPROVED')"
      >
        <text>已通过</text>
      </view>
      <view
        class="tab-item"
        :class="{ active: currentStatus === 'REJECTED' }"
        @click="switchStatus('REJECTED')"
      >
        <text>已驳回</text>
      </view>
    </view>

    <!-- 审核列表 -->
    <view class="audit-list" v-if="!loading">
      <view
        class="audit-item"
        v-for="(item, index) in auditList"
        :key="item.id || index"
        @click="goToDetail(item, index)"
      >
        <view class="item-header">
          <image v-if="item.avatarUrl" class="avatar" :src="item.avatarUrl" mode="aspectFill"></image>
          <view v-if="item.nickname" class="nickname">{{ item.nickname }}</view>
          <text class="company-name">{{ item.companyName }}</text>
          <view class="status-tag" :class="'status-' + item.status">
            {{ statusText[item.status] }}
          </view>
        </view>
        <view class="item-content">
          <text class="info-row">联系电话：{{ item.companyPhone }}</text>
          <text class="info-row">公司地址：{{ item.companyAddress }}</text>
          <text class="info-row">提交时间：{{ formatTime(item.createTime) }}</text>
        </view>
        <view class="item-arrow">
          <uni-icons type="right" size="16" color="#999"></uni-icons>
        </view>
      </view>

      <!-- 空状态 -->
      <view class="empty-state" v-if="auditList.length === 0 && !loading">
        <uni-icons type="search" size="60" color="#ddd"></uni-icons>
        <text class="empty-text">暂无审核记录</text>
      </view>
    </view>

    <!-- 加载中 -->
    <view class="loading-state" v-if="loading">
      <uni-icons type="loading" size="40" color="#1296db"></uni-icons>
      <text class="loading-text">加载中...</text>
    </view>
  </view>
</template>

<script>
import { request } from '@/utils/request.js'

export default {
  data() {
    return {
      loading: false,
      currentStatus: '',
      auditList: [],
      allList: [],
      statusText: {
        PENDING: '待审核',
        APPROVED: '已通过',
        REJECTED: '已驳回',
      },
    }
  },
  computed: {
    pendingCount() {
      return this.allList.filter(item => item.status === 'PENDING').length
    },
  },
  onLoad() {
    this.fetchAuditList()
  },
  onShow() {
    // 从详情页返回时刷新列表
    if (this.auditList.length > 0) {
      this.fetchAuditList()
    }
  },
  methods: {
    async switchStatus(status) {
      if (this.currentStatus === status) return
      this.currentStatus = status
      await this.fetchAuditList()
    },
    async fetchAuditList() {
      this.loading = true
      try {
        const params = {}
        if (this.currentStatus) {
          params.status = this.currentStatus
        }
        const res = await request('/api/audit/list', params)
        this.auditList = res.data || []
        // 缓存全部列表用于计算待审核数量
        if (!this.currentStatus) {
          this.allList = res.data || []
        }
      } catch (e) {
        uni.showToast({ title: '获取审核列表失败', icon: 'none' })
        this.auditList = []
      } finally {
        this.loading = false
      }
    },
    formatTime(time) {
      if (!time) return ''
      return time.replace('T', ' ').substring(0, 16)
    },
    goToDetail(item, index) {
      uni.navigateTo({
        url: `/pages/audit/detail?data=${encodeURIComponent(JSON.stringify(item))}`,
      })
    },
  },
}
</script>

<style>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.status-tabs {
  display: flex;
  background: #fff;
  padding: 20rpx 24rpx;
  gap: 16rpx;
  position: sticky;
  top: 0;
  z-index: 10;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
}

.tab-item {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  font-size: 28rpx;
  color: #666;
  background: #f5f5f5;
  border-radius: 50rpx;
  position: relative;
}

.tab-item.active {
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  color: #fff;
  font-weight: 500;
}

.badge {
  position: absolute;
  top: -12rpx;
  right: -4rpx;
  min-width: 32rpx;
  height: 32rpx;
  padding: 0 6rpx;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  border-radius: 16rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.audit-list {
  padding: 24rpx;
}

.audit-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.06);
  position: relative;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20rpx;
}

.company-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333;
  flex: 1;
  margin-right: 16rpx;
}

.status-tag {
  padding: 8rpx 20rpx;
  border-radius: 50rpx;
  font-size: 24rpx;
  font-weight: 500;
}

.status-PENDING {
  background: #fff7e6;
  color: #fa8c16;
}

.status-APPROVED {
  background: #e6f7e6;
  color: #52c41a;
}

.status-REJECTED {
  background: #fff1f0;
  color: #ff4d4f;
}

.avatar {
  width: 48rpx;
  height: 48rpx;
  border-radius: 24rpx;
  margin-right: 12rpx;
}

.nickname {
  font-size: 24rpx;
  color: #999;
  margin-right: 16rpx;
}

.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.loading-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 16rpx;
}

.item-content {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}

.info-row {
  font-size: 26rpx;
  color: #666;
}

.item-arrow {
  position: absolute;
  right: 28rpx;
  top: 50%;
  transform: translateY(-50%);
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.empty-text {
  font-size: 28rpx;
  color: #999;
  margin-top: 24rpx;
}
</style>
