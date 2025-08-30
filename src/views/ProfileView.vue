<template>
  <div class="profile-container">
    <n-layout has-sider>
      <!-- 左侧菜单栏 -->
      <n-layout-sider
        bordered
        collapse-mode="width"
        :collapsed-width="64"
        :width="240"
        :collapsed="collapsed"
        show-trigger
        @collapse="collapsed = true"
        @expand="collapsed = false"
      >
        <n-menu
          :collapsed="collapsed"
          :collapsed-width="64"
          :collapsed-icon-size="22"
          :options="menuOptions"
          v-model:value="activeKey"
          @update:value="handleMenuSelect"
        />
      </n-layout-sider>

      <!-- 右侧功能区 -->
      <n-layout>
        <div class="content-area">
          <component :is="currentComponent" v-if="currentComponent" />
        </div>
      </n-layout>
    </n-layout>
  </div>
</template>

<script setup>
import { ref, shallowRef, h, onMounted } from 'vue'
import { NMenu, NLayout, NLayoutSider } from 'naive-ui'
import { 
  PersonOutline, 
  PeopleOutline, 
  ShieldCheckmarkOutline,
  ImageOutline,
  DocumentTextOutline,
  CreateOutline,
  SettingsOutline,
  HeartOutline
} from '@vicons/ionicons5'

// 当前激活的菜单项
const activeKey = ref('profile')

// 当前显示的组件
const currentComponent = shallowRef(null)

// 菜单折叠状态
const collapsed = ref(false)

// 菜单选项配置
const menuOptions = [
  {
    label: '个人资料',
    key: 'profile',
    icon: renderIcon(PersonOutline)
  },
  {
    label: '用户管理',
    key: 'user-management',
    icon: renderIcon(PeopleOutline)
  },
  {
    label: '审核',
    key: 'review',
    icon: renderIcon(ShieldCheckmarkOutline)
  },
  {
    label: '上传图片',
    key: 'upload-image',
    icon: renderIcon(ImageOutline)
  },
  {
    label: '上传资源',
    key: 'upload-resource',
    icon: renderIcon(DocumentTextOutline)
  },
  {
    label: '个人投稿',
    key: 'personal-submissions',
    icon: renderIcon(CreateOutline)
  },
  {
    label: '我的喜欢',
    key: 'my-favorites',
    icon: renderIcon(HeartOutline)
  },
  {
    label: '设置',
    key: 'settings',
    icon: renderIcon(SettingsOutline)
  }
]

// 渲染图标的函数
function renderIcon(icon) {
  return () => h(icon)
}

// 菜单选择处理
function handleMenuSelect(key) {
  activeKey.value = key
  loadComponent(key)
}

// 动态加载组件
async function loadComponent(key) {
  try {
    switch (key) {
      case 'profile':
        const profileModule = await import('./profile/PersonalProfile.vue')
        currentComponent.value = profileModule.default
        break
      case 'user-management':
        const userModule = await import('./profile/UserManagement.vue')
        currentComponent.value = userModule.default
        break
      case 'review':
        const reviewModule = await import('./profile/Review.vue')
        currentComponent.value = reviewModule.default
        break
      case 'upload-image':
        const imageModule = await import('./profile/UploadImage.vue')
        currentComponent.value = imageModule.default
        break
      case 'upload-resource':
        const resourceModule = await import('./profile/UploadResource.vue')
        currentComponent.value = resourceModule.default
        break
      case 'personal-submissions':
        const submissionsModule = await import('./profile/PersonalSubmissions.vue')
        currentComponent.value = submissionsModule.default
        break
      case 'my-favorites':
        const favoritesModule = await import('./profile/MyFavorites.vue')
        currentComponent.value = favoritesModule.default
        break
      case 'settings':
        const settingsModule = await import('./profile/Settings.vue')
        currentComponent.value = settingsModule.default
        break
    }
  } catch (error) {
    console.error('加载组件失败:', error)
  }
}

// 初始化时加载个人资料组件
onMounted(() => {
  loadComponent('profile')
})
</script>

<style scoped>
.profile-container {
  min-height: calc(100vh - 70px);
}

.content-area {
  padding: 24px;
  overflow-y: auto;
  background: #ffffff;
  margin: 16px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 增大菜单项的上下间隔 */
:deep(.n-menu-item) {
  margin: 8px 0;
  padding: 12px 8px;
  border-radius: 0;
}

:deep(.n-menu-item-content) {
  padding: 8px 0;
}

:deep(.n-menu-item--selected) {
  margin: 8px 0;
  padding: 12px 8px;
  border-radius: 0;
}

/* 修复收缩时图标不可见的问题 */
:deep(.n-menu--collapsed .n-menu-item) {
  padding: 12px 4px;
  margin: 8px 2px;
  justify-content: center;
  border-radius: 0;
}

:deep(.n-menu--collapsed .n-menu-item--selected) {
  padding: 12px 4px;
  margin: 8px 2px;
  justify-content: center;
  border-radius: 0;
}

:deep(.n-menu--collapsed .n-menu-item-content) {
  justify-content: center;
}

/* 确保图标在收缩时居中显示 */
:deep(.n-menu--collapsed .n-menu-item-content__icon) {
  margin: 0;
  display: flex;
  justify-content: center;
  align-items: center;
}

/* 减少左侧空白 */
:deep(.n-menu) {
  padding-left: 8px;
  padding-right: 8px;
}

:deep(.n-menu--collapsed) {
  padding-left: 4px;
  padding-right: 4px;
}

/* 确保图标可见 */
:deep(.n-menu-item-content__icon) {
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
}

:deep(.n-menu--collapsed .n-menu-item-content__icon) {
  min-width: 24px;
  width: 24px;
  height: 24px;
}

/* 修复选中状态的背景覆盖 */
:deep(.n-menu-item--selected .n-menu-item-content) {
  background-color: var(--n-item-color-active);
  border-radius: 0;
}

:deep(.n-menu-item--selected .n-menu-item-content__text) {
  color: var(--n-item-text-color-active);
}

/* 确保选中状态完全覆盖 */
:deep(.n-menu-item--selected) {
  background-color: transparent;
}

:deep(.n-menu-item--selected .n-menu-item-content) {
  margin: 0;
  padding: 8px 12px;
  width: 100%;
  box-sizing: border-box;
}

:deep(.n-menu--collapsed .n-menu-item--selected .n-menu-item-content) {
  padding: 8px 4px;
  justify-content: center;
}

/* 修复Target和PopoverBody范围不一致的问题 */
:deep(.n-menu-item) {
  border-radius: 0 !important;
}

:deep(.n-menu-item-content) {
  border-radius: 0 !important;
}

:deep(.n-menu-item--selected) {
  border-radius: 0 !important;
}

:deep(.n-menu-item--selected .n-menu-item-content) {
  border-radius: 0 !important;
}

/* 确保整个菜单项区域都能被选中 */
:deep(.n-menu-item) {
  position: relative;
}

:deep(.n-menu-item-content) {
  position: relative;
  z-index: 1;
}

/* 让选中背景覆盖整个菜单项区域 */
:deep(.n-menu-item--selected) {
  background-color: var(--n-item-color-active) !important;
}

:deep(.n-menu-item--selected .n-menu-item-content) {
  background-color: transparent !important;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .content-area {
    margin: 8px;
    padding: 16px;
  }
}
</style>