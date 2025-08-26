<template>
  <div class="content">
    <h1>上传资源</h1>
    
    <h2>功能描述</h2>
    <p>上传资源页面允许用户上传动画学习资源，包括教程、素材、工具等各类文件。</p>
    
    <h2>主要功能</h2>
    <ul>
      <li>上传各种格式的资源文件</li>
      <li>资源分类管理</li>
      <li>添加资源描述和标签</li>
      <li>设置资源权限（公开/私有）</li>
      <li>资源预览功能</li>
      <li>上传进度显示</li>
    </ul>
    
    <h2>API 请求</h2>
    
    <h3>上传资源文件</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/resources/upload</code></li>
      <li><strong>参数</strong>: FormData (file, title, description, category, tags, isPublic)</li>
      <li><strong>返回</strong>: Resource 对象</li>
    </ul>
    
    <h3>获取我的资源</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/resources/my-resources</code></li>
      <li><strong>参数</strong>: { page, limit, category, status }</li>
      <li><strong>返回</strong>: { resources: Resource[], total: number }</li>
    </ul>
    
    <h3>更新资源信息</h3>
    <ul>
      <li><strong>方法</strong>: PUT</li>
      <li><strong>路径</strong>: <code>/api/resources/:id</code></li>
      <li><strong>参数</strong>: { title, description, category, tags, isPublic }</li>
      <li><strong>返回</strong>: Resource 对象</li>
    </ul>
    
    <h3>删除资源</h3>
    <ul>
      <li><strong>方法</strong>: DELETE</li>
      <li><strong>路径</strong>: <code>/api/resources/:id</code></li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>获取资源分类</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/resources/categories</code></li>
      <li><strong>返回</strong>: Category[] 数组</li>
    </ul>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style> 