import { request } from "./http";

const BASE = "/resource";

/**
 * 后端 ResourceDTO / ResourceInfoDTO 模型常量（表单模板，勿直接修改引用）
 */
const ResourceInfoDTO = {
  content: "",
  file: null,
  type: 0, // 0:文字 1:图片 2:链接
  level: 0,
};

const ResourceDTO = {
  title: "",
  categoryId: "",
  avatar: null,
  infoList: [ResourceInfoDTO],
};

const paths = {
  listByIds: `${BASE}/list/id`,
  list: `${BASE}/list`,
  get: `${BASE}/get`,
  add: `${BASE}/add`,
  listCategory: `${BASE}/category/list`,
  addCategory: `${BASE}/category/add`,
  deleteCategory: `${BASE}/category/delete`,
};

/**
 * 批量查询资源
 * @param {string[]} resIds
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchListByIds(resIds) {
  return request(paths.listByIds, { params: { resIds } });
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
export async function fetchResourceList({
  pageSize = 10,
  pageNum = 1,
  input,
  categoryId,
  sortType = 0,
}) {
  return request(paths.list, {
    params: { pageSize, pageNum, input, categoryId, sortType },
  });
}

/**
 * 获取资源详情
 * @param {string} resId
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchResourceDetail(resId) {
  return request(paths.get, { params: { resId } });
}

/**
 * 新增资源（multipart，数组字段名必须是 infoList[i].field）
 * @param {typeof ResourceDTO} dto
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchAddResource(dto) {
  const formData = new FormData();
  formData.append("title", dto.title);
  formData.append("categoryId", dto.categoryId);
  if (dto.avatar) {
    formData.append("avatar", dto.avatar);
  }
  if (dto.infoList && dto.infoList.length) {
    dto.infoList.forEach((item, index) => {
      formData.append(`infoList[${index}].content`, item.content);
      formData.append(`infoList[${index}].type`, item.type);
      formData.append(`infoList[${index}].level`, item.level);
      if (item.file) {
        formData.append(`infoList[${index}].file`, item.file);
      }
    });
  }
  return request(paths.add, { method: "POST", formData });
}

/**
 * 获取分类列表
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchCategoryList() {
  return request(paths.listCategory);
}

/**
 * 新增分类
 * @param {string} title
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchAddCategory(title) {
  return request(paths.addCategory, { method: "POST", params: { title } });
}

/**
 * 删除分类
 * @param {string} categoryId
 * @returns {Promise<{code: number, msg: string|null, data: any}>}
 */
export async function fetchDeleteCategory(categoryId) {
  return request(paths.deleteCategory, {
    method: "DELETE",
    params: { categoryId },
  });
}

export { ResourceInfoDTO, ResourceDTO };

export default {
  paths,
  fetchListByIds,
  fetchResourceList,
  fetchResourceDetail,
  fetchAddResource,
  fetchCategoryList,
  fetchAddCategory,
  fetchDeleteCategory,
};
