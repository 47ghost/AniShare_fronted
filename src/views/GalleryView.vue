<template>
  <div class="gallery">
         <!-- 搜索栏 -->
     <div class="search-bar">
       <n-card title="搜索" class="search-card">
         <n-space vertical size="small">
           <n-space :size="30" align="center" wrap-item>
             <!-- 关键字搜索 -->
             <div class="search-section">
               <n-space :size="10" align="center">
                 <span class="search-label">关键字</span>
                 <n-input 
                   v-model:value="searchForm.keyword" 
                   placeholder="请输入搜索关键字"
                   class="search-input"
                 />
               </n-space>
             </div>
             
             <!-- 排序选择 -->
             <div class="search-section">
               <n-space :size="10" align="center">
                 <span class="search-label">排序</span>
                 <n-select 
                   v-model:value="searchForm.sortBy" 
                   :options="sortOptions"
                   placeholder="请选择排序方式"
                   class="search-select"
                 />
               </n-space>
             </div>
             
             <!-- 标签输入 -->
             <div class="search-section">
               <n-space :size="10" align="center">
                 <span class="search-label">标签</span>
                 <div class="tag-input-container">
                   <n-input 
                     v-model:value="newTag"
                     placeholder="输入标签后按回车添加"
                     class="tag-input"
                     @keyup.enter="addTag"
                     maxlength="30"
                   />
                   <n-button size="small" @click="addTag" :disabled="!newTag.trim()">
                     添加
                   </n-button>
                 </div>
               </n-space>
             </div>
           
             <!-- 搜索按钮 -->
             <div class="search-section">
               <n-space :size="6">
                 <n-button type="primary" @click="handleSearch" :loading="searching">
                   搜索
                 </n-button>
                 <n-button @click="handleReset">
                   重置
                 </n-button>
               </n-space>
             </div>
           </n-space>
         </n-space>
         
         <!-- 已添加的标签展示 -->
         <div v-if="searchForm.tags.length > 0" class="tags-display">
           <span class="tags-label">已添加标签：</span>
           <div class="tags-list">
             <n-tag 
               v-for="(tag, index) in searchForm.tags" 
               :key="index"
               closable
               @close="removeTag(index)"
               class="tag-item"
             >
               {{ tag }}
             </n-tag>
           </div>
         </div>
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
              :src="getImageSrc(image)" 
              :alt="`图片 ${image.id}`"
              class="image"
              @load="onImageLoad"
              @error="handleImageError($event, image)"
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
       <div v-if="!loading && !error && totalPages > 0" class="pagination">
         <n-pagination 
           v-model:page="currentPage" 
           :page-count="totalPages" 
           show-quick-jumper
           @update:page="handlePageChange"
         >
           <template #goto>
             跳转到
           </template>
         </n-pagination>
       </div>
    </div>

    <!-- 图片详情弹窗 -->
    <n-modal v-model:show="showImageDetail" preset="card" style="width: 90vw; max-width: 1200px;">
      <div class="image-detail">
        <div class="image-detail-left">
          <img 
            :src="getImageSrc(selectedImage)" 
            :alt="`图片 ${selectedImage?.id}`"
            class="detail-image"
            @error="handleDetailImageError($event, selectedImage)"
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
import { ref, onMounted, reactive, onUnmounted } from 'vue'
import { NCard, NInput, NSelect, NButton, NSpace, NSpin, NAlert, NModal, NPagination, NTag } from 'naive-ui'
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

// 图片代理状态跟踪
const imageProxyAttempts = ref(new Map()) // 跟踪每张图片是否已经尝试过代理
const imageProxyUrls = ref(new Map())     // 存储每张图片的代理URL

// 每页显示数量 - 固定为25张
const pageSize = 25

// 新标签输入
const newTag = ref('')

// 搜索表单
const searchForm = reactive({
  keyword: '',
  sortBy: 'createdAt_desc',
  tags: []
})

// 排序选项
const sortOptions = [
  { label: '最新上传', value: 'createdAt_desc' },
  { label: '最早上传', value: 'createdAt_asc' },
  { label: '最多点赞', value: 'likeCount_desc' }
]

// 标签选项已移除，改为用户自定义输入

// 获取图片列表
const fetchImages = async (page = 0) => {
  try {
    loading.value = true
    error.value = false
    
    // 判断是否需要使用搜索API
    const hasSearchCriteria = searchForm.keyword || searchForm.tags.length > 0
    
    if (hasSearchCriteria) {
      // 使用搜索API
      await fetchImagesBySearch(page)
    } else {
      // 使用默认加载API
      await fetchImagesByDefault(page)
    }
  } catch (err) {
    console.error('获取图片失败:', err)
    console.error('错误详情:', {
      message: err.message,
      response: err.response,
      status: err.response?.status,
      data: err.response?.data
    })
    error.value = true
    
    if (err.response) {
      if (err.response.status === 401) {
        message.error('权限不足，请重新登录')
      } else if (err.response.status === 404) {
        message.error('API接口不存在，请检查路径配置')
      } else if (err.response.status === 500) {
        message.error('服务器内部错误，请稍后重试')
      } else if (err.response.data && err.response.data.code !== undefined) {
        message.error(err.response.data.message || '获取图片失败')
      } else {
        message.error(`网络错误 (${err.response.status})，请稍后重试`)
      }
    } else if (err.code === 'ECONNABORTED') {
      message.error('请求超时，请检查网络连接')
    } else {
      message.error('网络错误，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 默认加载图片（无搜索条件时使用）
const fetchImagesByDefault = async (page = 0) => {
  const params = {
    page: page,
    size: pageSize,
    sortBy: searchForm.sortBy
  }
  
  const response = await request.get('/images/defaultload', { params })
  const result = response.data
  
  console.log('默认加载API响应:', result)
  
  if (result.code === 0) {
    if (result.data && result.data.content) {
      // 使用分页结构
      images.value = result.data.content
      console.log('默认加载成功，图片数量:', result.data.content.length)
      
      if (result.data.page) {
        totalPages.value = result.data.page.totalPages || 1
        totalElements.value = result.data.page.totalElements || 0
        currentPage.value = (result.data.page.number || 0) + 1
      } else {
        totalPages.value = 1
        totalElements.value = result.data.content.length
        currentPage.value = 1
      }
    } else if (result.data && Array.isArray(result.data)) {
      // 兼容旧版本：后端直接返回图片数组
      images.value = result.data
      console.log('默认加载成功（旧格式），图片数量:', result.data.length)
      
      // 设置分页信息
      totalPages.value = 1
      totalElements.value = result.data.length
      currentPage.value = 1
    } else {
      images.value = []
      totalPages.value = 1
      totalElements.value = 0
      currentPage.value = 1
      console.warn('默认加载未找到图片数据')
    }
  } else {
    error.value = true
    message.error(result.message || '默认加载失败')
  }
}

// 搜索图片（有搜索条件时使用）
const fetchImagesBySearch = async (page = 0) => {
  const searchRequest = {
    keywords: searchForm.keyword || '',
    tags: searchForm.tags,
    sortBy: searchForm.sortBy,
    page: page,
    size: pageSize
  }
  
  console.log('搜索请求参数:', searchRequest)
  
  const response = await request.post('/images/search', searchRequest)
  const result = response.data
  
  console.log('搜索API响应:', result)
  
  if (result.code === 0) {
    if (result.data && result.data.content) {
      // 使用分页结构
      images.value = result.data.content
      console.log('搜索成功，图片数量:', result.data.content.length)
      
      if (result.data.page) {
        totalPages.value = result.data.page.totalPages || 1
        totalElements.value = result.data.page.totalElements || 0
        currentPage.value = (result.data.page.number || 0) + 1
      } else {
        totalPages.value = 1
        totalElements.value = result.data.content.length
        currentPage.value = 1
      }
    } else {
      images.value = []
      totalPages.value = 1
      totalElements.value = 0
      currentPage.value = 1
      console.warn('搜索未找到图片数据')
    }
  } else {
    error.value = true
    message.error(result.message || '搜索失败')
  }
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  // 如果没有搜索关键字且没有标签，显示顶部提示
  if (!searchForm.keyword && searchForm.tags.length === 0) {
    message.info("您未添加任何标签或关键字，将显示所有图片")
  }
  fetchImages(0)
}

// 添加标签
const addTag = () => {
  const tag = newTag.value.trim()
  if (tag && searchForm.tags.length < 15) {
    if (!searchForm.tags.includes(tag)) {
      searchForm.tags.push(tag)
      newTag.value = ''
    } else {
      message.warning('标签已存在')
    }
  } else if (searchForm.tags.length >= 15) {
    message.warning('标签数量已达上限（15个）')
  }
}

// 移除标签
const removeTag = (index) => {
  searchForm.tags.splice(index, 1)
}

// 重置搜索
const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    sortBy: 'createdAt_desc',
    tags: []
  })
  newTag.value = ''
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

// 获取图片显示的src
const getImageSrc = (image) => {
  if (!image) return ''
  
  // 如果已经有代理URL，使用代理URL
  if (imageProxyUrls.value.has(image.id)) {
    return imageProxyUrls.value.get(image.id)
  }
  
  // 否则使用原始URL
  return image.url
}

// 图片加载错误处理 - 只有在原始图片加载失败且未尝试代理时才使用代理
const handleImageError = async (event, image) => {
  if (!image || !image.url) return
  
  const imageId = image.id
  
  // 检查是否已经尝试过代理
  if (imageProxyAttempts.value.has(imageId)) {
    // 已经尝试过代理了，不做任何处理，保持图片原始状态
    console.log(`图片 ${imageId} 代理加载也失败了，保持原始状态`)
    return
  }
  
  // 标记为已尝试代理
  imageProxyAttempts.value.set(imageId, true)
  
  console.log(`图片 ${imageId} 原始URL加载失败，尝试使用代理`)
  
  try {
    // 通过request.js发送代理请求（携带认证头）
    const response = await request.get('/images/proxy', {
      params: { url: image.url },
      responseType: 'blob' // 重要：指定响应类型为blob
    })
    
    // 创建blob URL
    const blobUrl = URL.createObjectURL(response.data)
    imageProxyUrls.value.set(imageId, blobUrl)
    
    console.log(`图片 ${imageId} 代理请求成功，生成blob URL`)
    
    // 更新图片src
    event.target.src = blobUrl
    
  } catch (error) {
    console.warn(`图片 ${imageId} 代理请求失败:`, error)
    // 代理失败时不做任何处理，保持原始状态
  }
}

// 详情图片加载错误处理
const handleDetailImageError = async (event, image) => {
  if (!image || !image.url) return
  
  const imageId = image.id
  
  // 检查是否已经尝试过代理
  if (imageProxyAttempts.value.has(imageId)) {
    // 已经尝试过代理了，不做任何处理，保持图片原始状态
    console.log(`详情图片 ${imageId} 代理加载也失败了，保持原始状态`)
    return
  }
  
  // 标记为已尝试代理
  imageProxyAttempts.value.set(imageId, true)
  
  console.log(`详情图片 ${imageId} 原始URL加载失败，尝试使用代理`)
  
  try {
    // 通过request.js发送代理请求（携带认证头）
    const response = await request.get('/images/proxy', {
      params: { url: image.url },
      responseType: 'blob' // 重要：指定响应类型为blob
    })
    
    // 创建blob URL
    const blobUrl = URL.createObjectURL(response.data)
    imageProxyUrls.value.set(imageId, blobUrl)
    
    console.log(`详情图片 ${imageId} 代理请求成功，生成blob URL`)
    
    // 更新图片src
    event.target.src = blobUrl
    
  } catch (error) {
    console.warn(`详情图片 ${imageId} 代理请求失败:`, error)
    // 代理失败时不做任何处理，保持原始状态
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchImages(0)
})

// 组件卸载时清理blob URL
onUnmounted(() => {
  // 清理所有blob URL，避免内存泄漏
  imageProxyUrls.value.forEach((blobUrl, imageId) => {
    if (blobUrl.startsWith('blob:')) {
      URL.revokeObjectURL(blobUrl)
    }
  })
  imageProxyUrls.value.clear()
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

.search-section {
  display: flex;
  align-items: center;
}

.search-label {
  font-weight: 500;
  color: #333;
  white-space: nowrap;
  font-size: 16px;
  min-width: 50px;
}

.search-input {
  width: 270px;
}

.search-select {
  width: 180px;
}

.tag-input-container {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tag-input {
  width: 225px;
}

.tags-display {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.tags-label {
  font-weight: 500;
  color: #333;
  margin-right: 12px;
  font-size: 16px;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
}

.tag-item {
  margin: 0;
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