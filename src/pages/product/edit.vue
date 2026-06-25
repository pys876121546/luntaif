<template>
  <view class="container">
    <view class="form-section">
      <view class="form-item">
        <text class="form-label">商品名称</text>
        <input class="form-input" v-model="formData.name" placeholder="请输入商品名称" />
      </view>

      <view class="form-item">
        <text class="form-label">品牌</text>
        <view class="input-picker">
          <input class="form-input" v-model="formData.brand" placeholder="请输入或选择品牌" @focus="showBrandPicker = true" @input="onBrandInput" />
          <view class="picker-arrow" @click="showBrandPicker = !showBrandPicker">
            <uni-icons type="bottom" size="12" color="#999"></uni-icons>
          </view>
          <view class="picker-dropdown" v-if="showBrandPicker">
            <view class="picker-option" v-for="(brand, idx) in filteredBrands" :key="idx" @click="onBrandSelect(brand)">
              {{ brand }}
            </view>
            <view class="picker-option picker-option--create" v-if="formData.brand && !brands.includes(formData.brand)" @click="onBrandCreate">
              <uni-icons type="plus" size="14" color="#1296db"></uni-icons>
              <text class="create-text">添加"{{ formData.brand }}"</text>
            </view>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">分类</text>
        <view class="input-picker">
          <input class="form-input" v-model="formData.categoryName" placeholder="请输入或选择分类" @focus="showCategoryPicker = true" @input="onCategoryInput" />
          <view class="picker-arrow" @click="showCategoryPicker = !showCategoryPicker">
            <uni-icons type="bottom" size="12" color="#999"></uni-icons>
          </view>
          <view class="picker-dropdown" v-if="showCategoryPicker">
            <view class="picker-option" v-for="(cat, idx) in filteredCategories" :key="idx" @click="onCategorySelect(cat)">
              {{ cat.name }}
            </view>
            <view class="picker-option picker-option--create" v-if="formData.categoryName && !categories.some(c => c.name === formData.categoryName)" @click="onCategoryCreate">
              <uni-icons type="plus" size="14" color="#1296db"></uni-icons>
              <text class="create-text">添加"{{ formData.categoryName }}"</text>
            </view>
          </view>
        </view>
      </view>

      <view class="form-row">
        <view class="form-item form-item--half">
          <text class="form-label">胎宽</text>
          <view class="input-picker">
            <input class="form-input" type="number" v-model="formData.width" placeholder="如 205" @focus="showWidthPicker = true" @input="onWidthInput" />
            <view class="picker-arrow" @click="showWidthPicker = !showWidthPicker">
              <uni-icons type="bottom" size="12" color="#999"></uni-icons>
            </view>
            <view class="picker-dropdown" v-if="showWidthPicker">
              <view class="picker-option" v-for="(w, idx) in filteredWidths" :key="idx" @click="onWidthSelect(w)">
                {{ w }}
              </view>
              <view class="picker-option picker-option--create" v-if="formData.width && !widths.includes(formData.width)" @click="onWidthCreate">
                <uni-icons type="plus" size="14" color="#1296db"></uni-icons>
                <text class="create-text">添加"{{ formData.width }}"</text>
              </view>
            </view>
          </view>
        </view>
        <view class="form-item form-item--half">
          <text class="form-label">扁平比</text>
          <view class="input-picker">
            <input class="form-input" type="number" v-model="formData.ratio" placeholder="如 55" @focus="showRatioPicker = true" @input="onRatioInput" />
            <view class="picker-arrow" @click="showRatioPicker = !showRatioPicker">
              <uni-icons type="bottom" size="12" color="#999"></uni-icons>
            </view>
            <view class="picker-dropdown" v-if="showRatioPicker">
              <view class="picker-option" v-for="(r, idx) in filteredRatios" :key="idx" @click="onRatioSelect(r)">
                {{ r }}
              </view>
              <view class="picker-option picker-option--create" v-if="formData.ratio && !ratios.includes(formData.ratio)" @click="onRatioCreate">
                <uni-icons type="plus" size="14" color="#1296db"></uni-icons>
                <text class="create-text">添加"{{ formData.ratio }}"</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">尺寸</text>
        <view class="input-picker">
          <input class="form-input" v-model="formData.rim" placeholder="请输入或选择尺寸" @focus="showRimPicker = true" @input="onRimInput" />
          <view class="picker-arrow" @click="showRimPicker = !showRimPicker">
            <uni-icons type="bottom" size="12" color="#999"></uni-icons>
          </view>
          <view class="picker-dropdown" v-if="showRimPicker">
            <view class="picker-option" v-for="(rim, idx) in filteredRims" :key="idx" @click="onRimSelect(rim)">
              {{ rim }}
            </view>
            <view class="picker-option picker-option--create" v-if="formData.rim && !rims.includes(formData.rim)" @click="onRimCreate">
              <uni-icons type="plus" size="14" color="#1296db"></uni-icons>
              <text class="create-text">添加"{{ formData.rim }}"</text>
            </view>
          </view>
        </view>
      </view>

      <view class="form-item">
        <text class="form-label">价格</text>
        <input class="form-input" type="number" v-model="formData.price" placeholder="请输入价格" />
      </view>

      <view class="form-item">
        <text class="form-label">库存</text>
        <input class="form-input" type="number" v-model="formData.stock" placeholder="库存数量" />
      </view>

      <view class="form-item form-item--switch">
        <text class="form-label">设为特价</text>
        <switch :checked="formData.special" @change="(e) => formData.special = e.detail.value" color="#1296db" class="form-switch" />
      </view>

      <view class="form-item">
        <text class="form-label">商品图片</text>
        <view class="photo-upload" @click="chooseImage" v-if="!formData.img">
          <uni-icons type="plus" size="40" color="#ccc"></uni-icons>
          <text class="upload-text">点击上传</text>
        </view>
        <view class="photo-preview" v-else>
          <image class="preview-img" :src="formData.img" mode="aspectFill"></image>
          <view class="img-action-btns">
            <view class="img-zoom-btn" @click.stop="previewImage">
              <image class="zoom-icon" src="/static/icon-eye.svg" mode="aspectFit"></image>
            </view>
            <view class="img-delete-btn" @click="formData.img = ''">
              <text class="delete-text">×</text>
            </view>
          </view>
        </view>
      </view>
    </view>

    <view class="btn-wrapper btn-wrapper--row" v-if="!isAddMode">
      <button class="delete-btn" @click="deleteProduct">
        删除商品
      </button>
      <button class="submit-btn" :disabled="loading" @click="submitForm">
        <text v-if="!loading">保存修改</text>
        <text v-else>处理中...</text>
      </button>
    </view>
    <view class="btn-wrapper" v-else>
      <button class="submit-btn" :disabled="loading" @click="submitForm">
        <text v-if="!loading">添加商品</text>
        <text v-else>处理中...</text>
      </button>
    </view>
  </view>
</template>

<script>
import { request, getToken, UPLOAD_URL } from '@/utils/request.js'

export default {
  data() {
    return {
      loading: false,
      isAddMode: true,
      productId: null,
      formData: {
        name: '',
        brand: '',
        category: '',
        categoryName: '',
        width: '',
        ratio: '',
        rim: '',
        price: '',
        stock: '',
        special: false,
        img: '',
      },
      brands: [],
      categories: [],
      widths: [],
      ratios: [],
      rims: [],
      // 下拉选择器显示状态
      showBrandPicker: false,
      showCategoryPicker: false,
      showWidthPicker: false,
      showRatioPicker: false,
      showRimPicker: false,
    }
  },
  computed: {
    // 过滤后的下拉列表
    filteredBrands() {
      if (!this.formData.brand) return this.brands
      return this.brands.filter(b => b.toLowerCase().includes(this.formData.brand.toLowerCase()))
    },
    filteredCategories() {
      if (!this.formData.categoryName) return this.categories
      return this.categories.filter(c => c.name.toLowerCase().includes(this.formData.categoryName.toLowerCase()))
    },
    filteredWidths() {
      if (!this.formData.width) return this.widths
      return this.widths.filter(w => w.includes(this.formData.width))
    },
    filteredRatios() {
      if (!this.formData.ratio) return this.ratios
      return this.ratios.filter(r => r.includes(this.formData.ratio))
    },
    filteredRims() {
      if (!this.formData.rim) return this.rims
      return this.rims.filter(r => r.toLowerCase().includes(this.formData.rim.toLowerCase()))
    },
  },
  onLoad(options) {
    if (options.mode === 'add') {
      this.isAddMode = true
      uni.setNavigationBarTitle({ title: '添加商品' })
    } else if (options.mode === 'edit') {
      this.isAddMode = false
      uni.setNavigationBarTitle({ title: '编辑商品' })
      const data = JSON.parse(decodeURIComponent(options.data))
      this.formData = { ...data }
      // 确保分类字段为有效字符串
      if (!this.formData.categoryName || typeof this.formData.categoryName !== 'string') {
        this.formData.categoryName = ''
      }
      if (typeof this.formData.category !== 'string') {
        this.formData.category = String(this.formData.category)
      }
      this.productId = data.id
    }
    this.fetchFilters()
  },
  methods: {
    async fetchFilters() {
      try {
        const res = await request('/api/product/filters', {}, 'GET')
        if (res.code === 200 && res.data) {
          const data = res.data
          this.brands = data.brands || []
          this.categories = (data.categories || []).map((name, index) => ({ name, value: index }))
          this.widths = data.widths || []
          this.ratios = data.ratios || []
          this.rims = data.rims || []

          // 编辑模式：接口返回后补充分类名称
          if (!this.isAddMode && this.categories.length > 0) {
            const catValue = this.formData.category
            let matchedCat = null

            // 策略1: 按 category 值匹配分类名称
            if (catValue != null && catValue !== '') {
              matchedCat = this.categories.find(c => c.name === catValue)
            }
            // 策略2: 按 formData 中已有的 categoryName 匹配
            if (!matchedCat && this.formData.categoryName) {
              matchedCat = this.categories.find(c => c.name === this.formData.categoryName)
            }

            if (matchedCat) {
              this.formData.category = matchedCat.name
              this.formData.categoryName = matchedCat.name
            } else if (this.categories.length > 0) {
              // 兜底：取第一个分类
              this.formData.category = this.categories[0].name
              this.formData.categoryName = this.categories[0].name
            }
          }
        }
      } catch (e) {
        console.error('获取筛选参数失败', e)
      }
    },
    hideAllPickers() {
      this.showBrandPicker = false
      this.showCategoryPicker = false
      this.showWidthPicker = false
      this.showRatioPicker = false
      this.showRimPicker = false
    },
    onBrandSelect(brand) {
      this.formData.brand = brand
      this.showBrandPicker = false
    },
    onCategorySelect(cat) {
      this.formData.category = cat.name
      this.formData.categoryName = cat.name
      this.showCategoryPicker = false
    },
    onWidthSelect(w) {
      this.formData.width = w
      this.showWidthPicker = false
    },
    onRatioSelect(r) {
      this.formData.ratio = r
      this.showRatioPicker = false
    },
    onRimSelect(rim) {
      this.formData.rim = rim
      this.showRimPicker = false
    },
    // 输入时展开下拉
    onBrandInput() {
      this.showBrandPicker = true
    },
    onCategoryInput() {
      this.showCategoryPicker = true
    },
    onWidthInput() {
      this.showWidthPicker = true
    },
    onRatioInput() {
      this.showRatioPicker = true
    },
    onRimInput() {
      this.showRimPicker = true
    },
    // 创建新选项
    onBrandCreate() {
      if (this.formData.brand && !this.brands.includes(this.formData.brand)) {
        this.brands.push(this.formData.brand)
        this.showBrandPicker = false
        uni.showToast({ title: '已添加新品牌', icon: 'success' })
      }
    },
    onCategoryCreate() {
      if (this.formData.categoryName && !this.categories.some(c => c.name === this.formData.categoryName)) {
        const newValue = this.categories.length > 0 ? Math.max(...this.categories.map(c => c.value)) + 1 : 0
        this.categories.push({ name: this.formData.categoryName, value: newValue })
        // 新建分类时，category 存储分类名称字符串（非本地数字 index），以便后端识别
        this.formData.category = this.formData.categoryName
        this.showCategoryPicker = false
        uni.showToast({ title: '已添加新分类', icon: 'success' })
      }
    },
    onWidthCreate() {
      if (this.formData.width && !this.widths.includes(this.formData.width)) {
        this.widths.push(this.formData.width)
        this.widths.sort((a, b) => parseInt(a) - parseInt(b))
        this.showWidthPicker = false
        uni.showToast({ title: '已添加新胎宽', icon: 'success' })
      }
    },
    onRatioCreate() {
      if (this.formData.ratio && !this.ratios.includes(this.formData.ratio)) {
        this.ratios.push(this.formData.ratio)
        this.ratios.sort((a, b) => parseInt(a) - parseInt(b))
        this.showRatioPicker = false
        uni.showToast({ title: '已添加新扁平比', icon: 'success' })
      }
    },
    onRimCreate() {
      if (this.formData.rim && !this.rims.includes(this.formData.rim)) {
        this.rims.push(this.formData.rim)
        this.rims.sort((a, b) => parseFloat(a) - parseFloat(b))
        this.showRimPicker = false
        uni.showToast({ title: '已添加新尺寸', icon: 'success' })
      }
    },
    previewImage() {
      if (this.formData.img) {
        uni.previewImage({ urls: [this.formData.img], current: this.formData.img })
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
                this.formData.img = data.data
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
      })
    },
    validateForm() {
      if (!this.formData.name.trim()) {
        uni.showToast({ title: '请输入商品名称', icon: 'none' })
        return false
      }
      if (!this.formData.brand) {
        uni.showToast({ title: '请选择品牌', icon: 'none' })
        return false
      }
      if (!this.formData.width) {
        uni.showToast({ title: '请输入胎宽', icon: 'none' })
        return false
      }
      if (!this.formData.ratio) {
        uni.showToast({ title: '请输入扁平比', icon: 'none' })
        return false
      }
      if (!this.formData.rim) {
        uni.showToast({ title: '请选择尺寸', icon: 'none' })
        return false
      }
      if (!this.formData.price) {
        uni.showToast({ title: '请输入价格', icon: 'none' })
        return false
      }
      if (!this.formData.stock && this.formData.stock !== 0) {
        uni.showToast({ title: '请输入库存', icon: 'none' })
        return false
      }
      return true
    },
    async submitForm() {
      if (this.loading) return
      if (!this.validateForm()) return

      this.loading = true
      try {
        const rimValue = String(this.formData.rim).replace(/"/g, '')
        const params = {
          name: this.formData.name,
          brand: this.formData.brand,
          // 已有分类和新建分类统一传字符串
          category: String(this.formData.category),
          width: String(this.formData.width),
          ratio: String(this.formData.ratio),
          rim: rimValue,
          price: parseFloat(this.formData.price),
          special: !!this.formData.special,
          stock: parseInt(this.formData.stock),
          img: this.formData.img || null,
        }

        if (this.isAddMode) {
          await request('/api/product/add', params, 'POST')
          uni.showToast({ title: '添加成功', icon: 'success' })
        } else {
          await request(`/api/product/update/${this.productId}`, params, 'POST')
          uni.showToast({ title: '保存成功', icon: 'success' })
        }
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } catch (e) {
        uni.showToast({ title: e.message || '操作失败', icon: 'none' })
      } finally {
        this.loading = false
      }
    },
    async deleteProduct() {
      const res = await new Promise(resolve => {
        uni.showModal({
          title: '确认删除',
          content: '确定要删除该商品吗？此操作不可恢复',
          success: resolve,
        })
      })
      if (!res || !res.confirm) return

      try {
        await request(`/api/product/delete/${this.productId}`, {}, 'POST')
        uni.showToast({ title: '删除成功', icon: 'success' })
        setTimeout(() => {
          uni.navigateBack()
        }, 1500)
      } catch (e) {
        uni.showToast({ title: e.message || '删除失败', icon: 'none' })
      }
    },
  },
}
</script>

<style>
.container {
  min-height: 100vh;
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

.form-item--half {
  flex: 1;
}

.form-row {
  display: flex;
  gap: 24rpx;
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

.input-picker {
  position: relative;
}

.input-picker .form-input {
  padding-right: 60rpx;
}

.picker-arrow {
  position: absolute;
  right: 16rpx;
  top: 50%;
  transform: translateY(-50%);
  width: 40rpx;
  height: 40rpx;
  display: flex;
  align-items: center;
  justify-content: center;
}

.picker-dropdown {
  position: absolute;
  top: 88rpx;
  left: 0;
  right: 0;
  background: #fff;
  border-radius: 12rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.15);
  z-index: 100;
  max-height: 400rpx;
  overflow-y: auto;
}

.picker-option {
  padding: 24rpx;
  font-size: 28rpx;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
}

.picker-option:last-child {
  border-bottom: none;
}

.picker-option:active {
  background: #f5f5f5;
}

.picker-option--create {
  display: flex;
  align-items: center;
  gap: 12rpx;
  color: #1296db;
  border-top: 1rpx solid #e0e0e0;
  margin-top: 8rpx;
  padding-top: 20rpx;
}

.picker-option--create .create-text {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.picker-value {
  height: 80rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 28rpx;
  color: #333;
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.form-item--switch {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.form-item--switch .form-label {
  margin-bottom: 0;
}

.form-switch {
  transform: scale(0.8);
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

.img-delete-btn {
  width: 40rpx;
  height: 40rpx;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.img-action-btns {
  position: absolute;
  top: -12rpx;
  right: -12rpx;
  display: flex;
  gap: 12rpx;
}

.img-zoom-btn {
  width: 40rpx;
  height: 40rpx;
  background: rgba(18, 150, 219, 0.8);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.zoom-icon {
  width: 20rpx;
  height: 20rpx;
}

.delete-text {
  color: #fff;
  font-size: 24rpx;
  line-height: 1;
}

.btn-wrapper {
  padding: 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
}

.btn-wrapper--row {
  display: flex;
  gap: 24rpx;
}

.btn-wrapper--row .delete-btn,
.btn-wrapper--row .submit-btn {
  flex: 1;
}

.delete-btn {
  height: 88rpx;
  background: #fff;
  color: #e74c3c;
  font-size: 32rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2rpx solid #e74c3c;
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
