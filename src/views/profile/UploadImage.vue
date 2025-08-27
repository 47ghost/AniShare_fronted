<template>
  <div class="upload-container">
    <!-- 第一部分：图片预览区域 -->
    <div class="preview-section">
      <div class="image-preview" v-if="imagePreview">
        <img :src="imagePreview" alt="预览图片" />
      </div>
      <div class="no-image" v-else>
        <div class="placeholder">
          <svg viewBox="0 0 24 24" width="120" height="120" fill="currentColor">
            <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"/>
          </svg>
          <p>暂无图片预览</p>
        </div>
      </div>
    </div>

    <!-- 第二部分：上传功能区 -->
    <div class="upload-section">
      <div class="upload-methods">
        <div class="upload-method">
          <label class="upload-label">本地文件上传</label>
          <input 
            type="file" 
            ref="fileInput" 
            accept="image/*" 
            @change="handleFileChange"
            style="display: none"
          />
          <button class="upload-button" @click="$refs.fileInput.click()">
            选择文件
          </button>
        </div>
        
        <div class="upload-method">
          <label class="upload-label">URL加载</label>
          <div class="url-input-group">
            <input 
              type="text" 
              v-model="imageUrl" 
              placeholder="请输入图片URL"
              class="url-input"
              @keyup.enter="loadImageFromUrl"
            />
            <button class="load-button" @click="loadImageFromUrl" :disabled="!imageUrl.trim()">
              加载
            </button>
          </div>
        </div>
      </div>

      <button 
        class="upload-to-server-button" 
        @click="uploadToServer" 
        :disabled="!imageData"
      >
        上传图片到服务器
      </button>
    </div>

    <!-- 第三部分：图片信息填写 -->
    <div class="info-section">
      <div class="form-group">
        <label class="form-label">图片URL</label>
        <input 
          type="text" 
          v-model="uploadedImageUrl" 
          placeholder="上传成功后显示"
          class="form-input"
          readonly
        />
      </div>

      <div class="form-group">
        <label class="form-label">作者</label>
        <input 
          type="text" 
          v-model="author" 
          placeholder="作者姓名"
          class="form-input"
        />
      </div>

      <div class="form-group">
        <label class="form-label">标签</label>
        <div class="tags-container">
          <div class="tags-list">
            <span 
              v-for="(tag, index) in tags" 
              :key="index" 
              class="tag-item"
            >
              {{ tag }}
              <button class="tag-remove" @click="removeTag(index)">×</button>
            </span>
          </div>
          <div class="tag-input-group">
            <input 
              type="text" 
              v-model="newTag" 
              placeholder="添加标签（最多30字符）"
              class="tag-input"
              maxlength="30"
              @keyup.enter="addTag"
            />
            <button 
              class="add-tag-button" 
              @click="addTag" 
              :disabled="!newTag.trim() || tags.length >= 20"
            >
              添加
            </button>
          </div>
          <div class="tags-info">
            {{ tags.length }}/20 个标签
          </div>
        </div>
      </div>

      <button class="submit-button" @click="submitImage">
        提交图片
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import request from '@/utils/request'

// 响应式数据
const imagePreview = ref('')
const imageData = ref(null)
const imageUrl = ref('')
const uploadedImageUrl = ref('')
const author = ref('未知')
const tags = ref([])
const newTag = ref('')

// 处理本地文件选择
const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    imageData.value = file
    
    // 创建预览
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

// 从URL加载图片
const loadImageFromUrl = async () => {
  if (!imageUrl.value.trim()) return
  
  try {
    const response = await request({
      method: 'GET',
      url: `images/proxy?url=${encodeURIComponent(imageUrl.value)}`,
      responseType: 'arraybuffer',
      timeout: 30000
    })
    
    // 获取内容类型
    const contentType = response.headers['content-type'] || 'image/jpeg'
    
    // 将二进制数据转换为Blob
    const blob = new Blob([response.data], { type: contentType })
    
    // 创建预览URL
    imagePreview.value = URL.createObjectURL(blob)
    imageData.value = blob
    
  } catch (error) {
    console.error('加载图片失败:', error)
    
    if (error.response) {
      alert(`请求失败 (${error.response.status}): ${error.response.data?.message || '服务器错误'}`)
    } else if (error.request) {
      alert('网络请求失败，请检查网络连接和服务器状态')
    } else {
      alert(`请求配置错误: ${error.message}`)
    }
  }
}

// 上传图片到服务器（暂时空实现）
const uploadToServer = () => {
  console.log('上传图片到服务器 - 待实现')
  // TODO: 实现上传逻辑
  // 成功后设置 uploadedImageUrl.value
}

// 添加标签
const addTag = () => {
  const trimmedTag = newTag.value.trim()
  if (trimmedTag && !tags.value.includes(trimmedTag) && tags.value.length < 20) {
    tags.value.push(trimmedTag)
    newTag.value = ''
  }
}

// 移除标签
const removeTag = (index) => {
  tags.value.splice(index, 1)
}

// 提交图片信息（暂时空实现）
const submitImage = () => {
  console.log('提交图片信息 - 待实现')
  console.log({
    imageUrl: uploadedImageUrl.value,
    author: author.value,
    tags: tags.value
  })
  // TODO: 实现提交逻辑
}
</script>

<style scoped>
.upload-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 40px;
}

/* 第一部分：预览区域 */
.preview-section {
  width: 100%;
  display: flex;
  justify-content: center;
}

.image-preview {
  max-width: 500px;
  max-height: 400px;
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
  overflow: hidden;
  background: #f9f9f9;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.no-image {
  width: 500px;
  height: 300px;
  border: 2px dashed #e0e0e0;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f9f9f9;
}

.placeholder {
  text-align: center;
  color: #999;
}

.placeholder svg {
  margin-bottom: 16px;
  color: #ccc;
}

.placeholder p {
  margin: 0;
  font-size: 16px;
}

/* 第二部分：上传功能区 */
.upload-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 20px;
  align-items: center;
}

.upload-methods {
  display: flex;
  gap: 40px;
  justify-content: center;
  flex-wrap: wrap;
}

.upload-method {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.upload-label {
  font-size: 16px;
  font-weight: 500;
  color: #333;
}

.upload-button, .load-button {
  padding: 10px 20px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.upload-button:hover, .load-button:hover {
  background: #0056b3;
}

.url-input-group {
  display: flex;
  gap: 8px;
  align-items: center;
}

.url-input {
  width: 250px;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.url-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.load-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.upload-to-server-button {
  padding: 12px 30px;
  background: #28a745;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
}

.upload-to-server-button:hover {
  background: #1e7e34;
}

.upload-to-server-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

/* 第三部分：信息填写区 */
.info-section {
  width: 100%;
  max-width: 500px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-input {
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.form-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.form-input[readonly] {
  background: #f8f9fa;
  color: #6c757d;
}

.tags-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  min-height: 40px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: #f8f9fa;
}

.tag-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: #007bff;
  color: white;
  border-radius: 16px;
  font-size: 12px;
}

.tag-remove {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: 14px;
  padding: 0;
  width: 16px;
  height: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: background-color 0.2s;
}

.tag-remove:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tag-input-group {
  display: flex;
  gap: 8px;
}

.tag-input {
  flex: 1;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.tag-input:focus {
  outline: none;
  border-color: #007bff;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.25);
}

.add-tag-button {
  padding: 8px 16px;
  background: #6c757d;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.add-tag-button:hover {
  background: #545b62;
}

.add-tag-button:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.tags-info {
  font-size: 12px;
  color: #6c757d;
  text-align: right;
}

.submit-button {
  padding: 12px 24px;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s;
  align-self: center;
}

.submit-button:hover {
  background: #c82333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .upload-container {
    padding: 15px;
    gap: 30px;
  }
  
  .upload-methods {
    flex-direction: column;
    gap: 20px;
  }
  
  .url-input {
    width: 200px;
  }
  
  .no-image {
    width: 100%;
    max-width: 400px;
    height: 250px;
  }
  
  .image-preview {
    max-width: 100%;
    max-height: 300px;
  }
}
</style> 