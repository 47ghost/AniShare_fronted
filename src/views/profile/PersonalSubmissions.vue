<template>
  <div class="personal-submissions">
    <n-card title="我的投稿" style="margin-bottom: 16px">
      <n-tabs type="line" animated>
        <n-tab-pane name="images" tab="我的图片">
          <!-- 图片表格 -->
          <n-table :single-line="false" style="margin-bottom: 16px">
            <thead>
              <tr>
                <th>图片ID</th>
                <th>上传者ID</th>
                <th>图片URL</th>
                <th>图片预览</th>
                <th>作者</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="image in images" :key="image.id">
                <td>{{ image.id }}</td>
                <td>{{ image.userId }}</td>
                <td>{{ image.url }}</td>
                <td>
                  <img 
                    :src="image.url" 
                    :alt="image.artist" 
                    style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px"
                  />
                </td>
                <td>{{ image.artist || '暂无作者' }}</td>
                <td>
                  <n-space>
                    <n-button size="small" type="primary" @click="openEditModal(image.id)">更新</n-button>
                    <n-button size="small" type="error" @click="deleteImage(image.id)">删除</n-button>
                  </n-space>
                </td>
              </tr>
              <tr v-if="images.length === 0 && !loading">
                <td colspan="6" style="text-align: center; color: #999; padding: 20px">
                  暂无图片数据
                </td>
              </tr>
              <tr v-if="loading">
                <td colspan="6" style="text-align: center; padding: 20px">
                  <n-spin size="small" />
                  加载中...
                </td>
              </tr>
            </tbody>
          </n-table>

          <!-- 分页 -->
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
        </n-tab-pane>
        <n-tab-pane name="resources" tab="我的资源">
          这里显示用户发布的所有资源投稿内容
        </n-tab-pane>
      </n-tabs>
    </n-card>

    <!-- 编辑图片弹窗 -->
    <n-modal v-model:show="showEditModal" :mask-closable="false">
      <n-card
        style="width: 600px"
        title="编辑图片信息"
        :bordered="false"
        size="huge"
        role="dialog"
        aria-modal="true"
      >
        <template #header-extra>
          <n-button quaternary circle @click="closeEditModal">
            <template #icon>
              <n-icon><CloseOutline /></n-icon>
            </template>
          </n-button>
        </template>

        <div v-if="loadingDetail" style="text-align: center; padding: 20px">
          <n-spin size="medium" />
          <div style="margin-top: 10px">加载详情中...</div>
        </div>

        <div v-else-if="currentImage">
          <!-- 图片预览 -->
          <div style="text-align: center; margin-bottom: 20px">
            <img 
              :src="currentImage.url" 
              :alt="currentImage.artist"
              style="max-width: 100%; max-height: 300px; border-radius: 8px"
            />
          </div>

          <!-- 详情信息 -->
          <n-form ref="formRef" :model="editForm" :rules="rules" label-placement="left" label-width="120px">
            <n-form-item label="图片ID:">
              <span>{{ currentImage.id }}</span>
            </n-form-item>

            <n-form-item label="上传者:">
              <span>{{ currentImage.uploaderUsername || currentImage.userId }}</span>
            </n-form-item>

            <n-form-item label="作者:" path="artist">
              <n-input v-model:value="editForm.artist" placeholder="请输入作者名称" />
            </n-form-item>

            <n-form-item label="标签:" path="tags">
              <div style="width: 100%">
                <n-dynamic-tags 
                  v-model:value="editForm.tags" 
                  :max="20"
                  @create="validateTagCreate"
                />
                <div style="margin-top: 8px; color: #909399; font-size: 12px">
                  已添加 {{ editForm.tags.length }}/20 个标签，每个标签最多30个字符
                </div>
              </div>
            </n-form-item>

            <n-form-item label="点赞数:">
              <span>{{ currentImage.likeCount }}</span>
            </n-form-item>

            <n-form-item label="上传时间:">
              <span>{{ formatDate(currentImage.createdAt) }}</span>
            </n-form-item>
          </n-form>
        </div>

        <template #footer>
          <n-space justify="end">
            <n-button @click="closeEditModal">取消</n-button>
            <n-button type="primary" @click="updateImage" :loading="updating">保存修改</n-button>
          </n-space>
        </template>
      </n-card>
    </n-modal>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useMessage, useDialog } from 'naive-ui'
import { CloseOutline } from '@vicons/ionicons5'
import { http } from '@/utils/request'

// 响应式数据
const images = ref([])
const currentPage = ref(1)
const totalPages = ref(0)
const loading = ref(false)

// 编辑弹窗相关
const showEditModal = ref(false)
const loadingDetail = ref(false)
const updating = ref(false)
const currentImage = ref(null)
const editForm = ref({
  artist: '',
  tags: []
})
const formRef = ref(null)

// 表单验证规则
const rules = {
  artist: [
    {
      required: true,
      message: '请输入作者名称',
      trigger: 'blur'
    },
    {
      max: 50,
      message: '作者名称不能超过50个字符',
      trigger: 'blur'
    }
  ],
  tags: {
    validator: (rule, value) => {
      if (value && value.length > 20) {
        return new Error('标签数量不能超过20个')
      }
      for (let tag of value || []) {
        if (tag.length > 30) {
          return new Error('单个标签不能超过30个字符')
        }
      }
      // 检查重复
      const uniqueTags = [...new Set(value || [])]
      if (uniqueTags.length !== (value || []).length) {
        return new Error('标签内容不能重复')
      }
      return true
    },
    trigger: ['blur', 'change']
  }
}

// 使用 naive-ui 的 message 和 dialog
const message = useMessage()
const dialog = useDialog()

// 获取我的图片列表
const fetchMyImages = async (page = 0) => {
  try {
    loading.value = true
    
    const response = await http.get('/images/myimages', {
      page: page,
      size: 10
    })

    // 检查响应状态
    if (response.status !== 200) {
      throw new Error(`请求失败，状态码: ${response.status}`)
    }

    const data = response.data

    // 检查业务逻辑状态码 - 优先使用返回的message
    if (data.code !== 0) {
      const errorMsg = data.message || '获取图片列表失败'
      message.error(errorMsg)
      return
    }

    // 更新数据
    images.value = data.data.content || []
    totalPages.value = data.data.page.totalPages || 0
    
    // 显示成功消息（仅在非首次加载时显示）
    if (page > 0) {
      message.success('图片列表加载成功')
    }
    
  } catch (error) {
    console.error('获取图片列表失败:', error)
    // 网络错误或其他异常时的处理
    message.error(error.message || '网络请求失败，请稍后重试')
  } finally {
    loading.value = false
  }
}

// 处理分页变化
const handlePageChange = (page) => {
  // naive-ui 的分页从1开始，API从0开始
  fetchMyImages(page - 1)
}

// 打开编辑弹窗
const openEditModal = async (imageId) => {
  showEditModal.value = true
  await fetchImageDetail(imageId)
}

// 关闭编辑弹窗
const closeEditModal = () => {
  showEditModal.value = false
  currentImage.value = null
  editForm.value = {
    artist: '',
    tags: []
  }
}

// 获取图片详情
const fetchImageDetail = async (imageId) => {
  try {
    loadingDetail.value = true
    
    const response = await http.get(`/images/${imageId}`)

    // 检查响应状态
    if (response.status !== 200) {
      throw new Error(`请求失败，状态码: ${response.status}`)
    }

    const data = response.data

    // 检查业务逻辑状态码
    if (data.code !== 0) {
      const errorMsg = data.message || '获取图片详情失败'
      message.error(errorMsg)
      return
    }

    // 更新当前图片数据和表单数据
    currentImage.value = data.data
    editForm.value = {
      artist: data.data.artist || '',
      tags: data.data.tags || []
    }
    
  } catch (error) {
    console.error('获取图片详情失败:', error)
    message.error(error.message || '获取图片详情失败，请稍后重试')
  } finally {
    loadingDetail.value = false
  }
}

// 更新图片信息
const updateImage = async () => {
  try {
    // 表单验证
    const isValid = await formRef.value?.validate()
    if (!isValid) {
      return
    }

    // 额外的提交前验证
    if (!editForm.value.artist || editForm.value.artist.trim() === '') {
      message.error('作者名称不能为空')
      return
    }

    if (editForm.value.artist.length > 50) {
      message.error('作者名称不能超过50个字符')
      return
    }

    updating.value = true
    
    const updateData = {
      id: currentImage.value.id,
      artist: editForm.value.artist.trim(),
      tags: editForm.value.tags
    }

    const response = await http.put('/images', updateData)

    // 检查响应状态
    if (response.status !== 200) {
      throw new Error(`请求失败，状态码: ${response.status}`)
    }

    const data = response.data

    // 检查业务逻辑状态码
    if (data.code !== 0) {
      const errorMsg = data.message || '更新图片信息失败'
      message.error(errorMsg)
      return
    }

    message.success('图片信息更新成功')
    closeEditModal()
    
    // 刷新当前页面的图片列表
    fetchMyImages(currentPage.value - 1)
    
  } catch (error) {
    console.error('更新图片信息失败:', error)
    message.error(error.message || '更新图片信息失败，请稍后重试')
  } finally {
    updating.value = false
  }
}

// 验证标签创建
const validateTagCreate = (label) => {
  // 检查标签长度
  if (label.length > 30) {
    message.error('单个标签不能超过30个字符')
    return false
  }
  
  // 检查是否重复
  if (editForm.value.tags.includes(label)) {
    message.error('标签内容不能重复')
    return false
  }
  
  // 检查标签数量
  if (editForm.value.tags.length >= 20) {
    message.error('标签数量不能超过20个')
    return false
  }
  
  return label
}

// 删除图片
const deleteImage = (imageId) => {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除这张图片吗？此操作不可恢复。',
    positiveText: '确定删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        const response = await http.delete(`/images/${imageId}`)

        // 检查响应状态
        if (response.status !== 200) {
          throw new Error(`请求失败，状态码: ${response.status}`)
        }

        const data = response.data

        // 检查业务逻辑状态码
        if (data.code !== 0) {
          const errorMsg = data.message || '删除图片失败'
          message.error(errorMsg)
          return
        }

        message.success('图片删除成功')
        
        // 刷新当前页面的图片列表
        fetchMyImages(currentPage.value - 1)
        
      } catch (error) {
        console.error('删除图片失败:', error)
        message.error(error.message || '删除图片失败，请稍后重试')
      }
    }
  })
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '未知'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

// 组件挂载时获取数据
onMounted(() => {
  fetchMyImages(0)
})
</script>

<style scoped>
.personal-submissions {
  padding: 20px;
}
</style> 