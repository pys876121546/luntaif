<template>
  <view class="container">
    <!-- 顶部搜索和筛选 -->
    <view class="top-bar">
      <view class="search-box">
        <uni-icons type="search" size="16" color="#999"></uni-icons>
        <input class="search-input" placeholder="搜索轮胎品牌/型号" v-model="searchKeyword" />
      </view>
      <view class="filter-bar">
        <view
          v-for="(filter, index) in filters"
          :key="index"
          class="filter-item"
          @click="toggleFilter(index)"
        >
          <text :class="['filter-text', (activeFilter === index || filter.selected !== '全部') ? 'active' : '']">
            {{ filter.selected !== '全部' ? filter.selected : filter.label }}
          </text>
          <uni-icons type="bottom" size="12" :color="activeFilter === index ? '#1296db' : '#666'"></uni-icons>
        </view>
      </view>
      <!-- 下拉面板 -->
      <view class="dropdown-panel" v-if="activeFilter !== null">
        <view
          v-for="(option, i) in filters[activeFilter].options"
          :key="i"
          class="dropdown-option"
          :class="{ selected: filters[activeFilter].selected === option }"
          @click="selectOption(option)"
        >
          <text>{{ option }}</text>
        </view>
      </view>
    </view>

    <!-- 内容区 -->
    <view class="main">
      <!-- 左侧分类 -->
      <view class="category-bar">
        <view
          v-for="(cat, index) in categories"
          :key="index"
          class="category-item"
          :class="{ active: activeCategory === index }"
          @click="activeCategory = index; fetchProducts()"
        >
          <text>{{ cat }}</text>
        </view>
      </view>

      <!-- 右侧商品列表 -->
      <scroll-view class="product-list" scroll-y>
        <view
          class="product-item"
          :class="{ 'product-item--special': item.special && item.price !== '' && item.price !== null && item.price !== undefined }"
          v-for="(item, index) in products"
          :key="index"
        >
          <view class="special-tag" v-if="item.special">特价</view>
          <image class="product-img" :src="item.img" mode="aspectFill" @click.stop="previewImage(item.img)"></image>
          <view class="product-info">
            <text class="product-name">{{ item.name }}</text>
            <text class="product-spec">{{ item.width }}/{{ item.ratio }}R{{ item.rim.replace('"', '') }}</text>
            <view class="price-row" v-if="item.price !== '' && item.price !== null && item.price !== undefined">
              <text class="product-price">¥{{ item.price }}</text>
              <text class="product-origin-price" v-if="item.special">¥{{ item.originalPrice }}</text>
            </view>
            <view class="stock-row">
              <text class="stock-text" :class="item.stock === 0 ? 'stock-empty' : item.stock <= 5 ? 'stock-low' : 'stock-normal'">
                {{ item.stock === 0 ? '已售罄' : `库存 ${item.stock} 条` }}
              </text>
            </view>
          </view>
        </view>
      </scroll-view>
    </view>

    <!-- 遮罩 -->
    <view class="mask" v-if="activeFilter !== null" @click="activeFilter = null"></view>
  </view>
</template>

<script>
import { request, categoryList, parseCategory, formatRim } from '@/utils/request.js'

export default {
  data() {
    return {
      searchKeyword: '',
      activeCategory: 0,
      activeFilter: null,
      loading: false,
      categories: [],
      filters: [
        { label: '品牌', key: 'brand', selected: '全部', options: ['全部'] },
        { label: '胎宽', key: 'width', selected: '全部', options: ['全部'] },
        { label: '扁平比', key: 'ratio', selected: '全部', options: ['全部'] },
        { label: '尺寸', key: 'rim', selected: '全部', options: ['全部'] },
      ],
      products: [],
      searchTimer: null,
    }
  },
  watch: {
    searchKeyword() {
      this.debounceSearch()
    },
  },
  methods: {
    toggleFilter(index) {
      this.activeFilter = this.activeFilter === index ? null : index
    },
    debounceSearch() {
      if (this.searchTimer) clearTimeout(this.searchTimer)
      this.searchTimer = setTimeout(() => {
        this.fetchProducts()
      }, 300)
    },
    selectOption(option) {
      this.filters[this.activeFilter].selected = option
      this.activeFilter = null
      this.fetchProducts()
    },
    previewImage(url) {
      if (!url) return
      uni.previewImage({ urls: [url], current: url })
    },
    async init() {
      await this.fetchFilters()
      await this.fetchProducts()
    },
    async fetchFilters() {
      try {
        const res = await request('/api/product/filters')
        const data = res.data
        // 更新左侧分类
        if (data.categories && data.categories.length > 0) {
          this.categories = data.categories
        }
        // 更新品牌选项
        this.filters[0].options = ['全部', ...data.brands]
        // 更新胎宽选项
        this.filters[1].options = ['全部', ...data.widths]
        // 更新扁平比选项
        this.filters[2].options = ['全部', ...data.ratios]
        // 更新尺寸选项
        this.filters[3].options = ['全部', ...data.rims]
      } catch (e) {
        console.error('获取筛选条件失败', e)
      }
    },
    async fetchProducts() {
      this.loading = true
      const [brandF, widthF, ratioF, rimF] = this.filters
      const params = {
        category: this.categories[this.activeCategory],
      }
      if (this.searchKeyword) params.keyword = this.searchKeyword
      if (brandF.selected !== '全部') params.brand = brandF.selected
      if (widthF.selected !== '全部') params.width = widthF.selected
      if (ratioF.selected !== '全部') params.ratio = ratioF.selected
      if (rimF.selected !== '全部') params.rim = rimF.selected
      try {
        const res = await request('/api/product/list', params)
        // 处理返回数据，rim 格式化
        this.products = (res.data || []).map(item => ({
          ...item,
          rim: formatRim(item.rim),
        }))
      } catch (e) {
        uni.showToast({ title: '获取商品失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
  },
  onLoad() {
    this.init()
  },
  onShow() {
    // 每次进入页面刷新筛选数据和商品列表
    this.init()
  },
}
</script>

<style>
.container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

.top-bar {
  background: #fff;
  padding: 16rpx;
  position: relative;
  z-index: 100;
}

.search-box {
  display: flex;
  align-items: center;
  background: #f5f5f5;
  border-radius: 32rpx;
  padding: 12rpx 24rpx;
  margin-bottom: 16rpx;
}

.search-input {
  flex: 1;
  margin-left: 12rpx;
  font-size: 28rpx;
  color: #333;
}

.filter-bar {
  display: flex;
  justify-content: space-around;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 4rpx;
  padding: 8rpx 0;
}

.filter-text {
  font-size: 28rpx;
  color: #666;
}

.filter-text.active {
  color: #1296db;
}

.dropdown-panel {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #fff;
  z-index: 200;
  box-shadow: 0 4rpx 16rpx rgba(0,0,0,0.1);
}

.dropdown-option {
  padding: 24rpx 32rpx;
  font-size: 28rpx;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
}

.dropdown-option.selected {
  color: #1296db;
}

.mask {
  position: fixed;
  top: 0; left: 0; right: 0; bottom: 0;
  z-index: 99;
  background: rgba(0, 0, 0, 0.4);
}

.main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.category-bar {
  width: 160rpx;
  background: #f0f0f0;
}

.category-item {
  padding: 32rpx 16rpx;
  text-align: center;
  font-size: 26rpx;
  color: #666;
  border-left: 4rpx solid transparent;
}

.category-item.active {
  background: #fff;
  color: #1296db;
  border-left-color: #1296db;
}

.product-list {
  flex: 1;
  height: 100%;
  padding: 16rpx;
}

.product-item {
  display: flex;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  padding: 16rpx;
  overflow: hidden;
  position: relative;
}

.product-item--special {
  border: 2rpx solid #ff4d4f;
  background: #fffafa;
}

.special-tag {
  position: absolute;
  top: 0;
  left: 0;
  background: #ff4d4f;
  color: #fff;
  font-size: 20rpx;
  padding: 4rpx 12rpx;
  border-radius: 0 0 12rpx 0;
  z-index: 1;
}

.product-img {
  width: 160rpx;
  height: 160rpx;
  border-radius: 8rpx;
  background: #eee;
}

.product-info {
  flex: 1;
  margin-left: 16rpx;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.product-name {
  font-size: 28rpx;
  color: #333;
  font-weight: bold;
}

.product-spec {
  font-size: 24rpx;
  color: #999;
}

.price-row {
  display: flex;
  align-items: baseline;
  gap: 12rpx;
}

.product-origin-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}

.stock-row {
  margin-top: 8rpx;
}

.stock-text {
  font-size: 22rpx;
}

.stock-normal {
  color: #52c41a;
}

.stock-low {
  color: #fa8c16;
}

.stock-empty {
  color: #999;
}
</style>
