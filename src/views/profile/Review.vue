<template>
  <div class="content">
    <h1>审核管理</h1>
    
    <h2>功能描述</h2>
    <p>审核管理页面用于管理员审核用户上传的图片、资源等内容，确保内容质量和合规性。</p>
    
    <h2>主要功能</h2>
    <ul>
      <li>查看待审核内容列表</li>
      <li>审核图片内容</li>
      <li>审核资源文件</li>
      <li>批量审核操作</li>
      <li>查看审核历史</li>
      <li>设置审核规则</li>
    </ul>
    
    <h2>API 请求</h2>
    
    <h3>获取待审核列表</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/admin/reviews/pending</code></li>
      <li><strong>参数</strong>: { page, limit, type }</li>
      <li><strong>返回</strong>: { reviews: Review[], total: number }</li>
    </ul>
    
    <h3>获取审核历史</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/admin/reviews/history</code></li>
      <li><strong>参数</strong>: { page, limit, status, date }</li>
      <li><strong>返回</strong>: { reviews: Review[], total: number }</li>
    </ul>
    
    <h3>审核内容</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/admin/reviews/:id</code></li>
      <li><strong>参数</strong>: { status, comment }</li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>批量审核</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/admin/reviews/batch</code></li>
      <li><strong>参数</strong>: { ids: number[], status, comment }</li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>获取审核统计</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/admin/reviews/stats</code></li>
      <li><strong>返回</strong>: { pending: number, approved: number, rejected: number }</li>
    </ul>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style> 