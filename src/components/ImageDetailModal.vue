<template>
  <!-- 图片详情弹窗 -->
  <n-modal v-model:show="showModal" preset="card" style="width: 90vw; max-width: 1200px;">
    <div class="image-detail">
      <div class="image-detail-left">
        <div class="image-container">
          <img 
            :src="imageData?.url" 
            :alt="`图片 ${imageData?.id}`"
            class="detail-image"
          />
          <!-- 放大镜图标 -->
          <div class="magnifier-icon" @click="openFullscreen">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2"/>
              <path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2"/>
            </svg>
          </div>
        </div>
      </div>
      <div class="image-detail-right">
        <div v-if="loading" class="loading-container">
          <n-spin size="medium" />
          <p>加载中...</p>
        </div>
        
        <div v-else-if="detailData" class="detail-content">
          <!-- 图片ID -->
          <div class="info-item">
            <span class="label">图片ID:</span>
            <span class="value">{{ detailData.id }}</span>
          </div>
          
          <!-- 上传者 -->
          <div class="info-item">
            <span class="label">上传者:</span>
            <span class="value">{{ detailData.uploaderUsername }}</span>
          </div>
          
          <!-- 作者 -->
          <div class="info-item">
            <span class="label">画师:</span>
            <span class="value">{{ detailData.artist }}</span>
          </div>
          
          <!-- 标签 -->
          <div class="info-item">
            <span class="label">标签:</span>
            <div class="tags-container">
              <n-tag 
                v-for="tag in detailData.tags" 
                :key="tag" 
                type="primary"
                size="medium"
                round
              >
                {{ tag }}
              </n-tag>
            </div>
          </div>
          
          <!-- 点赞数 -->
          <div class="info-item">
            <span class="label">点赞数:</span>
            <span class="value">{{ likeCount }}</span>
          </div>
          
          <!-- 上传时间 -->
          <div class="info-item">
            <span class="label">上传时间:</span>
            <span class="value">{{ formatDate(detailData.createdAt) }}</span>
          </div>
          
          <!-- 功能按钮 -->
          <div class="action-buttons">
            <n-button 
              @click="toggleLike" 
              :type="isLiked ? 'error' : 'default'"
              :loading="likeLoading"
              :disabled="likeLoading"
              size="large"
              round
            >
              <template #icon>
                <n-icon>
                  <Heart v-if="isLiked" />
                  <HeartOutline v-else />
                </n-icon>
              </template>
              {{ isLiked ? '已点赞' : '点赞' }}
            </n-button>
            
            <n-button 
              @click="downloadImage" 
              type="primary"
              size="large"
              round
            >
              <template #icon>
                <n-icon>
                  <Download />
                </n-icon>
              </template>
              下载
            </n-button>
          </div>
        </div>
        
        <div v-else class="error-container">
          <p>加载失败，请重试</p>
        </div>
      </div>
    </div>
  </n-modal>

  <!-- 全屏图片展示 -->
  <div v-if="showFullscreen" class="fullscreen-overlay" @click="closeFullscreen">
    <!-- 关闭按钮 -->
    <div class="close-button" @click="closeFullscreen">
      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    </div>
    <img 
      :src="imageData?.url" 
      :alt="`图片 ${imageData?.id}`"
      class="fullscreen-image"
      @click.stop
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { NModal, NButton, NTag, NIcon, NSpin, useMessage } from 'naive-ui'
import { HeartOutline, Heart, Download } from '@vicons/ionicons5'
import request from '@/utils/request.js'

// 定义props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  imageData: {
    type: Object,
    default: null
  }
})

// 定义emits
const emit = defineEmits(['update:show'])

// 全屏显示状态
const showFullscreen = ref(false)
// 详细图片数据
const detailData = ref(null)
// 加载状态
const loading = ref(false)
// 点赞按钮加载状态
const likeLoading = ref(false)
// 点赞状态
const isLiked = ref(false)
// 点赞数
const likeCount = ref(0)

// Message组件
const message = useMessage()

// 计算属性，用于双向绑定
const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
})

// 监听弹窗显示状态，获取详细数据
watch(() => props.show, (newVal) => {
  if (newVal && props.imageData?.id) {
    fetchImageDetail(props.imageData.id)
  }
})

// 获取图片详细信息
const fetchImageDetail = async (imageId) => {
  try {
    loading.value = true
    const response = await request.get(`/images/${imageId}`)
    
    if (response.data.code === 0) {
      detailData.value = response.data.data
      // 根据后端返回的 likedByMe 字段设置点赞状态
      isLiked.value = response.data.data.likedByMe || false
      likeCount.value = response.data.data.likeCount || 0
    } else {
      message.error(`服务器错误：${response.data.message}`)
    }
  } catch (error) {
    if (error.response?.data?.message) {
      message.error(`服务器错误：${error.response.data.message}`)
    } else {
      message.error('服务器错误：网络请求失败')
    }
  } finally {
    loading.value = false
  }
}

// 切换点赞状态
const toggleLike = async () => {
  if (!detailData.value?.id || likeLoading.value) return
  
  try {
    likeLoading.value = true
    const response = await request.post(`/images/like/${detailData.value.id}`)
    
    if (response.data.code === 0) {
      // 根据后端返回的布尔值更新点赞状态
      const newLikedState = response.data.data
      const wasLiked = isLiked.value
      
      // 更新点赞状态
      isLiked.value = newLikedState
      
      // 更新点赞数量
      if (newLikedState && !wasLiked) {
        // 从未点赞到点赞
        likeCount.value += 1
      } else if (!newLikedState && wasLiked) {
        // 从点赞到取消点赞
        likeCount.value -= 1
      }
    } else {
      message.error(`服务器错误：${response.data.message}`)
    }
  } catch (error) {
    if (error.response?.data?.message) {
      message.error(`服务器错误：${error.response.data.message}`)
    } else {
      message.error('服务器错误：网络请求失败')
    }
  } finally {
    likeLoading.value = false
  }
}

// 下载图片
const downloadImage = () => {
  if (detailData.value?.url) {
    const link = document.createElement('a')
    link.href = detailData.value.url
    link.download = `image_${detailData.value.id}.jpg`
    link.target = '_blank'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }
}

// 格式化时间
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 打开全屏显示
const openFullscreen = () => {
  showFullscreen.value = true
}

// 关闭全屏显示
const closeFullscreen = () => {
  showFullscreen.value = false
}
</script>

<style scoped>
.image-detail {
  display: flex;
  gap: 20px;
  height: 70vh;
  min-height: 400px;
  max-height: 80vh;
}

.image-detail-left {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 0;
}

.image-container {
  position: relative;
  display: inline-block;
  max-width: 100%;
  max-height: 100%;
}

.detail-image {
  max-width: 100%;
  max-height: 70vh;
  width: auto;
  height: auto;
  object-fit: contain;
  display: block;
}

/* 放大镜图标 */
.magnifier-icon {
  position: absolute;
  bottom: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  background: rgba(0, 0, 0, 0.6);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: white;
  transition: all 0.2s ease;
}

.magnifier-icon:hover {
  background: rgba(0, 0, 0, 0.8);
  transform: scale(1.1);
}

.magnifier-icon svg {
  width: 18px;
  height: 18px;
}

.image-detail-right {
  flex: 1;
  padding: 24px;
  background: #f8f9fa;
  border-radius: 8px;
  overflow-y: auto;
}

.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 12px;
}

.detail-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.label {
  font-weight: 600;
  color: #333;
  font-size: 16px;
}

.value {
  color: #666;
  font-size: 15px;
  line-height: 1.5;
}

.tags-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e0e0e0;
}

.error-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
}

/* 全屏图片展示样式 */
.fullscreen-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

/* 关闭按钮 */
.close-button {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 40px;
  height: 40px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #333;
  transition: all 0.2s ease;
  z-index: 10000;
}

.close-button:hover {
  background: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

.close-button svg {
  width: 20px;
  height: 20px;
}

.fullscreen-image {
  max-width: 95vw;
  max-height: 95vh;
  object-fit: contain;
  cursor: default;
}
</style>
