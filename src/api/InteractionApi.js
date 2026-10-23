import { base } from "./const"

const baseUrl = `${base}/interaction`

async function getHistoryList(token, pageNum = 1, pageSize = 10) {
  const params = new URLSearchParams()
  params.append('pageNum', pageNum)
  params.append('pageSize', pageSize)
  const res = await fetch(`${baseUrl}/history/list?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function addHistory(token, resId) {
  const params = new URLSearchParams()
  params.append('resId', resId)
  const res = await fetch(`${baseUrl}/history`, {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function getCollectList(token, pageNum = 1, pageSize = 10) {
  const params = new URLSearchParams()
  params.append('pageNum', pageNum)
  params.append('pageSize', pageSize)
  const res = await fetch(`${baseUrl}/collect/list?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function addCollect(token, resId) {
  const params = new URLSearchParams()
  params.append('resId', resId)
  const res = await fetch(`${baseUrl}/collect`, {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function addComment(token, resId, content) {
  const params = new URLSearchParams()
  params.append('resId', resId)
  params.append('content', content)
  const res = await fetch(`${baseUrl}/comment`, {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function deleteComment(token, commentId) {
  const params = new URLSearchParams()
  params.append('commentId', commentId)
  const res = await fetch(`${baseUrl}/delete/comment?${params.toString()}`, {
    method: 'DELETE',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function deleteCommentAdmin(token, commentId) {
  const params = new URLSearchParams()
  params.append('commentId', commentId)
  const res = await fetch(`${baseUrl}/delete/comment/admin?${params.toString()}`, {
    method: 'DELETE',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function getMessageList(token) {
  const res = await fetch(`${baseUrl}/message/list`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function getUnreadMessageList(token) {
  const res = await fetch(`${baseUrl}/message/unread/list`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function readMessage(token, messageId) {
  const params = new URLSearchParams()
  params.append('messageId', messageId)
  const res = await fetch(`${baseUrl}/message/read?${params.toString()}`, {
    method: 'PUT',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function readAllMessage(token) {
  const res = await fetch(`${baseUrl}/message/read-all`, {
    method: 'PUT',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

async function addComplaint(token, targetId, type) {
  const params = new URLSearchParams()
  params.append('targetId', targetId)
  params.append('type', type)
  const res = await fetch(`${baseUrl}/complaint/add`, {
    method: 'POST',
    headers: {
      'Authorization': token
    },
    body: params
  })
  return res.json()
}

async function commentList(resId) {
  const params = new URLSearchParams()
  params.append('resId', resId)
  const res = await fetch(`${baseUrl}/comment/list?${params.toString()}`, {
    method: 'GET'
  })
  return res.json()
}

async function isCollect(token, resId) {
  const params = new URLSearchParams()
  params.append('resId', resId)
  const res = await fetch(`${baseUrl}/isCollect?${params.toString()}`, {
    method: 'GET',
    headers: {
      'Authorization': token
    }
  })
  return res.json()
}

export default {
  getHistoryList,
  addHistory,
  getCollectList,
  addCollect,
  addComment,
  deleteComment,
  deleteCommentAdmin,
  getMessageList,
  getUnreadMessageList,
  readMessage,
  readAllMessage,
  addComplaint,
  commentList,
  isCollect
}
