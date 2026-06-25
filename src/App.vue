<script>
import { getToken, getUserInfo, fetchUserInfo } from '@/utils/request.js'

export default {
  onLaunch: function () {
    console.log('App Launch')
    this.initUserInfo()
  },
  onShow: function () {
    console.log('App Show')
  },
  onHide: function () {
    console.log('App Hide')
  },
  methods: {
    async initUserInfo() {
      // 如果存在 token，同步用户信息
      if (getToken()) {
        try {
          const info = await fetchUserInfo()
          if (info) {
            // 更新本地审核状态
            const localInfo = getUserInfo() || {}
            uni.setStorageSync('userInfo', JSON.stringify({ ...localInfo, ...info }))
          }
        } catch (e) {
          console.log('同步用户信息失败', e)
        }
      }
    },
  },
}
</script>

<style>
/*每个页面公共css */
</style>
