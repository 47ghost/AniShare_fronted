import axios from 'axios'
import { getToken, clearLoginUser } from './jwtUtils'

// 创建axios实例
const request = axios.create({
  // 基础URL配置：使用环境变量自动适配开发和生产环境
  // 开发环境：读取 .env.development 中的配置，使用 '/api' 通过vite代理
  // 生产环境：读取 .env.production 中的配置，使用完整的后端服务器地址
  // 部署时只需修改 .env.production 文件中的 VITE_API_BASE_URL 即可
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  // 请求超时时间
  timeout: 10000,
  // 请求头
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    // 从localStorage获取token
    const token = getToken()
    
    // 如果token存在，添加到请求头
    // Bearer token虽然更规范，但是后端不支持
    if (token) {
      config.headers.Authorization = `${token}`
    }
    
    // 如果是FormData，不要设置Content-Type，让浏览器自动设置
    // 同时为上传请求设置更长的超时时间（20秒）
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type']
      config.timeout = 20000 // 上传请求超时时间设为20秒
    }
    
    return config
  },
  (error) => {
    console.error('请求拦截器错误:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 导出请求方法
export default request

// 导出常用的HTTP方法
export const http = {
  get: (url, params) => request.get(url, { params }),
  post: (url, data) => request.post(url, data),
  put: (url, data) => request.put(url, data),
  delete: (url) => request.delete(url),
  patch: (url, data) => request.patch(url, data)
}

// 导出axios实例，以便需要时直接使用
export { request as axios } 