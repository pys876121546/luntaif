<template>
  <view class="container">
    <!-- 操作栏 -->
    <view class="action-bar" v-if="!batchAction">
      <button class="btn-add" @click="goToAdd">
        <uni-icons type="plus" size="14" color="#fff"></uni-icons>
        <text>添加商品</text>
      </button>
      <button class="btn-batch" @click="startBatchManage">批量管理</button>
      <button class="btn-batch-delete" @click="startBatchDelete">批量删除</button>
    </view>

    <!-- 搜索框 -->
    <view class="search-bar" v-if="!batchAction">
      <input class="search-input" v-model="searchKeyword" placeholder="搜索商品名称、规格" />
      <uni-icons v-if="searchKeyword" type="clear" size="16" color="#999" @click="searchKeyword = ''"></uni-icons>
    </view>

    <!-- 批量操作提示栏 -->
    <view class="batch-tip" v-if="batchAction">
      <text class="batch-tip-text">{{ batchAction === 'manage' ? '批量编辑模式' : '批量删除模式' }}</text>
      <text class="batch-tip-count">{{ batchAction === 'delete' ? selectedIndexes.length : changedCount }} 件已{{ batchAction === 'delete' ? '选' : '修改' }}</text>
    </view>

    <!-- 商品列表 -->
    <view class="product-list">
      <view
        class="product-item"
        :class="{
          'product-item--special': isEdited(index) ? editedItems[index].special : item.special,
          'product-item--selected': batchAction === 'delete' && selectedIndexes.includes(index)
        }"
        v-for="(item, index) in filteredProducts"
        :key="index"
      >
        <!-- 复选框（批量删除模式） -->
        <view class="checkbox" v-if="batchAction === 'delete'" @click="toggleSelect(index)">
          <view class="checkbox-inner" :class="{ checked: selectedIndexes.includes(index) }">
            <uni-icons v-if="selectedIndexes.includes(index)" type="checkmark" size="12" color="#fff"></uni-icons>
          </view>
        </view>
        <view class="checkbox-placeholder" v-else-if="batchAction === 'manage'"></view>

        <!-- 商品内容 -->
        <view class="product-info" @click="handleItemClick(item, index)">
            <text class="product-name">{{ item.name }}</text>
            <text class="product-spec">{{ item.width }}/{{ item.ratio }}R{{ item.rim.replace('"', '') }}</text>
            <view class="price-row">
              <text class="product-price">
                ¥{{ batchAction === 'manage' && isEdited(index) ? editedItems[index].price : item.price }}
              </text>
              <text class="product-special-tag" v-if="(batchAction === 'manage' && isEdited(index) ? editedItems[index].special : item.special)">特价</text>
            </view>
            <text class="stock-text">
              库存: {{ batchAction === 'manage' && isEdited(index) ? editedItems[index].stock : item.stock }}
            </text>
        </view>

        <!-- 编辑区域（批量管理模式） -->
        <view class="edit-area" v-if="batchAction === 'manage'">
          <view class="edit-row">
            <text class="edit-label">价格</text>
            <input class="edit-input" type="number" v-model="editedItems[index].price" />
          </view>
          <view class="edit-row">
            <text class="edit-label">库存</text>
            <input class="edit-input" type="number" v-model="editedItems[index].stock" />
          </view>
          <view class="edit-row">
            <text class="edit-label">特价</text>
            <switch
              :checked="editedItems[index].special"
              @change="(e) => editedItems[index].special = e.detail.value"
              color="#1296db"
              class="edit-switch"
            />
          </view>
        </view>
      </view>
    </view>

    <!-- 底部操作栏 -->
    <view class="bottom-bar" v-if="batchAction">
      <button class="btn-cancel-action" @click="cancelBatchAction">取消</button>
      <button
        v-if="batchAction === 'manage'"
        class="btn-confirm-action"
        :class="{ 'btn-confirm-action--disabled': changedCount === 0 }"
        :disabled="changedCount === 0"
        @click="confirmBatchAction"
      >确定</button>
      <button v-else class="btn-confirm-action" @click="confirmBatchAction">确定</button>
    </view>

    <!-- 确认弹窗 -->
    <view class="modal-mask" v-if="showModal" @click="showModal = false">
      <view class="modal-content" @click.stop>
        <view class="modal-title">{{ modalTitle }}</view>
        <view class="modal-body">
          <view v-if="modalChanges.length === 0" class="no-change">暂无修改内容</view>
          <view v-for="(change, idx) in modalChanges" :key="idx" class="change-item">
            <text class="change-name">{{ change.name }}</text>
            <view v-for="(field, fidx) in change.fields" :key="fidx" class="change-field">
              {{ field.label }}: {{ field.oldValue }} → {{ field.newValue }}
            </view>
          </view>
        </view>
        <view class="modal-footer">
          <button class="btn-cancel" @click="showModal = false">取消</button>
          <button class="btn-confirm" @click="handleModalConfirm">确定</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { request, formatRim } from '@/utils/request.js'

export default {
  data() {
    return {
      products: [],
      searchKeyword: '',
      batchAction: '', // '' | 'manage' | 'delete'
      selectedIndexes: [],
      editedItems: {},
      showModal: false,
      modalTitle: '',
      modalChanges: [],
    }
  },
  computed: {
    filteredProducts() {
      if (!this.searchKeyword) return this.products
      const keyword = this.searchKeyword.toLowerCase()
      return this.products.filter(item => {
        const name = item.name.toLowerCase()
        const spec = `${item.width}/${item.ratio}R${item.rim}`.toLowerCase()
        return name.includes(keyword) || spec.includes(keyword)
      })
    },
    changedCount() {
      let count = 0
      for (const index in this.editedItems) {
        const i = parseInt(index)
        const original = this.products[i]
        const edited = this.editedItems[index]
        if (String(original.price) !== String(edited.price) ||
            String(original.stock) !== String(edited.stock) ||
            !!(original.special) !== !!edited.special) {
          count++
        }
      }
      return count
    },
  },
  onLoad() {
    this.fetchProducts()
  },
  onShow() {
    // 每次进入页面刷新商品列表
    this.fetchProducts()
  },
  methods: {
    async fetchProducts() {
      try {
        const res = await request('/api/product/list')
        // 处理返回数据，rim 格式化
        this.products = (res.data || []).map(item => ({
          ...item,
          rim: formatRim(item.rim),
        }))
      } catch (e) {
        uni.showToast({ title: '获取商品失败', icon: 'none' })
      }
    },
    goToAdd() {
      uni.navigateTo({ url: '/pages/product/edit?mode=add' })
    },
    goToEdit(item, index) {
      uni.navigateTo({ url: `/pages/product/edit?mode=edit&index=${index}&data=${encodeURIComponent(JSON.stringify(item))}` })
    },
    startBatchManage() {
      this.batchAction = 'manage'
      this.editedItems = {}
      this.products.forEach((item, index) => {
        this.editedItems[index] = {
          price: item.price,
          stock: item.stock,
          special: item.special || false,
        }
      })
    },
    startBatchDelete() {
      this.batchAction = 'delete'
      this.selectedIndexes = []
    },
    isEdited(index) {
      return !!this.editedItems[index]
    },
    toggleSelect(index) {
      const idx = this.selectedIndexes.indexOf(index)
      if (idx > -1) {
        this.selectedIndexes.splice(idx, 1)
      } else {
        this.selectedIndexes.push(index)
      }
    },
    handleItemClick(item, index) {
      if (this.batchAction === 'delete') {
        // 批量删除模式下点击切换选中状态
        this.toggleSelect(index)
      } else if (!this.batchAction) {
        // 非批量模式下进入编辑页面
        this.goToEdit(item, index)
      }
    },
    goToEdit(item, index) {
      uni.navigateTo({
        url: `/pages/product/edit?mode=edit&index=${index}&data=${encodeURIComponent(JSON.stringify(item))}`
      })
    },
    cancelBatchAction() {
      this.batchAction = ''
      this.selectedIndexes = []
      this.editedItems = {}
    },
    getChanges() {
      const changes = []
      for (const index in this.editedItems) {
        const i = parseInt(index)
        const original = this.products[i]
        const edited = this.editedItems[index]
        const fields = []

        if (String(original.price) !== String(edited.price)) {
          fields.push({ label: '价格', oldValue: original.price, newValue: edited.price })
        }
        if (String(original.stock) !== String(edited.stock)) {
          fields.push({ label: '库存', oldValue: original.stock, newValue: edited.stock })
        }
        if (!!(original.special) !== !!edited.special) {
          fields.push({ label: '特价', oldValue: original.special ? '开启' : '关闭', newValue: edited.special ? '开启' : '关闭' })
        }

        if (fields.length > 0) {
          changes.push({ name: original.name, fields })
        }
      }
      return changes
    },
    confirmBatchAction() {
      if (this.batchAction === 'delete') {
        if (this.selectedIndexes.length === 0) {
          uni.showToast({ title: '请先选择商品', icon: 'none' })
          return
        }
        uni.showModal({
          title: '确认删除',
          content: `确定删除选中的 ${this.selectedIndexes.length} 件商品？`,
          success: async (res) => {
            if (res.confirm) {
                const ids = this.selectedIndexes.map(i => this.products[i].id)
              try {
                await request('/api/product/delete/batch', ids, 'POST')
                uni.showToast({ title: '删除成功', icon: 'success' })
                this.fetchProducts()
              } catch (e) {}
              this.batchAction = ''
              this.selectedIndexes = []
            }
          }
        })
      } else if (this.batchAction === 'manage') {
        if (this.changedCount === 0) return
        const changes = this.getChanges()
        if (changes.length === 0) {
          uni.showToast({ title: '暂无修改内容', icon: 'none' })
          return
        }
        this.modalTitle = '确认以下修改？'
        this.modalChanges = changes
        this.showModal = true
      }
    },
    async handleModalConfirm() {
      this.showModal = false
      // 收集每个已修改商品的独立变更
      const params = []

      for (const index in this.editedItems) {
        const i = parseInt(index)
        const original = this.products[i]
        const edited = this.editedItems[index]
        const item = { id: original.id }

        if (String(original.price) !== String(edited.price)) {
          item.price = parseFloat(edited.price)
        }
        if (String(original.stock) !== String(edited.stock)) {
          item.stock = parseInt(edited.stock)
        }
        if (!!(original.special) !== !!edited.special) {
          item.special = !!edited.special
        }

        // 至少有一个字段变化才加入数组（排除未修改的）
        if (Object.keys(item).length > 1) {
          params.push(item)
        }
      }

      try {
        await request('/api/product/update/batch', params, 'POST')
        uni.showToast({ title: '修改成功', icon: 'success' })
        this.fetchProducts()
      } catch (e) {
        uni.showToast({ title: '修改失败', icon: 'none' })
      }
      this.batchAction = ''
      this.editedItems = {}
    },
    confirmDelete(item, index) {
      uni.showModal({
        title: '确认删除？',
        content: `确定删除商品「${item.name}」？`,
        success: async (res) => {
          if (res.confirm) {
            try {
              await request('/api/product/delete', { index }, 'POST')
              this.products.splice(index, 1)
              uni.showToast({ title: '删除成功', icon: 'success' })
            } catch (e) {
              uni.showToast({ title: '删除失败', icon: 'none' })
            }
          }
        }
      })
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

.action-bar {
  display: flex;
  gap: 20rpx;
  padding: 24rpx;
  background: #fff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.btn-add, .btn-batch, .btn-batch-delete {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 0;
  font-size: 26rpx;
  font-weight: 500;
  border: none;
  border-radius: 50rpx;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-add {
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(34, 197, 94, 0.3);
}

.btn-batch {
  background: #f0f0f0;
  color: #333;
}

.btn-batch-delete {
  background: #f0f0f0;
  color: #ff4d4f;
}

.search-bar {
  display: flex;
  align-items: center;
  padding: 16rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #f0f0f0;
}

.search-input {
  flex: 1;
  height: 64rpx;
  padding: 0 24rpx;
  background: #f5f5f5;
  border-radius: 32rpx;
  font-size: 28rpx;
}

.batch-tip {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 24rpx;
  background: #e6f4ff;
}

.batch-tip-text {
  font-size: 28rpx;
  color: #1296db;
  font-weight: bold;
}

.batch-tip-count {
  font-size: 26rpx;
  color: #1296db;
}

.product-list {
  padding: 24rpx;
  padding-bottom: 180rpx;
}

.product-item {
  display: flex;
  align-items: stretch;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
  padding: 20rpx;
}

.product-item--special {
  border: 2rpx solid #ff4d4f;
}

.product-item--selected {
  background: #e6f4ff;
}

.checkbox {
  display: flex;
  align-items: center;
  padding-right: 16rpx;
}

.checkbox-inner {
  width: 40rpx;
  height: 40rpx;
  border: 2rpx solid #ddd;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.checkbox-inner.checked {
  background: #1296db;
  border-color: #1296db;
}

.checkbox-placeholder {
  width: 40rpx;
  margin-right: 12rpx;
}

.product-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-width: 0;
}

.product-name {
  font-size: 26rpx;
  color: #333;
  font-weight: bold;
  word-break: break-all;
  line-height: 1.3;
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

.product-price {
  font-size: 32rpx;
  color: #ff4d4f;
  font-weight: bold;
}

.product-origin-price {
  font-size: 24rpx;
  color: #999;
  text-decoration: line-through;
}

.product-special-tag {
  font-size: 20rpx;
  color: #fff;
  background: #ff4d4f;
  padding: 2rpx 8rpx;
  border-radius: 4rpx;
}

.stock-text {
  font-size: 24rpx;
  color: #666;
}

.edit-area {
  flex: 1;
  padding-left: 16rpx;
  border-left: 1rpx solid #f0f0f0;
  margin-left: 12rpx;
  min-width: 0;
}

.edit-row {
  display: flex;
  align-items: center;
  margin-bottom: 12rpx;
}

.edit-row:last-child {
  margin-bottom: 0;
}

.edit-label {
  width: 60rpx;
  font-size: 22rpx;
  color: #666;
  flex-shrink: 0;
}

.edit-input {
  flex: 1;
  height: 52rpx;
  padding: 0 8rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 22rpx;
  min-width: 0;
}

.edit-switch {
  transform: scale(0.7);
}

.bottom-bar {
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

.btn-cancel-action, .btn-confirm-action {
  flex: 1;
  padding: 20rpx 0;
  font-size: 28rpx;
  font-weight: 500;
  border: none;
  border-radius: 50rpx;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-cancel-action {
  background: #f5f5f5;
  color: #666;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.btn-confirm-action {
  background: linear-gradient(135deg, #4ade80 0%, #22c55e 100%);
  color: #fff;
  box-shadow: 0 4rpx 12rpx rgba(34, 197, 94, 0.3);
}

.btn-confirm-action--disabled {
  background: #ccc;
  color: #999;
  box-shadow: none;
}

.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  width: 600rpx;
  max-height: 800rpx;
  background: #fff;
  border-radius: 16rpx;
  overflow: hidden;
}

.modal-title {
  padding: 32rpx;
  font-size: 32rpx;
  font-weight: bold;
  text-align: center;
  border-bottom: 1rpx solid #f0f0f0;
}

.modal-body {
  max-height: 500rpx;
  overflow-y: auto;
  padding: 24rpx;
}

.no-change {
  text-align: center;
  color: #999;
  font-size: 28rpx;
  padding: 32rpx 0;
}

.change-item {
  margin-bottom: 24rpx;
}

.change-item:last-child {
  margin-bottom: 0;
}

.change-name {
  font-size: 28rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.change-field {
  font-size: 26rpx;
  color: #666;
  padding-left: 24rpx;
}

.modal-footer {
  display: flex;
  border-top: 1rpx solid #f0f0f0;
}

.btn-cancel, .btn-confirm {
  flex: 1;
  padding: 32rpx;
  font-size: 32rpx;
  border: none;
  border-radius: 0;
  background: #fff;
}

.btn-cancel {
  color: #666;
  border-right: 1rpx solid #f0f0f0;
}

.btn-confirm {
  color: #1296db;
}
</style>
