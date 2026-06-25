<template>
  <view class="container">
    <!-- 已登录状态：只显示进入按钮 -->
    <view v-if="isRegistered && !showRegister" class="logged-in">
      <image :src="userInfo.avatarUrl" class="avatar avatar--lg" mode="aspectFill" />
      <text class="welcome-text">欢迎回来，{{ userInfo.nickname || '用户' }}</text>
      <button class="login-btn enter-btn" @click="handleEnter">
        <text>进入首页</text>
      </button>

      <!-- 协议提示 -->
      <view class="agreement-row">
        <checkbox-group @change="onAgreeChange">
          <label class="agreement-label">
            <checkbox value="agree" :checked="agreed" color="#07c160" />
            <text class="agreement-text">
              我已阅读并同意
              <text class="link" @click.stop="openPage('user')">《用户协议》</text>
              和
              <text class="link" @click.stop="openPage('privacy')">《隐私政策》</text>
            </text>
          </label>
        </checkbox-group>
      </view>
    </view>

    <!-- 未注册状态：显示完整注册表单 -->
    <view v-else>
      <!-- 头像选择 -->
      <button open-type="chooseAvatar" @chooseavatar="onChooseAvatar" class="avatar-btn">
        <image :src="userInfo.avatarUrl || '/static/img/basicprofile.jpeg'" class="avatar" mode="aspectFill" />
        <view v-if="!userInfo.avatarUrl" class="upload-hint">请上传头像</view>
      </button>

      <!-- 昵称输入 -->
      <input
        type="nickname"
        v-model="userInfo.nickName"
        placeholder="点击输入昵称"
        class="nickname-input"
      />

      <!-- 登录按钮 -->
      <button class="login-btn" :loading="loading" @click="handleEnter">
        <text>{{ loading ? '登录中...' : '进入首页' }}</text>
      </button>

      <!-- 协议提示 -->
      <view class="agreement-row">
        <checkbox-group @change="onAgreeChange">
          <label class="agreement-label">
            <checkbox value="agree" :checked="agreed" color="#07c160" />
            <text class="agreement-text">
              我已阅读并同意
              <text class="link" @click.stop="openPage('user')">《用户协议》</text>
              和
              <text class="link" @click.stop="openPage('privacy')">《隐私政策》</text>
            </text>
          </label>
        </checkbox-group>
      </view>
    </view>

    <!-- 加载中 -->
    <view v-if="checking" class="checking-wrap">
      <text>正在检查登录状态...</text>
    </view>
  </view>
</template>

<script>
import { request, setUserInfo, getToken, UPLOAD_URL } from '@/utils/request.js'

export default {
  data() {
    return {
      loading: false,
      checking: true,
      isRegistered: false,
      showRegister: false,
      agreed: false,
      code: '',
      userData:null,
      userInfo: {
        avatarUrl: '',
        nickName: ''
      }
    }
  },
  onLoad() {
    this.checkLogin()
  },
  methods: {
    // 获取登录凭证并尝试登录
    async checkLogin() {
      this.checking = true
      try {
        const code = await this.getWxLoginCode()
        if (!code) return

        // 用 code 登录，根据返回的 nickname 判断是否已注册
        const res = await request('/api/user/login', { code }, 'POST')
        const userData = res.data || res
        if (userData.nickname) {
          // 已有昵称 → 已注册，只显示进入按钮
          this.userInfo = { avatarUrl: userData.avatarUrl || '', nickname: userData.nickname }
          this.isRegistered = true
          this.userData = userData
        } else {
          // 无昵称 → 未注册，显示注册表单
          // 重新获取新 code，避免之前 code 过期
          await this.getWxLoginCode()
          this.showRegister = true
        }
      } catch (e) {
        console.log('登录失败', e)
        this.showRegister = true
      } finally {
        this.checking = false
      }
    },

    // 获取登录凭证
    getWxLoginCode() {
      return new Promise((resolve) => {
        uni.login({
          provider: 'weixin',
          success: (res) => {
            console.log('微信登录code：', res.code)
            this.code = res.code
            resolve(res.code)
          },
          fail: (err) => {
            console.log('获取code失败：', err)
            resolve(null)
          }
        })
      })
    },

    handleEnter() {
      if (!this.agreed) {
        uni.showModal({
          title: '提示',
          content: '是否同意《用户服务协议》和《隐私政策》？',
          success: (res) => {
            if (res.confirm) {
              this.agreed = true
              this.doEnter()
            }
          },
        })
      } else {
        this.doEnter()
      }
    },
    doEnter() {
      if (this.isRegistered) {
        // 已注册用户直接进入首页
        this.goHomeDirectly()
      } else if (this.showRegister) {
        // 未注册用户走注册流程
        this.register()
      }
    },
    goHomeDirectly() {
      setUserInfo(this.userData)
      uni.switchTab({ url: '/pages/my/my' })
    },

    onChooseAvatar(e) {
      const tempPath = e.detail.avatarUrl
      this.userInfo.avatarUrl = tempPath
      console.log('用户选择头像：', tempPath)

      uni.showLoading({ title: '上传中...' })
      uni.uploadFile({
        url: UPLOAD_URL,
        filePath: tempPath,
        name: 'file',
        header: {
          Authorization: `Bearer ${getToken()}`,
        },
        success: (res) => {
          uni.hideLoading()
          const data = JSON.parse(res.data)
          if (data.code === 200 && data.data) {
            this.userInfo.avatarUrl = data.data
            uni.showToast({ title: '头像上传成功', icon: 'success' })
          } else {
            uni.showToast({ title: data.message || '上传失败', icon: 'none' })
          }
        },
        fail: () => {
          uni.hideLoading()
          uni.showToast({ title: '上传失败，将使用本地图片', icon: 'none' })
        },
      })
    },

    register() {
      if (!this.userInfo.nickName.trim()) {
        uni.showToast({ title: '请输入昵称', icon: 'none' })
        return
      }

      if (!this.userInfo.avatarUrl) {
        uni.showToast({ title: '请选择头像', icon: 'none' })
        return
      }

      if (!this.code) {
        uni.showToast({ title: '获取授权失败，请重试', icon: 'none' })
        this.getWxLoginCode()
        return
      }

      if (this.loading) return

      this.loading = true

      request('/api/user/login', {
        code: this.code,
        nickname: this.userInfo.nickName,
        avatarUrl: this.userInfo.avatarUrl,
      }, 'POST').then(res => {
        const userData = res.data || res
        setUserInfo(userData)
        uni.showToast({ title: '注册成功', icon: 'success' })
        setTimeout(() => {
          uni.switchTab({ url: '/pages/my/my' })
        }, 1500)
      }).catch(() => {
        uni.showToast({ title: '注册失败，请重试', icon: 'none' })
      }).finally(() => {
        this.loading = false
      })
    },

    onAgreeChange(e) {
      this.agreed = e.detail.value.length > 0
    },
    openPage(type) {
      const url = type === 'user' ? '/pages/agreement/user' : '/pages/agreement/privacy'
      uni.navigateTo({ url })
    },
  },
}
</script>

<style>
.container {
  min-height: 100vh;
  background: linear-gradient(180deg, #1296db 0%, #f5f5f5 50%);
  padding: 120rpx 60rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar-btn {
  position: relative;
  width: 180rpx;
  height: 180rpx;
  border-radius: 50%;
  overflow: hidden;
  padding: 0;
  background: none;
  border: 4rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
}

.upload-hint {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  font-size: 20rpx;
  color: #fff;
  text-align: center;
  background: rgba(0, 0, 0, 0.5);
  padding: 6rpx 0;
  line-height: 1.4;
}

.avatar {
  width: 100%;
  height: 100%;
  background: #eee;
}

.logged-in {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.avatar--lg {
  width: 200rpx !important;
  height: 200rpx !important;
  border-radius: 50% !important;
  border: 4rpx solid rgba(255, 255, 255, 0.8);
  box-shadow: 0 8rpx 24rpx rgba(0, 0, 0, 0.15);
  margin-bottom: 32rpx;
}

.welcome-text {
  font-size: 32rpx;
  color: #333;
  font-weight: bold;
  margin-bottom: 48rpx;
}

.enter-btn {
  width: 400rpx !important;
}

.checking-wrap {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28rpx;
  color: #999;
  background: #fff;
}

.nickname-input {
  width: 480rpx;
  height: 88rpx;
  border: none;
  border-radius: 44rpx;
  text-align: center;
  margin: 40px auto 48px;
  font-size: 30rpx;
  color: #333;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.08);
  display: block;
}

.login-btn {
  width: 400rpx;
  height: 96rpx;
  background: #07c160;
  color: #fff;
  border-radius: 48rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32rpx;
  border: none;
}

.login-btn::after {
  border: none;
}

.agreement-row {
  margin-top: 40rpx;
}

.agreement-label {
  display: flex;
  align-items: center;
  gap: 6rpx;
}

.agreement-row checkbox {
  transform: scale(0.8);
}

.agreement-text {
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.85);
  line-height: 1.6;
}

.link {
  color: #fff;
  text-decoration: underline;
}
</style>
