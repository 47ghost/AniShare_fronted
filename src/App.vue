<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { NLayout, NLayoutHeader, NLayoutContent, NMenu, NSpace, NButton, NMessageProvider, NDialogProvider } from 'naive-ui'
import { useRouter, useRoute } from 'vue-router'
import { ref, computed, watch, onMounted } from 'vue'
import { isLoggedIn as checkLoginStatus, getUsername } from '@/utils/jwtUtils'
import { logout } from '@/api/auth'

const router = useRouter()
const route = useRoute()

// 登录状态管理
const isLoggedIn = ref(false)
const username = ref('')

// 检查登录状态
const checkStatus = () => {
  isLoggedIn.value = checkLoginStatus()
  if (isLoggedIn.value) {
    username.value = getUsername() || ''
  } else {
    username.value = ''
  }
}

// 登录功能
const handleLogin = () => {
  checkStatus()
  router.push('/')
}

// 登出功能
const handleLogout = async () => {
  try {
    await logout()
    checkStatus()
    router.push('/')
  } catch (error) {
    console.error('登出失败:', error)
    // 即使登出API失败，也要清除本地状态
    checkStatus()
    router.push('/')
  }
}

// 组件挂载时检查登录状态
onMounted(() => {
  checkStatus()
})

// 监听localStorage变化，实时更新登录状态
window.addEventListener('storage', (e) => {
  if (e.key === 'LoginUser') {
    checkStatus()
  }
})

// 根据当前路由计算激活的菜单项
const activeKey = computed(() => {
  const path = route.path
  if (path === '/') return 'home'
  if (path === '/gallery') return 'gallery'
  if (path === '/resources') return 'resources'
  if (path === '/profile') return 'profile'
  return 'home'
})

const menuOptions = [
  {
    label: '主页',
    key: 'home'
  },
  {
    label: '图库',
    key: 'gallery'
  },
  {
    label: '资源',
    key: 'resources'
  },
  {
    label: '个人',
    key: 'profile'
  }
]

const handleMenuClick = (key) => {
  const routeMap = {
    'home': '/',
    'gallery': '/gallery',
    'resources': '/resources',
    'profile': '/profile'
  }
  
  if (routeMap[key]) {
    router.push(routeMap[key])
  }
}
</script>

<template>
  <n-message-provider>
    <n-dialog-provider>
      <div class="app-container">
        <n-layout-header class="fixed-header">
          <div style="display: flex; align-items: center; height: 100%;">
            <!-- 左侧：图标 + 项目名 -->
            <div style="display: flex; align-items: center; width: 200px;">
               <img alt="AniShare logo" src="@/assets/title.png" width="50" height="50" style="margin-right: 12px;" /> 
              <span style="font-size: 22px; font-weight: bold; color: white; text-shadow: 0 2px 4px rgba(0,0,0,0.3);">AniShare</span>
            </div>

            <!-- 中间：导航菜单 -->
            <div style="flex: 1; display: flex; justify-content: center; align-items: center;">
              <n-menu 
                mode="horizontal" 
                :options="menuOptions" 
                :value="activeKey"
                @update:value="handleMenuClick"
                style="background: transparent; font-size: 18px; font-weight: 600;"
                :theme-overrides="{
                  itemTextColor: 'white',
                  itemTextColorHover: '#f0f0f0',
                  itemTextColorActive: '#ffffff',
                  itemTextColorActiveHover: '#ffffff',
                  itemColorActive: 'rgba(255,255,255,0.3)',
                  itemColorActiveHover: 'rgba(255,255,255,0.4)',
                  itemColorHover: 'rgba(255,255,255,0.15)',
                  itemPadding: '20px 32px',
                  itemHeight: '60px'
                }"
              />
            </div>

            <!-- 右侧：用户登录/登出 -->
            <div style="width: 300px; display: flex; justify-content: flex-end; align-items: center;">
              <span v-if="isLoggedIn" class="username-display">
                欢迎，{{ username }}
              </span>
              <div class="auth-buttons">
                <router-link v-if="!isLoggedIn" to="/login" class="login-button">
                  登录
                </router-link>
                <button v-else @click="handleLogout" class="logout-button">
                  登出
                </button>
              </div>
            </div>
          </div>
        </n-layout-header>

        <div class="content-container">
          <router-view :isLoggedIn="isLoggedIn" @login="handleLogin" @logout="handleLogout" />
        </div>
      </div>
    </n-dialog-provider>
  </n-message-provider>
</template>

<style>
body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

#app {
  height: 100vh;
}

.app-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.fixed-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 70px;
  padding: 0 32px;
  background: linear-gradient(135deg, #43e499c4 0%, #1b9e22 100%);
  z-index: 1000;
  flex-shrink: 0;
}

.content-container {
  margin-top: 70px;
  flex: 1;
  overflow-y: auto;
}

/* 自定义菜单样式 */
.n-menu .n-menu-item {
  font-size: 18px !important;
  font-weight: 600 !important;
  margin: 0 8px !important;
}

.n-menu .n-menu-item-content {
  padding: 20px 32px !important;
  height: 60px !important;
  display: flex !important;
  align-items: center !important;
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
}

.n-menu .n-menu-item-content__text {
  font-size: 18px !important;
  font-weight: 600 !important;
}

/* 激活状态样式 */
.n-menu .n-menu-item-content.n-menu-item-content--selected {
  background: rgba(255, 255, 255, 0.25) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1) !important;
}

.n-menu .n-menu-item-content:hover {
  background: rgba(255, 255, 255, 0.2) !important;
  transform: translateY(-1px) !important;
}

/* 自定义登录按钮样式 */
.login-button {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  padding: 8px 24px;
  font-size: 18px;
  font-weight: 600;
  text-decoration: none;
  border-radius: 8px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.login-button:hover {
  background: rgba(255, 255, 255, 0.3);
  border: 2px solid white;
  color: white;
  text-decoration: none;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.login-button:active {
  background: rgba(255, 255, 255, 0.4);
  transform: translateY(0);
}

/* 自定义登出按钮样式 */
.logout-button {
  display: inline-block;
  background: rgba(255, 255, 255, 0.2);
  border: 2px solid white;
  color: white;
  padding: 8px 24px;
  font-size: 18px;
  font-weight: 600;
  border-radius: 8px;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  cursor: pointer;
}

.logout-button:hover {
  background: rgba(255, 255, 255, 0.3);
  border: 2px solid white;
  color: white;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.logout-button:active {
  background: rgba(255, 255, 255, 0.4);
  transform: translateY(0);
}

/* 用户名显示样式 */
.username-display {
  color: white;
  font-size: 16px;
  font-weight: 600;
  margin-right: 16px;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 认证按钮容器 */
.auth-buttons {
  flex-shrink: 0;
  min-width: 80px;
}
</style>
