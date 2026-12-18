import { request } from "./http";

const BASE = "/interaction";

async function getHistoryList(token, pageNum = 1, pageSize = 10) {
  return request(`${BASE}/history/list`, {
    token,
    params: { pageNum, pageSize },
  });
}

async function addHistory(token, resId) {
  return request(`${BASE}/history`, {
    method: "POST",
    token,
    form: { resId },
  });
}

async function getCollectList(token, pageNum = 1, pageSize = 10) {
  return request(`${BASE}/collect/list`, {
    token,
    params: { pageNum, pageSize },
  });
}

async function addCollect(token, resId) {
  return request(`${BASE}/collect`, {
    method: "POST",
    token,
    form: { resId },
  });
}

async function addComment(token, resId, content, parentId = null) {
  const form = { resId, content };
  // 楼中楼：有父评论才带 parentId，主评论不带
  if (parentId) form.parentId = parentId;
  return request(`${BASE}/comment`, {
    method: "POST",
    token,
    form,
  });
}

async function likeComment(token, commentId) {
  return request(`${BASE}/comment/like`, {
    method: "POST",
    token,
    form: { commentId },
  });
}

async function deleteComment(token, commentId) {
  return request(`${BASE}/delete/comment`, {
    method: "DELETE",
    token,
    params: { commentId },
  });
}

async function deleteCommentAdmin(token, commentId) {
  return request(`${BASE}/delete/comment/admin`, {
    method: "DELETE",
    token,
    params: { commentId },
  });
}

async function getMessageList(token) {
  return request(`${BASE}/message/list`, { token });
}

async function getUnreadMessageList(token) {
  return request(`${BASE}/message/unread/list`, { token });
}

async function readMessage(token, messageId) {
  return request(`${BASE}/message/read`, {
    method: "PUT",
    token,
    params: { messageId },
  });
}

async function readAllMessage(token) {
  return request(`${BASE}/message/read-all`, {
    method: "PUT",
    token,
  });
}

async function addComplaint(token, targetId, type) {
  return request(`${BASE}/complaint/add`, {
    method: "POST",
    token,
    form: { targetId, type },
  });
}

async function commentList(resId, token) {
  return request(`${BASE}/comment/list`, { params: { resId }, token });
}

async function isCollect(token, resId) {
  return request(`${BASE}/isCollect`, {
    token,
    params: { resId },
  });
}

async function addView(resId) {
  return request(`${BASE}/view`, {
    method: "POST",
    params: { resId },
  });
}

export default {
  getHistoryList,
  addHistory,
  getCollectList,
  addCollect,
  addComment,
  likeComment,
  deleteComment,
  deleteCommentAdmin,
  getMessageList,
  getUnreadMessageList,
  readMessage,
  readAllMessage,
  addComplaint,
  commentList,
  isCollect,
  addView,
};
