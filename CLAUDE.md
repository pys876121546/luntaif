# 轮胎项目

## 项目概述
基于 UniApp + Vue 3 的跨平台应用，支持 H5、微信小程序、支付宝小程序等多端。
项目主题色为#1296db
## 技术栈
- **框架**: UniApp (uni-app) + Vue 3
- **构建工具**: Vite 5
- **国际化**: vue-i18n
- **类型支持**: @dcloudio/types

## 项目结构
```
src/
  pages/          # 页面文件
  static/         # 静态资源
  App.vue         # 根组件
  main.js         # 入口文件
  pages.json      # 页面路由配置
  manifest.json   # 应用配置
  uni.scss        # 全局样式
```

## 常用命令
```bash
npm run dev:h5          # H5 开发
npm run dev:mp-weixin   # 微信小程序开发
npm run build:h5        # H5 构建
npm run build:mp-weixin # 微信小程序构建
```

## 注意事项
- 页面路由在 `src/pages.json` 中配置
- 应用配置（appid 等）在 `src/manifest.json` 中
- 全局样式在 `src/uni.scss` 中
