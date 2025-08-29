<template>
  <div class="upload-image-container">
    <!-- 第一部分：图片展示区域 -->
    <div class="image-preview-section">
      <div class="image-preview-wrapper" @click="showFullScreen">
        <div v-if="!currentImage" class="no-image-placeholder">
          <n-icon size="80" color="#ccc">
            <svg viewBox="0 0 24 24">
              <path fill="currentColor" d="M21,19V5c0,-1.1 -0.9,-2 -2,-2H5c-1.1,0 -2,0.9 -2,2v14c0,1.1 0.9,2 2,2h14c1.1,0 2,-0.9 2,-2zM8.5,13.5l2.5,3.01L14.5,12l4.5,6H5l3.5,-4.5z"/>
            </svg>
          </n-icon>
          <n-text depth="3" style="font-size: 16px;">暂无图片</n-text>
        </div>
        <div v-else class="image-container">
          <img :src="currentImage" alt="预览图片" class="preview-image" />
          <div class="image-hover-overlay">
            <n-icon size="40" color="white">
              <svg viewBox="0 0 24 24">
                <path fill="currentColor" d="M15,3H6V17H18V6L15,3M14,4.5L16.5,7H14V4.5M7,2H15L19,6V17A2,2 0 0,1 17,19H6C4.89,19 4,18.1 4,17V2A2,2 0 0,1 6,0H7V2Z"/>
              </svg>
            </n-icon>
            <n-text style="color: white; font-size: 14px; margin-top: 8px;">点击查看全屏</n-text>
          </div>
          <!-- 清除按钮 -->
          <div class="clear-button-container">
            <n-button
              type="error"
              size="small"
              circle
              @click.stop="clearCurrentImage"
              title="清除图片"
              class="clear-button"
            >
              <template #icon>
                <n-icon>
                  <svg viewBox="0 0 24 24">
                    <path fill="currentColor" d="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z"/>
                  </svg>
                </n-icon>
              </template>
            </n-button>
          </div>
        </div>
      </div>
    </div>

    <!-- 第二部分：图片上传功能 -->
    <div class="upload-section">
      <n-space vertical size="large">
        <n-card title="上传图片" :bordered="false">
          <n-tabs type="line" animated>
            <n-tab-pane name="local" tab="本地文件">
              <n-upload
                ref="uploadRef"
                :max="1"
                :show-file-list="false"
                :custom-request="handleLocalUpload"
                accept="image/*"
              >
                <n-upload-dragger>
                  <div style="margin-bottom: 12px">
                    <n-icon size="48" :depth="3">
                      <svg viewBox="0 0 24 24">
                        <path fill="currentColor" d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z"/>
                      </svg>
                    </n-icon>
                  </div>
                  <n-text style="font-size: 16px">
                    点击或拖拽文件到此区域上传
                  </n-text>
                  <n-p depth="3" style="margin: 8px 0 0 0">
                    支持 JPG、PNG、GIF、WEBP 格式
                  </n-p>
                </n-upload-dragger>
              </n-upload>
            </n-tab-pane>
            <n-tab-pane name="url" tab="URL链接">
              <n-space vertical>
                <n-input
                  v-model:value="imageUrl"
                  placeholder="请输入图片URL，例如：https://example.com/image.jpg"
                  clearable
                />
                <n-text depth="3" style="font-size: 12px">
                  支持的格式：JPG、PNG、GIF、WEBP、BMP、SVG
                </n-text>
                <n-button
                  type="primary"
                  @click="loadImageFromUrl"
                  :loading="urlLoading"
                  :disabled="!imageUrl.trim()"
                  block
                >
                  加载图片
                </n-button>
              </n-space>
            </n-tab-pane>
          </n-tabs>
        </n-card>

        <n-button
          type="success"
          size="large"
          :disabled="!currentImage"
          @click="uploadToServer"
          :loading="uploadLoading"
          block
        >
          <template #icon>
            <n-icon>
              <svg viewBox="0 0 24 24">
                <path fill="currentColor" d="M9,16.17L4.83,12l-1.42,1.41L9,19L21,7l-1.41-1.41L9,16.17z"/>
              </svg>
            </n-icon>
          </template>
          上传到服务器
        </n-button>
      </n-space>
    </div>

    <!-- 第三部分：图片信息表单 -->
    <div class="info-section">
      <n-card title="图片信息" :bordered="false">
        <n-form
          ref="formRef"
          :model="formData"
          label-placement="top"
          require-mark-placement="right-hanging"
        >
          <n-form-item label="图片URL" path="imageUrl">
            <n-input
              v-model:value="formData.imageUrl"
              placeholder="图片上传后显示URL"
              readonly
              type="textarea"
              :rows="2"
            />
          </n-form-item>
          
          <n-form-item label="作者" path="author">
            <n-input
              v-model:value="formData.author"
              placeholder="请输入作者名称"
              clearable
            />
          </n-form-item>
          
          <n-form-item label="标签" path="tags">
            <n-space vertical style="width: 100%;">
              <n-space>
                <n-tag
                  v-for="(tag, index) in formData.tags"
                  :key="index"
                  closable
                  @close="removeTag(index)"
                  type="primary"
                >
                  {{ tag }}
                </n-tag>
                <n-button
                  v-if="!showTagInput"
                  size="small"
                  type="dashed"
                  @click="showNewTagInput"
                  :disabled="formData.tags.length >= 20"
                >
                  + 添加标签
                </n-button>
                <n-input
                  v-if="showTagInput"
                  v-model:value="newTagValue"
                  size="small"
                  placeholder="输入标签（最多30字符）"
                  style="width: 150px"
                  :maxlength="30"
                  @blur="handleTagInputBlur"
                  @keyup.enter="addNewTag"
                  ref="tagInputRef"
                />
              </n-space>
              <n-text depth="3" style="font-size: 12px">
                已添加 {{ formData.tags.length }}/20 个标签，每个标签最多30个字符
              </n-text>
            </n-space>
          </n-form-item>
          
          <n-form-item>
            <n-button
              type="primary"
              size="large"
              :disabled="!formData.imageUrl"
              @click="handleSubmit"
              :loading="submitLoading"
              block
            >
              <template #icon>
                <n-icon>
                  <svg viewBox="0 0 24 24">
                    <path fill="currentColor" d="M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z"/>
                  </svg>
                </n-icon>
              </template>
              提交
            </n-button>
          </n-form-item>
        </n-form>
      </n-card>
    </div>

    <!-- 进度提示 -->
    <div v-if="uploadProgress > 0 && uploadProgress < 100" class="progress-section">
      <n-card title="上传进度" :bordered="false">
        <n-progress
          type="line"
          :percentage="uploadProgress"
          :show-indicator="true"
          processing
        />
      </n-card>
    </div>

    <!-- 全屏显示图片弹窗 -->
    <n-modal
      v-model:show="showFullScreenModal"
      :mask-closable="true"
      :closable="true"
      :style="{ width: '95vw', height: '90vh' }"
      preset="card"
      title="图片预览"
      @close="closeFullScreen"
    >
      <div class="fullscreen-image-container">
        <img :src="currentImage" alt="全屏预览" class="fullscreen-image" />
      </div>
      <template #footer>
        <n-button @click="closeFullScreen" type="primary">
          关闭
        </n-button>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, reactive, nextTick } from 'vue'
import {
  NCard,
  NSpace,
  NUpload,
  NUploadDragger,
  NTabs,
  NTabPane,
  NInput,
  NButton,
  NIcon,
  NText,
  NP,
  NForm,
  NFormItem,
  NTag,
  NProgress,
  NModal
} from 'naive-ui'
import { createDiscreteApi } from 'naive-ui'
import request from '@/utils/request'

const { message } = createDiscreteApi(['message'])

// 响应式数据
const currentImage = ref('') // 当前预览的图片
const imageUrl = ref('') // URL输入框的值
const urlLoading = ref(false) // URL加载状态
const uploadLoading = ref(false) // 上传加载状态
const submitLoading = ref(false) // 提交加载状态
const uploadProgress = ref(0) // 上传进度
const currentFile = ref(null) // 当前选中的文件

// 全屏显示状态
const showFullScreenModal = ref(false)

// 表单数据
const formData = reactive({
  imageUrl: '', // 上传后的图片URL
  author: '未知', // 作者，默认为未知
  tags: [] // 标签数组
})

// 标签相关状态
const showTagInput = ref(false)
const newTagValue = ref('')

// refs
const formRef = ref(null)
const tagInputRef = ref(null)
const uploadRef = ref(null)

// 处理本地文件上传
const handleLocalUpload = async ({ file }) => {
  try {
    // 验证文件类型
    if (!file.file.type.startsWith('image/')) {
      message.error('请选择有效的图片文件')
      return
    }
    
    // 检查文件大小（修改为30MB限制）
    const maxSize = 30 * 1024 * 1024
    if (file.file.size > maxSize) {
      message.error('文件大小不能超过30MB')
      return
    }
    
    // 保存文件引用
    currentFile.value = file.file
    
    // 创建本地预览URL
    const localUrl = URL.createObjectURL(file.file)
    currentImage.value = localUrl
    
    // 本地文件加载不显示消息提示
    
  } catch (error) {
    console.error('本地文件加载失败:', error)
    message.error('图片文件加载失败，请重试')
    
    // 清空图片展示区内容
    currentImage.value = ''
    currentFile.value = null
  }
}

// 验证URL格式
const validateImageUrl = (url) => {
  // 检查URL格式
  try {
    new URL(url)
  } catch {
    return { valid: false, message: '请输入有效的URL格式' }
  }
  
  // 检查协议
  if (!url.match(/^https?:\/\//i)) {
    return { valid: false, message: 'URL必须以http://或https://开头' }
  }
  
  // 检查图片扩展名
  const imageExtensions = /\.(jpg|jpeg|png|gif|bmp|webp|svg)(\?.*)?$/i
  if (!imageExtensions.test(url)) {
    return { valid: false, message: 'URL必须指向图片文件（支持jpg、png、gif、webp等格式）' }
  }
  
  return { valid: true }
}

// 从URL加载图片
const loadImageFromUrl = async () => {
  if (!imageUrl.value.trim()) {
    message.warning('请输入图片URL')
    return
  }
  
  // 验证URL格式
  const validation = validateImageUrl(imageUrl.value.trim())
  if (!validation.valid) {
    message.error(validation.message)
    return
  }
  
  urlLoading.value = true
  
  try {
    // 调用代理API获取图片
    const response = await request.get('/images/proxy', {
      params: { url: imageUrl.value },
      responseType: 'arraybuffer'
    })
    
    // 将二进制数据转换为Blob
    const blob = new Blob([response.data], { type: 'image/jpeg' })
    const localUrl = URL.createObjectURL(blob)
    currentImage.value = localUrl
    
    message.success('图片加载成功', { duration: 1500 })
    
  } catch (error) {
    console.error('URL图片加载失败:', error)
    message.error('无法从提供的URL加载图片，请检查URL是否正确')
    
    // 清空图片展示区内容
    currentImage.value = ''
    currentFile.value = null
  } finally {
    urlLoading.value = false
  }
}

// 上传图片到服务器
const uploadToServer = async () => {
  if (!currentImage.value) {
    message.warning('请先选择图片')
    return
  }
  
  uploadLoading.value = true
  uploadProgress.value = 0
  
  try {
    let fileToUpload = null
    
    // 如果是本地文件
    if (currentFile.value) {
      fileToUpload = currentFile.value
    } else if (currentImage.value.startsWith('blob:')) {
      // 如果是URL加载的图片，需要将blob转换为文件
      const response = await fetch(currentImage.value)
      const blob = await response.blob()
      fileToUpload = new File([blob], `image_${Date.now()}.jpg`, { type: 'image/jpeg' })
    }
    
    if (!fileToUpload) {
      message.error('无法获取图片文件，请重新选择')
      return
    }
    
    // 创建FormData
    const uploadFormData = new FormData()
    uploadFormData.append('file', fileToUpload)
    
    // 模拟上传进度
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10
      }
    }, 200)
    
    // 发送上传请求
    const response = await request.post('/uploadimage', uploadFormData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    
    clearInterval(progressInterval)
    uploadProgress.value = 100
    
    const result = response.data
    
    if (result.code === 0) {
      // 上传成功，设置返回的图片URL
      formData.imageUrl = result.data
      message.success('图片上传成功', { duration: 1500 })
    } else {
      // 上传失败，显示服务器返回的错误信息
      message.error(result.message || '图片上传失败')
    }
    
    setTimeout(() => {
      uploadProgress.value = 0
    }, 2000)
    
  } catch (error) {
    console.error('图片上传失败:', error)
    
    // 处理不同类型的错误
    if (error.response && error.response.data) {
      const result = error.response.data
      if (result.code !== undefined) {
        message.error(result.message || '图片上传失败')
      } else {
        message.error('图片上传过程中发生错误，请重试')
      }
    } else {
      message.error('网络错误，请检查网络连接后重试')
    }
    
    uploadProgress.value = 0
  } finally {
    uploadLoading.value = false
  }
}

// 显示标签输入框
const showNewTagInput = async () => {
  if (formData.tags.length >= 20) {
    return
  }
  showTagInput.value = true
  await nextTick()
  tagInputRef.value?.focus()
}

// 添加新标签
const addNewTag = () => {
  const tag = newTagValue.value.trim()
  if (!tag) {
    showTagInput.value = false
    newTagValue.value = ''
    return
  }
  
  // 验证标签长度
  if (tag.length > 30) {
    newTagValue.value = ''
    return
  }
  
  // 检查是否重复
  if (formData.tags.includes(tag)) {
    newTagValue.value = ''
    return
  }
  
  // 检查标签数量限制
  if (formData.tags.length >= 20) {
    showTagInput.value = false
    newTagValue.value = ''
    return
  }
  
  // 添加标签
  formData.tags.push(tag)
  newTagValue.value = ''
  showTagInput.value = false
}

// 处理标签输入框失去焦点
const handleTagInputBlur = () => {
  // 延迟执行，防止与点击事件冲突
  setTimeout(() => {
    if (newTagValue.value.trim()) {
      addNewTag()
    } else {
      showTagInput.value = false
      newTagValue.value = ''
    }
  }, 100)
}

// 移除标签
const removeTag = (index) => {
  formData.tags.splice(index, 1)
}

// 处理标签创建（保留以防其他地方使用）
const handleCreateTag = (label) => {
  // 去除前后空格
  const trimmedLabel = label.trim()
  
  // 验证标签是否为空
  if (!trimmedLabel) {
    return false
  }
  
  // 验证标签长度
  if (trimmedLabel.length > 30) {
    return false
  }
  
  // 检查是否重复
  if (formData.tags.includes(trimmedLabel)) {
    return false
  }
  
  // 检查标签数量限制
  if (formData.tags.length >= 20) {
    return false
  }
  
  // 返回 true 表示允许创建这个标签
  return true
}

// 提交表单
const handleSubmit = async () => {
  if (!formData.imageUrl) {
    message.warning('请先上传图片')
    return
  }
  
  submitLoading.value = true
  
  try {
    // 构建请求体
    const submitData = {
      url: formData.imageUrl,
      artist: formData.author || '未知',
      tags: formData.tags
    }
    
    console.log('提交的图片信息:', submitData)
    
    // 发送提交请求
    const response = await request.post('/images', submitData)
    
    const result = response.data
    
    if (result.code === 0) {
      // 提交成功
      message.success(`图片信息提交成功！作者：${submitData.artist}，标签：${submitData.tags.length}个`, { duration: 1500 })
      
      // 提交成功后清空表单（除了默认的"未知"）
      resetFormAfterSubmit()
    } else {
      // 提交失败，显示服务器返回的错误信息
      message.error(result.message || '图片信息提交失败')
    }
    
  } catch (error) {
    console.error('提交失败:', error)
    
    // 处理不同类型的错误
    if (error.response && error.response.data) {
      const result = error.response.data
      if (result.code !== undefined) {
        message.error(result.message || '图片信息提交失败')
      } else {
        message.error('提交过程中发生错误，请重试')
      }
    } else {
      message.error('网络错误，请检查网络连接后重试')
    }
  } finally {
    submitLoading.value = false
  }
}

// 显示全屏图片
const showFullScreen = () => {
  if (currentImage.value) {
    showFullScreenModal.value = true
  }
}

// 关闭全屏图片
const closeFullScreen = () => {
  showFullScreenModal.value = false
}

// 清除当前图片和重置状态
const clearCurrentImage = () => {
  // 清空图片展示
  currentImage.value = ''
  currentFile.value = null
  
  // 重置本地选择状态
  if (uploadRef.value) {
    uploadRef.value.clear()
  }
  
  // 重置URL提取状态
  imageUrl.value = ''
  
  // 清空表单中的图片URL
  formData.imageUrl = ''
  
  message.success('已清除当前图片', { duration: 1500 })
}

// 表单提交后重置（保留默认的"未知"）
const resetFormAfterSubmit = () => {
  // 清空图片相关
  currentImage.value = ''
  currentFile.value = null
  formData.imageUrl = ''
  imageUrl.value = ''
  uploadProgress.value = 0
  
  // 重置本地选择状态
  if (uploadRef.value) {
    uploadRef.value.clear()
  }
  
  // 清空作者（重置为默认值"未知"）
  formData.author = '未知'
  
  // 清空标签
  formData.tags = []
  
  // 重置标签输入状态
  showTagInput.value = false
  newTagValue.value = ''
}

// 重置表单（可选功能）
const resetForm = () => {
  currentImage.value = ''
  currentFile.value = null
  formData.imageUrl = ''
  formData.author = '未知'
  formData.tags = []
  imageUrl.value = ''
  uploadProgress.value = 0
}
</script>

<style scoped>
.upload-image-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 第一部分：图片展示区域 */
.image-preview-section {
  display: flex;
  justify-content: center;
  align-items: center;
}

.image-preview-wrapper {
  width: 650px;
  height: 450px;
  border: 2px dashed #e0e0e6;
  border-radius: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #fafafa;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.image-preview-wrapper:hover {
  border-color: #18a058;
  box-shadow: 0 4px 12px rgba(24, 160, 88, 0.15);
}

.image-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.preview-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.image-hover-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.image-container:hover .image-hover-overlay {
  opacity: 1;
}

/* 清除按钮样式 */
.clear-button-container {
  position: absolute;
  bottom: 12px;
  right: 12px;
  z-index: 10;
}

.clear-button {
  background-color: rgba(208, 48, 80, 0.9) !important;
  border-color: rgba(208, 48, 80, 0.9) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.clear-button:hover {
  background-color: rgba(208, 48, 80, 1) !important;
  border-color: rgba(208, 48, 80, 1) !important;
  transform: scale(1.1);
  box-shadow: 0 4px 12px rgba(208, 48, 80, 0.3);
}

.no-image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  color: #999;
}

/* 全屏图片样式 */
.fullscreen-image-container {
  width: 100%;
  height: 75vh;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: #f8f9fa;
  border-radius: 12px;
}

.fullscreen-image {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
}

/* 第二部分：上传功能区域 */
.upload-section {
  width: 100%;
}

/* 第三部分：信息填写区域 */
.info-section {
  width: 100%;
}

/* 进度区域 */
.progress-section {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-image-container {
    max-width: 100%;
    padding: 16px;
  }
  
  .image-preview-wrapper {
    width: 100%;
    max-width: 500px;
    height: 350px;
  }
}
</style>
