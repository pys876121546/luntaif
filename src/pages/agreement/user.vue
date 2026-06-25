<template>
  <view class="container">
    <view class="content">
      <view class="title">用户服务协议</view>
      <view class="update-time">更新日期：2025年1月1日</view>

      <view class="section">
        <view class="section-title">一、总则</view>
        <view class="section-text">
          <text>1.1 欢迎您使用本小程序（以下简称"本服务"）。本协议是您与建三江三角轮胎批发（以下简称"我们"）之间关于使用本服务所订立的协议。</text>
        </view>
        <view class="section-text">
          <text>1.2 在使用本服务前，请您仔细阅读并充分理解本协议的全部内容。如果您不同意本协议的任何条款，请立即停止使用本服务。</text>
        </view>
        <view class="section-text">
          <text>1.3 您使用本服务即表示您已阅读、理解并同意接受本协议的约束。我们有权根据业务需要随时修订本协议，修订后的协议一经发布即生效。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">二、账号注册与使用</view>
        <view class="section-text">
          <text>2.1 您需要通过微信授权登录方式使用本服务。您应当对以其账号进行的所有活动和事件承担法律责任。</text>
        </view>
        <view class="section-text">
          <text>2.2 您应妥善保管自己的账号信息，因您保管不当导致的任何损失或责任由您自行承担。</text>
        </view>
        <view class="section-text">
          <text>2.3 如发现账号被他人非法使用，应立即通知我们，我们将协助处理。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">三、服务内容</view>
        <view class="section-text">
          <text>3.1 本服务主要提供轮胎商品浏览、查询及相关信息服务。</text>
        </view>
        <view class="section-text">
          <text>3.2 我们保留在任何时候修改、中断或终止服务的权利，无需对用户或第三方承担责任。</text>
        </view>
        <view class="section-text">
          <text>3.3 商品信息以实际展示为准，价格如有变动以最新报价为准。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">四、用户行为规范</view>
        <view class="section-text">
          <text>4.1 您承诺不会利用本服务从事违法违规活动，包括但不限于：传播违法有害信息、侵犯他人权益、干扰系统正常运行等。</text>
        </view>
        <view class="section-text">
          <text>4.2 您应对通过本服务发布的所有信息的真实性、合法性负责。</text>
        </view>
        <view class="section-text">
          <text>4.3 如发现违规行为，我们有权采取包括但不限于警告、限制功能、暂停或终止服务等措施。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">五、知识产权</view>
        <view class="section-text">
          <text>5.1 本服务中的所有内容，包括但不限于文字、图片、标识、界面设计等的知识产权归我们或权利人所有。</text>
        </view>
        <view class="section-text">
          <text>5.2 未经授权，任何人不得复制、转载、修改或用于商业目的。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">六、免责声明</view>
        <view class="section-text">
          <text>6.1 本服务按"现状"提供，我们对服务的及时性、安全性、准确性不作任何明示或暗示的保证。</text>
        </view>
        <view class="section-text">
          <text>6.2 因不可抗力（如自然灾害、网络故障、政府行为等）导致的服务中断或数据丢失，我们不承担责任。</text>
        </view>
        <view class="section-text">
          <text>6.3 用户因使用本服务而产生的任何直接或间接损失，除法律法规另有规定外，我们不承担赔偿责任。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">七、协议变更与终止</view>
        <view class="section-text">
          <text>7.1 我们可根据需要修改本协议条款，修改后的协议将通过本页面公布，不再单独通知。</text>
        </view>
        <view class="section-text">
          <text>7.2 如果您不接受修改后的协议，可停止使用本服务；继续使用即视为接受修改后的协议。</text>
        </view>
      </view>

      <view class="section">
        <view class="section-title">八、联系我们</view>
        <view class="section-text">
          <text>如您对本协议有任何疑问，请联系我们：</text>
        </view>
        <view class="section-text">
          <text>商家名称：建三江三角轮胎批发</text>
        </view>
        <view class="section-text">
          <text>联系电话：13763631463</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {}
  },
}
</script>

<style>
.container {
  min-height: 100vh;
  background: #f5f5f5;
}

.content {
  background: #fff;
  padding: 40rpx 32rpx;
}

.title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  text-align: center;
  margin-bottom: 16rpx;
}

.update-time {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  margin-bottom: 48rpx;
}

.section {
  margin-bottom: 40rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 16rpx;
}

.section-text {
  font-size: 28rpx;
  color: #666;
  line-height: 1.8;
  margin-bottom: 16rpx;
}
</style>
