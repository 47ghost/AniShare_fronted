<template>
  <div class="login">
    <!-- 背景图 -->
    <div class="background-image"></div>
    
    <div class="content-wrapper">
      <div class="login-card">
        <div class="card-header">
          <h2>{{ isLoginMode ? '登录' : '注册' }}</h2>
          <p class="subtitle">{{ isLoginMode ? '欢迎回到 AniShare' : '加入 AniShare 社区' }}</p>
        </div>

        <!-- 登录表单 -->
        <form v-if="isLoginMode" @submit.prevent="handleLogin" class="form" novalidate>
          <div class="form-group">
            <label for="login-username">用户名</label>
            <input 
              id="login-username"
              v-model="loginForm.username" 
              type="text" 
              placeholder="请输入用户名"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="login-password">密码</label>
            <input 
              id="login-password"
              v-model="loginForm.password" 
              type="password" 
              placeholder="请输入密码"
              required
            />
          </div>
          
          <button type="submit" class="submit-btn">
            登录
          </button>
        </form>

        <!-- 注册表单 -->
        <form v-else @submit.prevent="handleRegister" class="form">
          <div class="form-group">
            <label for="register-username">用户名</label>
            <input 
              id="register-username"
              v-model="registerForm.username" 
              type="text" 
              placeholder="请输入用户名"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="register-password">密码</label>
            <input 
              id="register-password"
              v-model="registerForm.password" 
              type="password" 
              placeholder="请输入密码"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="register-confirm-password">确认密码</label>
            <input 
              id="register-confirm-password"
              v-model="registerForm.confirmPassword" 
              type="password" 
              placeholder="请再次输入密码"
              required
            />
          </div>
          
          <div class="form-group">
            <label for="register-activation-code">激活码</label>
            <input 
              id="register-activation-code"
              v-model="registerForm.activationCode" 
              type="text" 
              placeholder="请输入激活码"
              required
            />
          </div>
          
          <button type="submit" class="submit-btn">
            注册
          </button>
        </form>

        <!-- 切换按钮 -->
        <div class="switch-mode">
          <p>
            {{ isLoginMode ? '还没有账号？' : '已有账号？' }}
            <button @click="toggleMode" class="switch-btn">
              {{ isLoginMode ? '立即注册' : '立即登录' }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login, register } from '@/api/auth'
import { createDiscreteApi } from 'naive-ui'

const { message } = createDiscreteApi(['message'])

const router = useRouter()

// 定义props和emits
const props = defineProps({
  isLoggedIn: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['login'])

// 表单模式切换
const isLoginMode = ref(true)

// 登录表单数据
const loginForm = ref({
  username: '',
  password: ''
})

// 注册表单数据
const registerForm = ref({
  username: '',
  password: '',
  confirmPassword: '',
  activationCode: ''
})

// 切换登录/注册模式
const toggleMode = () => {
  isLoginMode.value = !isLoginMode.value
  // 清空表单数据
  if (isLoginMode.value) {
    registerForm.value = {
      username: '',
      password: '',
      confirmPassword: '',
      activationCode: ''
    }
  } else {
    loginForm.value = {
      username: '',
      password: ''
    }
  }
}

// 登录处理
const handleLogin = async () => {
  // 表单验证
  if (!loginForm.value.username.trim()) {
    message.error('请输入用户名')
    return
  }
  
  if (!loginForm.value.password.trim()) {
    message.error('请输入密码')
    return
  }
  
  try {
    const result = await login({
      username: loginForm.value.username.trim(),
      password: loginForm.value.password
    })
    
    if (result.success) {
      emit('login')
      router.push('/')
    }
  } catch (error) {
    console.error('登录失败:', error)
  }
}

// 注册处理
const handleRegister = async () => {
  // 表单验证
  if (!registerForm.value.username.trim()) {
    message.error('请输入用户名')
    return
  }
  
  if (!registerForm.value.password.trim()) {
    message.error('请输入密码')
    return
  }
  
  if (!registerForm.value.confirmPassword.trim()) {
    message.error('请确认密码')
    return
  }
  
  if (!registerForm.value.activationCode.trim()) {
    message.error('请输入激活码')
    return
  }
  
  // 验证密码一致性
  if (registerForm.value.password !== registerForm.value.confirmPassword) {
    message.error('两次输入的密码不一致')
    return
  }
  
  try {
    const result = await register({
      username: registerForm.value.username.trim(),
      password: registerForm.value.password,
      activationCode: registerForm.value.activationCode.trim()
    })
    
    if (result.success) {
      // 注册成功，切换到登录模式
      isLoginMode.value = true
      loginForm.value = {
        username: registerForm.value.username.trim(),
        password: ''
      }
    }
  } catch (error) {
    console.error('注册失败:', error)
  }
}
</script>

<style scoped>
.login {
  position: relative;
  min-height: calc(100vh - 70px);
  margin-top: -70px;
  padding-top: 70px;
  overflow: hidden;
}

.background-image {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: url('@/resources/background.png') no-repeat center top;
  background-size: cover;
  z-index: 1;
}

.background-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 2;
}

.content-wrapper {
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 70px);
  padding: 40px 20px;
  z-index: 3;
}

.login-card {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 16px;
  padding: 40px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(255, 255, 255, 0.3);
  width: 100%;
  max-width: 400px;
  min-height: 500px;
  display: flex;
  flex-direction: column;
}

.card-header {
  text-align: center;
  margin-bottom: 30px;
}

.card-header h2 {
  font-size: 2rem;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 8px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.subtitle {
  font-size: 1rem;
  color: rgba(255, 255, 255, 0.8);
  margin: 0;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.form {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #ffffff;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.form-group input {
  padding: 12px 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  font-size: 1rem;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.form-group input::placeholder {
  color: rgba(255, 255, 255, 0.6);
}

.form-group input:focus {
  outline: none;
  border-color: rgba(255, 255, 255, 0.8);
  background: rgba(255, 255, 255, 0.2);
  box-shadow: 0 0 0 3px rgba(255, 255, 255, 0.1);
}

.submit-btn {
  margin-top: 20px;
  padding: 12px 24px;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid rgba(255, 255, 255, 0.8);
  color: #ffffff;
  font-size: 1.1rem;
  font-weight: 600;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.submit-btn:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.submit-btn:active {
  transform: translateY(0);
}

.switch-mode {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}

.switch-mode p {
  margin: 0;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.switch-btn {
  background: none;
  border: none;
  color: #ffffff;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
}

.switch-btn:hover {
  color: rgba(255, 255, 255, 0.8);
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.7);
}

@media (max-width: 480px) {
  .login-card {
    padding: 30px 20px;
    margin: 0 10px;
  }
  
  .card-header h2 {
    font-size: 1.8rem;
  }
  
  .form-group input {
    padding: 10px 14px;
  }
}
</style> 