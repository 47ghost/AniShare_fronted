<template>
  <div class="user-management">
    <h1>用户管理</h1>
    
    <!-- 权限不足提示 -->
    <div v-if="permissionDenied" class="permission-denied">
      <n-alert title="权限不足" type="error">
        您没有权限访问此页面
      </n-alert>
    </div>
    
    <!-- 用户表格 -->
    <div v-else-if="users.length > 0" class="table-container">
             <n-data-table
         :bordered="true"
         :single-line="false"
         :columns="columns"
         :data="users"
         :pagination="false"
       />
    </div>
    
    <!-- 加载状态 -->
    <div v-else-if="loading" class="loading">
      <n-spin size="large" />
      <p>正在加载用户数据...</p>
    </div>
    
    <!-- 空状态 -->
    <div v-else class="empty-state">
      <p>暂无用户数据</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, h } from 'vue'
import { NDataTable, NAlert, NSpin, NTag, NButton } from 'naive-ui'
import { http } from '@/utils/request'
import { createDiscreteApi } from 'naive-ui'

const { message } = createDiscreteApi(['message'])

// 响应式数据
const users = ref([])
const loading = ref(true)
const permissionDenied = ref(false)

// 创建表格列配置
const createColumns = () => {
  return [
    {
      title: 'ID',
      key: 'id',
      width: 80
    },
    {
      title: '用户名',
      key: 'username',
      width: 120
    },
    {
      title: '头像',
      key: 'avatar',
      width: 100,
      render(row) {
        if (row.avatar) {
          return h('img', {
            src: row.avatar,
            alt: row.username,
            style: {
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              objectFit: 'cover'
            }
          })
        } else {
          return h('div', {
            style: {
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              backgroundColor: '#f0f0f0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              color: '#999'
            }
          }, '无头像')
        }
      }
    },
         {
       title: '个人简介',
       key: 'bio',
       width: 300,
       render(row) {
         return row.bio || '暂无简介'
       }
     },
    {
      title: '角色',
      key: 'role',
      width: 100,
      render(row) {
        return h(NTag, {
          type: row.role === 'admin' ? 'error' : 'info',
          bordered: false
        }, {
          default: () => row.role || 'user'
        })
      }
    },
    {
      title: '创建时间',
      key: 'createdAt',
      width: 180,
      render(row) {
        return new Date(row.createdAt).toLocaleString('zh-CN')
      }
    },
    {
      title: '更新时间',
      key: 'updatedAt',
      width: 180,
      render(row) {
        return new Date(row.updatedAt).toLocaleString('zh-CN')
      }
    }
  ]
}

const columns = createColumns()

// 获取用户列表
const fetchUsers = async () => {
  try {
    loading.value = true
    const response = await http.get('/users')
    const result = response.data
    
    if (result.code === 0) {
      users.value = result.data
    } else {
      message.error(result.message || '获取用户列表失败')
    }
  } catch (error) {
    console.error('获取用户列表失败:', error)
    
    // 处理401权限不足
    if (error.response && error.response.status === 401) {
      permissionDenied.value = true
    } else {
      message.error('网络错误，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 组件挂载时获取数据
onMounted(() => {
  fetchUsers()
})
</script>

<style scoped>
.user-management {
  padding: 20px;
  max-width: 1200px;
  margin: 0;
}

.user-management h1 {
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: bold;
}

.permission-denied {
  margin-top: 20px;
}

.table-container {
  margin-top: 20px;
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

.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #999;
  font-size: 14px;
}
</style> 