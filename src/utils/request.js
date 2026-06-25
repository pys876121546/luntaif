// API 基础地址（通过 vite.config.js 区分开发/生产）
const BASE_URL = __API_BASE__

// 文件上传接口
export const UPLOAD_URL = BASE_URL + '/api/file/upload'

// 用户信息 key
const USER_INFO_KEY = 'userInfo'
const TOKEN_KEY = 'token'

/**
 * 获取本地存储的用户信息
 */
export function getUserInfo() {
    const info = uni.getStorageSync(USER_INFO_KEY)
    return info ? JSON.parse(info) : null
}

/**
 * 保存用户信息
 */
export function setUserInfo(userInfo) {
    uni.setStorageSync(USER_INFO_KEY, JSON.stringify(userInfo))
    if (userInfo.token) {
        uni.setStorageSync(TOKEN_KEY, userInfo.token)
    }
}

/**
 * 获取 token
 */
export function getToken() {
    return uni.getStorageSync(TOKEN_KEY) || ''
}

/**
 * 清除用户信息
 */
export function clearUserInfo() {
    uni.removeStorageSync(USER_INFO_KEY)
    uni.removeStorageSync(TOKEN_KEY)
}

/**
 * 检查是否已登录
 */
export function isLoggedIn() {
    return !!getToken()
}

/**
 * 获取用户信息
 */
export async function fetchUserInfo() {
    const res = await request('/api/user/info')
    if (res.code === 200 && res.data) {
        setUserInfo(res.data)
        return res.data
    }
    return null
}

/**
 * 微信登录
 */
export function wxLogin() {
    return new Promise((resolve, reject) => {
        // 获取微信登录凭证
        wx.login({
            success: async (res) => {
                if (res.code) {
                    try {
                        const result = await request('/api/user/login', { code: res.code }, 'POST')
                        if (result.code === 200 && result.data) {
                            setUserInfo(result.data)
                            resolve(result.data)
                        } else {
                            reject(new Error(result.message || '登录失败'))
                        }
                    } catch (e) {
                        reject(e)
                    }
                } else {
                    reject(new Error('获取微信授权失败'))
                }
            },
            fail: (err) => {
                reject(new Error('微信登录失败'))
            }
        })
    })
}

/**
 * 处理 token 无效
 */
function handleTokenInvalid() {
    clearUserInfo()
    uni.showToast({ title: '登录已过期，请重新登录', icon: 'none' })
    setTimeout(() => {
        uni.reLaunch({ url: '/pages/login/login' })
    }, 1500)
}

/**
 * 请求封装
 * @param {string} url - 接口路径
 * @param {object} params - 请求参数
 * @param {string} method - 请求方法，默认 GET
 */
export function request(url, params = {}, method = 'GET') {
    return new Promise((resolve, reject) => {
        const fullUrl = BASE_URL + url
        const token = getToken()

        uni.request({
            url: fullUrl,
            method: method,
            data: params,
            header: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : '',
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    if (res.data.code === 401 || (res.data.code === 500 && res.data?.message?.includes('Token无效'))) {
                        handleTokenInvalid()
                        return
                    }
                    resolve(res.data)
                } else {
                    uni.showToast({ title: '请求失败', icon: 'none' })
                    reject(new Error(`请求失败: ${res.statusCode}`))
                }
            },
            fail: (err) => {
                uni.showToast({ title: '网络错误', icon: 'none' })
                reject(err)
            }
        })
    })
}

// 分类映射
export const categoryMap = {
    '四季轮胎': 0,
    '冬季轮胎': 1,
}

export const categoryList = [
    { label: '四季轮胎', value: 0 },
    { label: '冬季轮胎', value: 1 },
]

// 将 category 数字转换为字符串
export function formatCategory(cat) {
    if (typeof cat === 'string') return cat
    return cat === 0 ? '四季轮胎' : '冬季轮胎'
}

// 将 rim 格式化为带引号
export function formatRim(rim) {
    if (!rim) return ''
    return rim.toString().includes('"') ? rim : rim + '"'
}

// 将 category 字符串转换为数字
export function parseCategory(catStr) {
    if (typeof catStr === 'number') return catStr
    return categoryMap[catStr] ?? 0
}
