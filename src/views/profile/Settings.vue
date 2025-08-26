<template>
  <div class="content">
    <h1>设置</h1>
    
    <h2>功能描述</h2>
    <p>设置页面允许用户配置个人偏好、隐私设置、通知设置等系统参数。</p>
    
    <h2>主要功能</h2>
    <ul>
      <li>账户安全设置</li>
      <li>隐私设置</li>
      <li>通知偏好设置</li>
      <li>界面主题设置</li>
      <li>语言设置</li>
      <li>数据导出/导入</li>
    </ul>
    
    <h2>API 请求</h2>
    
    <h3>获取用户设置</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/user/settings</code></li>
      <li><strong>返回</strong>: Settings 对象</li>
    </ul>
    
    <h3>更新用户设置</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/user/settings</code></li>
      <li><strong>参数</strong>: Settings 对象</li>
      <li><strong>返回</strong>: Settings 对象</li>
    </ul>
    
    <h3>更新隐私设置</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/user/privacy</code></li>
      <li><strong>参数</strong>: { profileVisibility, allowMessages, showOnlineStatus }</li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>更新通知设置</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/user/notifications</code></li>
      <li><strong>参数</strong>: { emailNotifications, pushNotifications, reviewNotifications }</li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>导出用户数据</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/user/export</code></li>
      <li><strong>返回</strong>: 数据文件</li>
    </ul>
    
    <h3>删除账户</h3>
    <ul>
      <li><strong>方法</strong>: DELETE</li>
      <li><strong>路径</strong>: <code>/api/user/account</code></li>
      <li><strong>参数</strong>: { password }</li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style> 