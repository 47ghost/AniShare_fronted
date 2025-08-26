<template>
  <div class="content">
    <h1>上传图片</h1>
    
    <h2>功能描述</h2>
    <p>上传图片页面允许用户上传动画相关的图片作品，支持多种图片格式和批量上传功能。</p>
    
    <h2>主要功能</h2>
    <ul>
      <li>单张图片上传</li>
      <li>批量图片上传</li>
      <li>图片预览和编辑</li>
      <li>添加图片标签和描述</li>
      <li>设置图片分类</li>
      <li>上传进度显示</li>
    </ul>
    
    <h2>API 请求</h2>
    
    <h3>上传单张图片</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/images/upload</code></li>
      <li><strong>参数</strong>: FormData (file, title, description, tags, category)</li>
      <li><strong>返回</strong>: Image 对象</li>
    </ul>
    
    <h3>批量上传图片</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/images/batch-upload</code></li>
      <li><strong>参数</strong>: FormData (files[], category)</li>
      <li><strong>返回</strong>: Image[] 数组</li>
    </ul>
    
    <h3>获取上传历史</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/images/my-uploads</code></li>
      <li><strong>参数</strong>: { page, limit, status }</li>
      <li><strong>返回</strong>: { images: Image[], total: number }</li>
    </ul>
    
    <h3>更新图片信息</h3>
    <ul>
      <li><strong>方法</strong>: PUT</li>
      <li><strong>路径</strong>: <code>/api/images/:id</code></li>
      <li><strong>参数</strong>: { title, description, tags, category }</li>
      <li><strong>返回</strong>: Image 对象</li>
    </ul>
    
    <h3>删除图片</h3>
    <ul>
      <li><strong>方法</strong>: DELETE</li>
      <li><strong>路径</strong>: <code>/api/images/:id</code></li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style> 