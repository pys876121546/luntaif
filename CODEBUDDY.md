# CODEBUDDY.md

This file provides guidance to CodeBuddy when working with code in this repository.

## 开发命令

```bash
npm run dev:h5          # H5 开发预览
npm run dev:mp-weixin   # 微信小程序开发
npm run dev:mp-alipay   # 支付宝小程序开发
npm run build:h5        # H5 生产构建
npm run build:mp-weixin # 微信小程序生产构建
```

## 项目架构

### 框架与工具
- **UniApp 3 + Vue 3**: 跨平台应用框架，支持 H5、小程序等多端
- **Vite 5**: 构建工具，通过 `@dcloudio/vite-plugin-uni` 插件集成
- **主题色**: `#1296db` (蓝色)

### 核心文件
| 文件 | 作用 |
|------|------|
| `src/pages.json` | 页面路由与 TabBar 配置 |
| `src/manifest.json` | 应用配置（appid、平台特有配置） |
| `src/uni.scss` | 全局 SCSS 变量与样式 |
| `src/main.js` | 应用入口，创建 SSR App |

### 页面结构
```
src/pages/
  index/    # 首页：轮胎商品列表，支持分类/筛选
  my/       # 我的：用户信息与菜单
```

### API 请求模式
- `src/utils/request.js`: 基于 `uni.request` 的统一封装，支持错误码映射
- `src/utils/mock.js`: Mock 数据与 `mockRequest` 函数，用于本地开发
- 约定 `code === 0` 为成功，`code !== 0` 为失败

### 组件使用
- 使用 `uni-icons` 等 uni-app 官方扩展组件
- 样式使用 rpx 单位实现响应式布局
- 全局样式变量定义在 `uni.scss`（如 `$uni-color-primary`）

### 微信登录流程
1. 使用 `open-type="getPhoneNumber"` 获取手机号
2. 配合 `uni.login` 获取 code
3. 将 code + encryptedData/iv 提交服务端换取用户信息
