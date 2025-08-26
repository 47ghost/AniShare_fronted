<template>
  <div class="gallery">
    <!-- 搜索栏 -->
    <div class="search-bar">
      <n-card title="搜索" class="search-card">
        <n-space vertical>
          <!-- 关键字搜索 -->
          <div class="search-row">
            <span class="search-label">关键字：</span>
            <n-input 
              v-model:value="searchForm.keyword" 
              placeholder="请输入搜索关键字"
              class="search-input"
            />
          </div>
          
          <!-- 排序选择 -->
          <div class="search-row">
            <span class="search-label">排序：</span>
            <n-select 
              v-model:value="searchForm.sortBy" 
              :options="sortOptions"
              placeholder="请选择排序方式"
              class="search-select"
            />
          </div>
          
          <!-- 标签选择 -->
          <div class="search-row">
            <span class="search-label">标签：</span>
            <n-select 
              v-model:value="searchForm.tags" 
              :options="tagOptions"
              placeholder="请选择标签"
              multiple
              class="search-select"
            />
          </div>
          
          <!-- 搜索按钮 -->
          <div class="search-row">
            <n-button type="primary" @click="handleSearch" :loading="searching">
              搜索
            </n-button>
            <n-button @click="handleReset">
              重置
            </n-button>
          </div>
        </n-space>
      </n-card>
    </div>

    <!-- 图片展示区域 -->
    <div class="gallery-content">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading">
        <n-spin size="large" />
        <p>正在加载图片...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <n-alert title="服务器错误" type="error">
          服务器错误，无法加载图片
        </n-alert>
      </div>
      
      <!-- 图片网格 -->
      <div v-else class="image-grid">
        <div 
          v-for="image in images" 
          :key="image.id" 
          class="image-item"
          @click="openImageDetail(image)"
        >
          <div class="image-container">
            <img 
              :src="image.url" 
              :alt="`图片 ${image.id}`"
              class="image"
              @load="onImageLoad"
            />
            <div class="image-overlay">
              <div class="image-info">
                <span class="artist">{{ image.artist }}</span>
                <span class="like-count">❤ {{ image.likeCount }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- 分页 -->
      <div v-if="!loading && !error && totalPages > 1" class="pagination">
        <n-pagination
          v-model:page="currentPage"
          :page-count="totalPages"
          :page-sizes="[pageSize]"
          show-size-picker
          @update:page="handlePageChange"
        />
      </div>
    </div>

    <!-- 图片详情弹窗 -->
    <n-modal v-model:show="showImageDetail" preset="card" style="width: 90vw; max-width: 1200px;">
      <div class="image-detail">
        <div class="image-detail-left">
          <img 
            :src="selectedImage?.url" 
            :alt="`图片 ${selectedImage?.id}`"
            class="detail-image"
          />
        </div>
        <div class="image-detail-right">
          <h3>测试两个大字</h3>
          <p>右侧内容目前为固定测试内容，等待后端接口完成</p>
        </div>
      </div>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { NCard, NInput, NSelect, NButton, NSpace, NSpin, NAlert, NModal, NPagination } from 'naive-ui'
import request from '@/utils/request'
import { createDiscreteApi } from 'naive-ui'

const { message } = createDiscreteApi(['message'])

// 响应式数据
const loading = ref(false)
const searching = ref(false)
const error = ref(false)
const images = ref([])
const currentPage = ref(1)
const totalPages = ref(0)
const totalElements = ref(0)
const showImageDetail = ref(false)
const selectedImage = ref(null)

// 每页显示数量 - 根据5列布局和图片大小考虑，建议设置为20-25张
const pageSize = 20

// 搜索表单
const searchForm = reactive({
  keyword: '',
  sortBy: 'createdAt',
  tags: []
})

// 排序选项
const sortOptions = [
  { label: '上传时间', value: 'createdAt' },
  { label: '上传时间倒序', value: 'createdAtDesc' },
  { label: '点赞数', value: 'likeCount' }
]

// 标签选项（示例标签）
const tagOptions = [
  { label: '风景', value: 'landscape' },
  { label: '人物', value: 'portrait' },
  { label: '动物', value: 'animal' },
  { label: '建筑', value: 'architecture' },
  { label: '抽象', value: 'abstract' }
]

// 获取图片列表
const fetchImages = async (page = 0) => {
  try {
    loading.value = true
    error.value = false
    
    // 构建查询参数
    const params = {
      page: page,
      size: pageSize
    }
    
    // 添加搜索条件（目前搜索功能未实现，只传递基础参数）
    if (searchForm.keyword) {
      params.keyword = searchForm.keyword
    }
    if (searchForm.sortBy) {
      params.sortBy = searchForm.sortBy
    }
    if (searchForm.tags.length > 0) {
      params.tags = searchForm.tags.join(',')
    }
    
    const response = await request.get('/images/page', { params })
    const result = response.data
    
    if (result.code === 0) {
      images.value = result.data.content
      totalPages.value = result.data.page.totalPages
      totalElements.value = result.data.page.totalElements
      currentPage.value = result.data.page.number + 1
    } else {
      error.value = true
      message.error(result.message || '获取图片失败')
    }
  } catch (err) {
    console.error('获取图片失败:', err)
    error.value = true
    
    if (err.response) {
      if (err.response.status === 401) {
        message.error('权限不足，请重新登录')
      } else if (err.response.data && err.response.data.code !== undefined) {
        message.error(err.response.data.message || '获取图片失败')
      } else {
        message.error('网络错误，请稍后重试')
      }
    } else {
      message.error('网络错误，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  fetchImages(0)
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    sortBy: 'createdAt',
    tags: []
  })
  currentPage.value = 1
  fetchImages(0)
}

// 分页处理
const handlePageChange = (page) => {
  currentPage.value = page
  fetchImages(page - 1)
}

// 打开图片详情
const openImageDetail = (image) => {
  selectedImage.value = image
  showImageDetail.value = true
}

// 图片加载完成处理
const onImageLoad = () => {
  // 可以在这里添加图片加载完成的逻辑
}

// 组件挂载时获取数据
onMounted(() => {
  fetchImages(0)
})
</script>

<style scoped>
.gallery {
  min-height: calc(100vh - 70px);
  background: #f5f5f5;
  padding: 20px;
}

.search-bar {
  margin-bottom: 30px;
}

.search-card {
  background: white;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.search-label {
  min-width: 80px;
  font-weight: 500;
  color: #333;
}

.search-input {
  flex: 1;
  max-width: 300px;
}

.search-select {
  flex: 1;
  max-width: 300px;
}

.gallery-content {
  background: white;
  border-radius: 8px;
  padding: 20px;
  min-height: 400px;
}

.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #666;
}

.loading p {
  margin-top: 16px;
  font-size: 14px;
}

.error-state {
  margin-top: 20px;
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  margin-bottom: 30px;
}

.image-item {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.image-item:hover {
  transform: scale(1.02);
}

.image-container {
  position: relative;
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.image {
  width: 100%;
  height: auto;
  display: block;
  aspect-ratio: 4/3;
  object-fit: cover;
}

.image-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.7));
  padding: 12px;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.image-item:hover .image-overlay {
  opacity: 1;
}

.image-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: white;
  font-size: 12px;
}

.artist {
  font-weight: 500;
}

.like-count {
  display: flex;
  align-items: center;
  gap: 4px;
}

.pagination {
  display: flex;
  justify-content: center;
  margin-top: 30px;
}

.image-detail {
  display: flex;
  gap: 20px;
  height: 70vh;
}

.image-detail-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.detail-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  border-radius: 8px;
}

.image-detail-right {
  flex: 1;
  padding: 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #f8f9fa;
  border-radius: 8px;
}

.image-detail-right h3 {
  font-size: 24px;
  color: #333;
  margin-bottom: 16px;
}

.image-detail-right p {
  color: #666;
  text-align: center;
  line-height: 1.6;
}
</style> 