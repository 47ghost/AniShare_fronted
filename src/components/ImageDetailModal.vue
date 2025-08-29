<template>
  <!-- 图片详情弹窗 -->
  <n-modal v-model:show="showModal" preset="card" style="width: 90vw; max-width: 1200px;">
    <div class="image-detail">
      <div class="image-detail-left">
        <img 
          :src="imageData?.url" 
          :alt="`图片 ${imageData?.id}`"
          class="detail-image"
        />
      </div>
      <div class="image-detail-right">
        <h3>测试两个大字</h3>
        <p>右侧内容目前为固定测试内容，等待后端接口完成</p>
      </div>
    </div>
  </n-modal>
</template>

<script setup>
import { computed } from 'vue'
import { NModal } from 'naive-ui'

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

// 计算属性，用于双向绑定
const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
})
</script>

<style scoped>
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
