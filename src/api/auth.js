import { http } from '@/utils/request'
import { setLoginUser, clearLoginUser } from '@/utils/jwtUtils'
import { createDiscreteApi } from 'naive-ui'

const { message } = createDiscreteApi(['message'])

/**
 * 登录API
 * @param {Object} loginData - 登录数据 {username, password}
 * @returns {Promise} 登录结果
 */
export const login = async (loginData) => {
  try {
    const response = await http.post('/login', loginData)
    const result = response.data
    
    // 检查响应状态
    if (result.code === 0) {
      // 登录成功，保存用户信息到localStorage
      setLoginUser(result.data)
      message.success('登录成功')
      return { success: true, data: result.data }
    } else {
      // 登录失败，显示错误信息
      message.error(result.message || '登录失败')
      return { success: false, message: result.message }
    }
  } catch (error) {
    console.error('登录请求失败:', error)
    
    // 处理401错误
    if (error.response && error.response.status === 401) {
      const errorMessage = error.response.data?.message || '登录失败'
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }
    
    message.error('网络错误，请稍后重试')
    return { success: false, message: '网络错误，请稍后重试' }
  }
}

/**
 * 注册API
 * @param {Object} registerData - 注册数据 {username, password, activationCode}
 * @returns {Promise} 注册结果
 */
export const register = async (registerData) => {
  try {
    const response = await http.post('/register', registerData)
    const result = response.data
    
    // 检查响应状态
    if (result.code === 0) {
      // 注册成功
      message.success('注册成功')
      return { success: true, data: result.data }
    } else {
      // 注册失败，显示错误信息
      message.error(result.message || '注册失败')
      return { success: false, message: result.message }
    }
  } catch (error) {
    console.error('注册请求失败:', error)
    
    // 处理401错误
    if (error.response && error.response.status === 401) {
      const errorMessage = error.response.data?.message || '注册失败'
      message.error(errorMessage)
      return { success: false, message: errorMessage }
    }
    
    message.error('网络错误，请稍后重试')
    return { success: false, message: '网络错误，请稍后重试' }
  }
}

/**
 * 登出API
 * @returns {Promise} 登出结果
 */
export const logout = async () => {
  try {
    // 直接清除本地存储的登录信息
    clearLoginUser()
    
    message.success('已成功登出')
    return { success: true }
  } catch (error) {
    console.error('登出失败:', error)
    
    // 确保清除本地登录信息
    clearLoginUser()
    message.success('已成功登出')
    return { success: true }
  }
} 