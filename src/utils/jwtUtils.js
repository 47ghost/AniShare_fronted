/**
 * JWT工具类
 * 用于处理登录响应对象的存储和管理
 */

// 本地存储键名
const LOGIN_USER_KEY = 'LoginUser'

/**
 * 设置登录用户信息
 * @param {Object} loginResponse - 登录响应对象 {id, username, token}
 */
export const setLoginUser = (loginResponse) => {
  try {
    localStorage.setItem(LOGIN_USER_KEY, JSON.stringify(loginResponse))
  } catch (error) {
    console.error('设置登录用户信息失败:', error)
  }
}

/**
 * 获取登录用户信息
 * @returns {Object|null} 登录响应对象或null
 */
export const getLoginUser = () => {
  try {
    const loginUserStr = localStorage.getItem(LOGIN_USER_KEY)
    if (loginUserStr) {
      return JSON.parse(loginUserStr)
    }
    return null
  } catch (error) {
    console.error('获取登录用户信息失败:', error)
    return null
  }
}

/**
 * 获取token
 * @returns {string|null} token字符串或null
 */
export const getToken = () => {
  try {
    const loginUser = getLoginUser()
    return loginUser ? loginUser.token : null
  } catch (error) {
    console.error('获取token失败:', error)
    return null
  }
}

/**
 * 获取用户名
 * @returns {string|null} 用户名或null
 */
export const getUsername = () => {
  try {
    const loginUser = getLoginUser()
    return loginUser ? loginUser.username : null
  } catch (error) {
    console.error('获取用户名失败:', error)
    return null
  }
}

/**
 * 获取用户ID
 * @returns {number|null} 用户ID或null
 */
export const getUserId = () => {
  try {
    const loginUser = getLoginUser()
    return loginUser ? loginUser.id : null
  } catch (error) {
    console.error('获取用户ID失败:', error)
    return null
  }
}

/**
 * 检查是否已登录
 * @returns {boolean} 是否已登录
 */
export const isLoggedIn = () => {
  try {
    const token = getToken()
    return token !== null && token !== undefined && token !== ''
  } catch (error) {
    console.error('检查登录状态失败:', error)
    return false
  }
}

/**
 * 清除登录用户信息
 */
export const clearLoginUser = () => {
  try {
    localStorage.removeItem(LOGIN_USER_KEY)
  } catch (error) {
    console.error('清除登录用户信息失败:', error)
  }
}

/**
 * 更新token
 * @param {string} newToken - 新的token
 */
export const updateToken = (newToken) => {
  try {
    const loginUser = getLoginUser()
    if (loginUser) {
      loginUser.token = newToken
      setLoginUser(loginUser)
    }
  } catch (error) {
    console.error('更新token失败:', error)
  }
}

/**
 * 更新用户名
 * @param {string} newUsername - 新的用户名
 */
export const updateUsername = (newUsername) => {
  try {
    const loginUser = getLoginUser()
    if (loginUser) {
      loginUser.username = newUsername
      setLoginUser(loginUser)
    }
  } catch (error) {
    console.error('更新用户名失败:', error)
  }
}

/**
 * 获取完整的登录响应对象
 * @returns {Object|null} 完整的登录响应对象 {id, username, token}
 */
export const getLoginResponse = () => {
  return getLoginUser()
} 