<template>
  <div class="content">
    <h1>个人投稿</h1>
    
    <h2>功能描述</h2>
    <p>个人投稿页面显示用户的所有投稿内容，包括图片、资源等，并提供投稿状态管理和编辑功能。</p>
    
    <h2>主要功能</h2>
    <ul>
      <li>查看所有投稿内容</li>
      <li>按状态筛选投稿（待审核/已通过/已拒绝）</li>
      <li>编辑投稿信息</li>
      <li>删除投稿</li>
      <li>查看投稿详情和审核意见</li>
      <li>重新提交被拒绝的投稿</li>
    </ul>
    
    <h2>API 请求</h2>
    
    <h3>获取我的投稿列表</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/submissions/my</code></li>
      <li><strong>参数</strong>: { page, limit, status, type }</li>
      <li><strong>返回</strong>: { submissions: Submission[], total: number }</li>
    </ul>
    
    <h3>获取投稿详情</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/submissions/:id</code></li>
      <li><strong>返回</strong>: Submission 对象</li>
    </ul>
    
    <h3>更新投稿信息</h3>
    <ul>
      <li><strong>方法</strong>: PUT</li>
      <li><strong>路径</strong>: <code>/api/submissions/:id</code></li>
      <li><strong>参数</strong>: { title, description, tags, category }</li>
      <li><strong>返回</strong>: Submission 对象</li>
    </ul>
    
    <h3>删除投稿</h3>
    <ul>
      <li><strong>方法</strong>: DELETE</li>
      <li><strong>路径</strong>: <code>/api/submissions/:id</code></li>
      <li><strong>返回</strong>: 成功状态</li>
    </ul>
    
    <h3>重新提交投稿</h3>
    <ul>
      <li><strong>方法</strong>: POST</li>
      <li><strong>路径</strong>: <code>/api/submissions/:id/resubmit</code></li>
      <li><strong>参数</strong>: { title, description, tags, category }</li>
      <li><strong>返回</strong>: Submission 对象</li>
    </ul>
    
    <h3>获取投稿统计</h3>
    <ul>
      <li><strong>方法</strong>: GET</li>
      <li><strong>路径</strong>: <code>/api/submissions/stats</code></li>
      <li><strong>返回</strong>: { pending: number, approved: number, rejected: number }</li>
    </ul>
  </div>
</template>

<script setup>
</script>

<style scoped>
</style> 