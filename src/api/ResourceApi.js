import { base } from "./const"

const baseUrl = `${base}/resource`
/**
 * 后端 ResourceDTO / ResourceInfoDTO 模型常量
 */
const ResourceInfoDTO = {
  content: '',
  file: null,
  type: 0, // 0:文字 1:图片 2:链接
  level: 0
}

const ResourceDTO = {
  title: '',
  categoryId: '',
  avatar: null,
  infoList: [ResourceInfoDTO]
}

const paths = {
  listByIds: `${baseUrl}/list/id`,
  list: `${baseUrl}/list`,
  get: `${baseUrl}/get`,
  add: `${baseUrl}/add`,
  listCategory: `${baseUrl}/category/list`,
  addCategory: `${baseUrl}/category/add`,
  deleteCategory: `${baseUrl}/category/delete`
}

/**
 * 批量查询资源
 * @param {string[]} resIds
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchListByIds(resIds) {
  const urlParams = new URLSearchParams()
  resIds.forEach(id => urlParams.append('resIds', id))
  const res = await fetch(`${paths.listByIds}?${urlParams.toString()}`)
  return res.json()
}

/**
 * 分页获取资源列表
 * @param {Object} opts
 * @param {number} [opts.pageSize=10]
 * @param {number} [opts.pageNum=1]
 * @param {string} [opts.input]
 * @param {string} [opts.categoryId]
 * @param {number} [opts.sortType=0]
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchResourceList({ pageSize = 10, pageNum = 1, input, categoryId, sortType = 0 }) {
  const urlParams = new URLSearchParams({ pageSize, pageNum, sortType })
  if (input) urlParams.append('input', input)
  if (categoryId) urlParams.append('categoryId', categoryId)
  const res = await fetch(`${paths.list}?${urlParams.toString()}`)
  return res.json()
}

/**
 * 获取资源详情
 * @param {string} resId
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchResourceDetail(resId) {
  const urlParams = new URLSearchParams({ resId })
  const res = await fetch(`${paths.get}?${urlParams.toString()}`)
  return res.json()
}

/**
 * 新增资源
 * @param {typeof ResourceDTO} dto
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchAddResource(dto) {
  const formData = new FormData()
  formData.append('title', dto.title)
  formData.append('categoryId', dto.categoryId)
  if (dto.avatar) {
    formData.append('avatar', dto.avatar)
  }
  if (dto.infoList && dto.infoList.length) {
    dto.infoList.forEach((item, index) => {
      formData.append(`infoList[${index}].content`, item.content)
      formData.append(`infoList[${index}].type`, item.type)
      formData.append(`infoList[${index}].level`, item.level)
      if (item.file) {
        formData.append(`infoList[${index}].file`, item.file)
      }
    })
  }
  const res = await fetch(paths.add, {
    method: 'POST',
    body: formData
  })
  return res.json()
}

/**
 * 获取分类列表
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchCategoryList() {
  const res = await fetch(paths.listCategory)
  return res.json()
}

/**
 * 新增分类
 * @param {string} title
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchAddCategory(title) {
  const urlParams = new URLSearchParams({ title })
  const res = await fetch(`${paths.addCategory}?${urlParams.toString()}`, {
    method: 'POST'
  })
  return res.json()
}

/**
 * 删除分类
 * @param {string} categoryId
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchDeleteCategory(categoryId) {
  const urlParams = new URLSearchParams({ categoryId })
  const res = await fetch(`${paths.deleteCategory}?${urlParams.toString()}`, {
    method: 'DELETE'
  })
  return res.json()
}

export {
  ResourceInfoDTO,
  ResourceDTO
}

export default {
  paths,
  fetchListByIds,
  fetchResourceList,
  fetchResourceDetail,
  fetchAddResource,
  fetchCategoryList,
  fetchAddCategory,
  fetchDeleteCategory
}
