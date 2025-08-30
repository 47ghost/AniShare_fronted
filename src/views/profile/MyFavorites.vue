<template>
  <div class="my-favorites">
    <n-card title="我的喜欢" style="margin-bottom: 16px">
      <!-- 喜欢的图片表格 -->
      <n-table :single-line="false" style="margin-bottom: 16px">
        <thead>
          <tr>
            <th style="width: 100px">图片ID</th>
            <th style="width: 150px">作者</th>
            <th style="width: 200px">图片预览</th>
            <th style="width: 120px">操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="image in likedImages" :key="image.id">
            <td>{{ image.id }}</td>
            <td>{{ image.artist || '暂无作者' }}</td>
            <td>
              <img 
                :src="image.url" 
                :alt="image.artist" 
                style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px"
              />
            </td>
            <td>
              <n-button size="small" type="primary" @click="openDetailModal(image)">
                详细
              </n-button>
            </td>
          </tr>
          <tr v-if="likedImages.length === 0 && !loading">
            <td colspan="4" style="text-align: center; color: #999; padding: 20px">
              暂无喜欢的图片
            </td>
          </tr>
          <tr v-if="loading">
            <td colspan="4" style="text-align: center; padding: 20px">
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
    </n-card>

    <!-- 图片详情弹窗 -->
    <ImageDetailModal 
      v-model:show="showDetailModal" 
      :image-data="selectedImage"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useMessage } from 'naive-ui'
import { http } from '@/utils/request'
import ImageDetailModal from '@/components/ImageDetailModal.vue'

// 响应式数据
const likedImages = ref([])
const currentPage = ref(1)
const totalPages = ref(0)
const loading = ref(false)

// 详情弹窗相关
const showDetailModal = ref(false)
const selectedImage = ref(null)

// 使用 naive-ui 的 message
const message = useMessage()

// 获取我喜欢的图片列表
const fetchLikedImages = async (page = 0) => {
  try {
    loading.value = true
    
    const response = await http.get('/images/liked', {
      page: page,
      size: 10
    })

    // 检查响应状态
    if (response.status !== 200) {
      throw new Error(`服务器错误: ${response.statusText}`)
    }

    const data = response.data

    // 检查业务逻辑状态码
    if (data.code !== 0) {
      const errorMsg = `服务器错误: ${data.message || '获取喜欢的图片列表失败'}`
      message.error(errorMsg)
      return
    }

    // 更新数据
    likedImages.value = data.data.content || []
    totalPages.value = data.data.page.totalPages || 0
    
  } catch (error) {
    console.error('获取喜欢的图片列表失败:', error)
    // 网络错误或其他异常时的处理
    message.error(`服务器错误: ${error.message || '网络请求失败，请稍后重试'}`)
  } finally {
    loading.value = false
  }
}

// 处理分页变化
const handlePageChange = (page) => {
  // naive-ui 的分页从1开始，API从0开始
  fetchLikedImages(page - 1)
}

// 打开详情弹窗
const openDetailModal = (image) => {
  selectedImage.value = image
  showDetailModal.value = true
}

// 组件挂载时获取数据
onMounted(() => {
  fetchLikedImages(0)
})
</script>

<style scoped>
.my-favorites {
  padding: 20px;
}
</style>
