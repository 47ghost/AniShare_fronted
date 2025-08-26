<template>
  <div class="personal-profile">
    <h1>个人资料</h1>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="loading">
      <n-spin size="large" />
      <p>正在加载个人资料...</p>
    </div>
    
         <!-- 权限不足提示 -->
     <div v-if="permissionDenied" class="permission-denied">
       <n-alert title="权限不足" type="error">
         您没有权限访问此页面
       </n-alert>
     </div>
     
     <!-- 个人资料表单 -->
     <div v-else-if="profile" class="profile-form">
       <n-card title="基本信息" class="profile-card">
        <n-form
          ref="formRef"
          :model="formData"
          :rules="rules"
          label-placement="left"
          label-width="100"
          require-mark-placement="right-hanging"
        >
          <!-- 头像 -->
          <n-form-item label="头像">
            <div class="avatar-section">
              <div class="avatar-display">
                <img 
                  v-if="formData.avatar" 
                  :src="formData.avatar" 
                  alt="头像"
                  class="avatar-image"
                />
                <div v-else class="avatar-placeholder">
                  <n-icon size="40">
                    <PersonOutline />
                  </n-icon>
                </div>
              </div>
              <n-button @click="handleAvatarUpload" type="primary" size="small">
                更换头像
              </n-button>
            </div>
          </n-form-item>
          
                     <!-- 用户名 -->
           <n-form-item label="用户名" path="username">
             <n-input 
               v-model:value="formData.username" 
               placeholder="请输入用户名"
             />
           </n-form-item>
          
                     <!-- 密码 -->
           <n-form-item label="密码" path="password">
             <div class="password-section">
               <n-input 
                 v-model:value="formData.password" 
                 type="password"
                 placeholder="********"
                 :disabled="true"
               />
               <n-button @click="showPasswordDialog = true" type="primary" size="small">
                 修改密码
               </n-button>
             </div>
             <template #feedback>
               <span class="password-hint">点击修改密码按钮进行密码修改</span>
             </template>
           </n-form-item>
          
          <!-- 个人简介 -->
          <n-form-item label="个人简介" path="bio">
            <n-input 
              v-model:value="formData.bio" 
              type="textarea"
              placeholder="请输入个人简介"
              :rows="3"
            />
          </n-form-item>
          
          <!-- 角色 -->
          <n-form-item label="角色" path="role">
            <n-input 
              v-model:value="formData.role" 
              placeholder="角色"
              :disabled="true"
            />
          </n-form-item>
          
          <!-- 创建时间 -->
          <n-form-item label="创建时间" path="createdAt">
            <n-input 
              v-model:value="formData.createdAt" 
              placeholder="创建时间"
              :disabled="true"
            />
          </n-form-item>
          
          <!-- 更新时间 -->
          <n-form-item label="更新时间" path="updatedAt">
            <n-input 
              v-model:value="formData.updatedAt" 
              placeholder="更新时间"
              :disabled="true"
            />
          </n-form-item>
          
          <!-- 操作按钮 -->
          <n-form-item>
            <n-space>
              <n-button type="primary" @click="handleSave" :loading="saving">
                保存修改
              </n-button>
              <n-button @click="handleReset">
                重置
              </n-button>
            </n-space>
          </n-form-item>
        </n-form>
      </n-card>
    </div>
    
              <!-- 错误状态 -->
     <div v-else-if="!permissionDenied" class="error-state">
       <n-alert title="加载失败" type="error">
         无法加载个人资料，请稍后重试
       </n-alert>
     </div>
   </div>
   
   <!-- 修改密码对话框 -->
   <n-modal v-model:show="showPasswordDialog" preset="dialog" title="修改密码">
     <n-form
       ref="passwordFormRef"
       :model="passwordForm"
       :rules="passwordRules"
       label-placement="left"
       label-width="100"
     >
       <n-form-item label="原密码" path="originalPassword">
         <n-input
           v-model:value="passwordForm.originalPassword"
           type="password"
           placeholder="请输入原密码"
           show-password-on="click"
         />
       </n-form-item>
       
       <n-form-item label="新密码" path="newPassword">
         <n-input
           v-model:value="passwordForm.newPassword"
           type="password"
           placeholder="请输入新密码"
           show-password-on="click"
         />
       </n-form-item>
       
       <n-form-item label="确认密码" path="confirmPassword">
         <n-input
           v-model:value="passwordForm.confirmPassword"
           type="password"
           placeholder="请再次输入新密码"
           show-password-on="click"
         />
       </n-form-item>
     </n-form>
     
     <template #action>
       <n-space>
         <n-button @click="showPasswordDialog = false">取消</n-button>
         <n-button type="primary" @click="handlePasswordChange" :loading="changingPassword">
           确认修改
         </n-button>
       </n-space>
     </template>
   </n-modal>
 </template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import { NCard, NForm, NFormItem, NInput, NButton, NSpace, NSpin, NAlert, NIcon, NModal } from 'naive-ui'
import { PersonOutline } from '@vicons/ionicons5'
import { http } from '@/utils/request'
import { setLoginUser } from '@/utils/jwtUtils'
import { createDiscreteApi } from 'naive-ui'

const { message } = createDiscreteApi(['message'])

// 响应式数据
const loading = ref(true)
const saving = ref(false)
const profile = ref(null)
const formRef = ref(null)
const permissionDenied = ref(false)
const showPasswordDialog = ref(false)
const changingPassword = ref(false)
const passwordFormRef = ref(null)

// 表单数据
const formData = reactive({
  id: '',
  username: '',
  password: '',
  avatar: '',
  bio: '',
  role: '',
  createdAt: '',
  updatedAt: ''
})

// 表单验证规则
const rules = {
  username: {
    required: true,
    message: '请输入用户名',
    trigger: 'blur'
  },
  bio: {
    max: 255,
    message: '个人简介不能超过255个字符',
    trigger: 'blur'
  }
}

// 密码表单数据
const passwordForm = reactive({
  originalPassword: '',
  newPassword: '',
  confirmPassword: ''
})

// 密码表单验证规则
const passwordRules = {
  originalPassword: {
    required: true,
    message: '请输入原密码',
    trigger: 'blur'
  },
  newPassword: {
    required: true,
    message: '请输入新密码',
    trigger: 'blur',
    validator: (rule, value) => {
      if (!value) {
        return new Error('请输入新密码')
      }
      if (value.length > 20) {
        return new Error('密码长度不能超过20位')
      }
      return true
    }
  },
  confirmPassword: {
    required: true,
    message: '请确认新密码',
    trigger: 'blur',
    validator: (rule, value) => {
      if (!value) {
        return new Error('请确认新密码')
      }
      if (value !== passwordForm.newPassword) {
        return new Error('两次输入的密码不一致')
      }
      return true
    }
  }
}

// 获取个人资料
const fetchProfile = async () => {
  try {
    loading.value = true
    const response = await http.get('/profile')
    const result = response.data
    
    if (result.code === 0) {
      profile.value = result.data
             // 填充表单数据
       Object.assign(formData, {
         id: result.data.id,
         username: result.data.username,
         password: '********', // 密码隐藏
         avatar: result.data.avatar,
         bio: result.data.bio || '',
         role: result.data.role,
         createdAt: new Date(result.data.createdAt).toLocaleString('zh-CN'),
         updatedAt: new Date(result.data.updatedAt).toLocaleString('zh-CN')
       })
       
       // 保存原始数据用于更新
       profile.value = { ...result.data }
    } else {
      message.error(result.message || '获取个人资料失败')
    }
  } catch (error) {
    console.error('获取个人资料失败:', error)
    
    // 错误处理：首先判断result.code，第二判断status状态码
    if (error.response) {
      if (error.response.status === 401) {
        // 401状态码，显示权限不足，不加载表单
        permissionDenied.value = true
        message.error('权限不足，请重新登录')
        return
      } else if (error.response.data && error.response.data.code !== undefined) {
        // 有result.code的情况
        message.error(error.response.data.message || '获取个人资料失败')
      } else {
        // 其他HTTP错误
        message.error('网络错误，请稍后重试')
      }
    } else {
      // 网络错误
      message.error('网络错误，请稍后重试')
    }
  } finally {
    loading.value = false
  }
}

// 保存修改
const handleSave = async () => {
  try {
    saving.value = true
    
    // 表单验证
    if (!formData.username.trim()) {
      message.error('请输入用户名')
      return
    }
    
    // 构建更新数据
    const updateData = {
      id: profile.value.id,
      username: formData.username.trim(),
      password: profile.value.password, // 保持原密码
      avatar: formData.avatar,
      bio: formData.bio,
      role: profile.value.role, // 保持原角色
      createdAt: profile.value.createdAt,
      updatedAt: profile.value.updatedAt
    }
    
    const response = await http.put('/profile', updateData)
    const result = response.data
    
         if (result.code === 0) {
       message.success('保存成功！')
       
       // 如果返回了新的token，更新本地存储
       if (result.data && result.data.token) {
         setLoginUser(result.data)
       }
       
       // 触发localStorage变化事件，通知App.vue更新用户信息
       window.dispatchEvent(new StorageEvent('storage', {
         key: 'LoginUser',
         newValue: localStorage.getItem('LoginUser'),
         oldValue: localStorage.getItem('LoginUser'),
         storageArea: localStorage
       }))
       
       // 重新获取最新数据
       await fetchProfile()
     } else {
       message.error(result.message || '保存失败')
     }
  } catch (error) {
    console.error('保存失败:', error)
    
    // 错误处理：首先判断result.code，第二判断status状态码
    if (error.response) {
      if (error.response.status === 401) {
        // 401状态码，显示权限不足
        message.error('权限不足，请重新登录')
      } else if (error.response.data && error.response.data.code !== undefined) {
        // 有result.code的情况
        message.error(error.response.data.message || '保存失败')
      } else {
        // 其他HTTP错误
        message.error('网络错误，请稍后重试')
      }
    } else {
      // 网络错误
      message.error('网络错误，请稍后重试')
    }
  } finally {
    saving.value = false
  }
}

// 重置表单
const handleReset = () => {
  if (profile.value) {
    Object.assign(formData, {
      username: profile.value.username || '',
      bio: profile.value.bio || '',
      avatar: profile.value.avatar || ''
    })
    message.info('已重置为原始数据')
  }
}

// 更换头像
const handleAvatarUpload = () => {
  // 创建文件输入元素
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = 'image/*'
  input.style.display = 'none'
  
  input.onchange = async (event) => {
    const file = event.target.files[0]
    if (!file) return
    
    // 文件类型验证
    if (!file.type.startsWith('image/')) {
      message.error('请选择图片文件')
      return
    }
    
    // 文件大小验证（10MB = 10 * 1024 * 1024 bytes）
    if (file.size > 10 * 1024 * 1024) {
      message.error('图片大小不能超过10MB')
      return
    }
    
         try {
       // 创建FormData
       const uploadFormData = new FormData()
       uploadFormData.append('file', file)
       
       const response = await http.post('/uploadavatar', uploadFormData)
       
       const result = response.data
       
       if (result.code === 0) {
         message.success('头像上传成功！')
         // 更新头像URL
         formData.avatar = result.data
         if (profile.value) {
           profile.value.avatar = result.data
         }
       } else {
         message.error(result.message || '头像上传失败')
       }
     } catch (error) {
       console.error('头像上传失败:', error)
       
       // 错误处理：首先判断result.code，第二判断status状态码
       if (error.response) {
         if (error.response.status === 401) {
           // 401状态码，显示权限不足
           message.error('权限不足，请重新登录')
         } else if (error.response.data && error.response.data.code !== undefined) {
           // 有result.code的情况
           message.error(error.response.data.message || '头像上传失败')
         } else {
           // 其他HTTP错误
           message.error('头像上传失败，请稍后重试')
         }
       } else {
         // 网络错误
         message.error('头像上传失败，请稍后重试')
       }
     }
  }
  
     // 触发文件选择
   document.body.appendChild(input)
   input.click()
   document.body.removeChild(input)
 }
 
 // 修改密码
 const handlePasswordChange = async () => {
   try {
     // 表单验证
     if (!passwordForm.originalPassword.trim()) {
       message.error('请输入原密码')
       return
     }
     if (!passwordForm.newPassword.trim()) {
       message.error('请输入新密码')
       return
     }
     if (!passwordForm.confirmPassword.trim()) {
       message.error('请确认新密码')
       return
     }
     if (passwordForm.newPassword.length > 20) {
       message.error('密码长度不能超过20位')
       return
     }
     if (passwordForm.newPassword !== passwordForm.confirmPassword) {
       message.error('两次输入的密码不一致')
       return
     }
     
     changingPassword.value = true
     
     const response = await http.put('/profile/password', {
       originalPassword: passwordForm.originalPassword.trim(),
       newPassword: passwordForm.newPassword.trim()
     })
     
     const result = response.data
     
            if (result.code === 0) {
         message.success('密码修改成功！')
         
         // 更新本地存储
         if (result.data && result.data.token) {
           setLoginUser(result.data)
         }
         
         // 触发localStorage变化事件，通知App.vue更新用户信息
         window.dispatchEvent(new StorageEvent('storage', {
           key: 'LoginUser',
           newValue: localStorage.getItem('LoginUser'),
           oldValue: localStorage.getItem('LoginUser'),
           storageArea: localStorage
         }))
         
         // 关闭对话框并清空表单
         showPasswordDialog.value = false
         Object.assign(passwordForm, {
           originalPassword: '',
           newPassword: '',
           confirmPassword: ''
         })
       } else {
         message.error(result.message || '密码修改失败')
       }
   } catch (error) {
     console.error('密码修改失败:', error)
     
     // 错误处理：首先判断result.code，第二判断status状态码
     if (error.response) {
       if (error.response.status === 401) {
         // 401状态码，显示权限不足
         message.error('无身份认证的访问')
       } else if (error.response.data && error.response.data.code !== undefined) {
         // 有result.code的情况
         message.error(error.response.data.message || '密码修改失败')
       } else {
         // 其他HTTP错误
         message.error('网络错误，请稍后重试')
       }
     } else {
       // 网络错误
       message.error('网络错误，请稍后重试')
     }
   } finally {
     changingPassword.value = false
   }
 }

// 组件挂载时获取数据
onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.personal-profile {
  padding: 20px;
  max-width: 800px;
  margin: 0;
}

.personal-profile h1 {
  margin-bottom: 30px;
  color: #333;
  font-size: 24px;
  font-weight: bold;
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

.profile-card {
  margin-top: 20px;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.avatar-display {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 2px solid #e0e0e0;
}

.avatar-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background-color: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #999;
}

.password-hint {
  font-size: 12px;
  color: #999;
}

.password-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.error-state {
  margin-top: 20px;
}
</style> 