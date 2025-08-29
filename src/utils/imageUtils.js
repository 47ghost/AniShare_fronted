/**
 * 图片处理工具函数
 */

/**
 * 压缩图片文件
 * @param {File} file - 原始图片文件
 * @param {Object} options - 压缩选项
 * @param {number} options.maxWidth - 最大宽度，默认1920
 * @param {number} options.maxHeight - 最大高度，默认1080
 * @param {number} options.quality - 图片质量 0-1，默认0.8
 * @param {string} options.type - 输出类型，默认image/jpeg
 * @returns {Promise<File>} 压缩后的文件
 */
export function compressImage(file, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.8,
    type = 'image/jpeg'
  } = options

  return new Promise((resolve, reject) => {
    const img = new Image()
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    img.onload = () => {
      // 计算新的尺寸
      let { width, height } = img
      
      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }
      
      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }

      // 设置canvas尺寸
      canvas.width = width
      canvas.height = height

      // 绘制图片
      ctx.drawImage(img, 0, 0, width, height)

      // 转换为Blob
      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File(
              [blob],
              file.name.replace(/\.(png|gif|bmp|webp)$/i, '.jpg'),
              {
                type,
                lastModified: Date.now()
              }
            )
            resolve(compressedFile)
          } else {
            reject(new Error('图片压缩失败'))
          }
        },
        type,
        quality
      )
    }

    img.onerror = () => {
      reject(new Error('图片加载失败'))
    }

    img.src = URL.createObjectURL(file)
  })
}

/**
 * 获取图片文件信息
 * @param {File} file - 图片文件
 * @returns {Promise<Object>} 图片信息
 */
export function getImageInfo(file) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    
    img.onload = () => {
      resolve({
        width: img.width,
        height: img.height,
        size: file.size,
        type: file.type,
        name: file.name,
        ratio: img.width / img.height
      })
    }
    
    img.onerror = () => {
      reject(new Error('无法读取图片信息'))
    }
    
    img.src = URL.createObjectURL(file)
  })
}

/**
 * 格式化文件大小
 * @param {number} bytes - 字节数
 * @returns {string} 格式化后的大小
 */
export function formatFileSize(bytes) {
  if (bytes === 0) return '0 B'
  
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

/**
 * 检查文件是否为图片
 * @param {File} file - 文件
 * @returns {boolean} 是否为图片
 */
export function isImageFile(file) {
  return file && file.type && file.type.startsWith('image/')
}

/**
 * 检查图片文件大小是否超限
 * @param {File} file - 图片文件
 * @param {number} maxSize - 最大大小（字节），默认5MB
 * @returns {Object} 检查结果
 */
export function checkImageSize(file, maxSize = 5 * 1024 * 1024) {
  return {
    valid: file.size <= maxSize,
    actualSize: file.size,
    maxSize,
    actualSizeFormatted: formatFileSize(file.size),
    maxSizeFormatted: formatFileSize(maxSize)
  }
}
