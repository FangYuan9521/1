import { defineStore } from 'pinia'
export const useUserStore = defineStore('user',{
  state:()=>({
    isLogin: false,
    userInfo:{
      id:null,
      username:'',
      nickname:'',
      roleId:null,
      roleName:''
    },
    unreadMsg:0
  }),
  actions:{
    login(userData){
      this.isLogin = true
      this.userInfo = userData
    },
    logout(){
      this.isLogin = false
      this.userInfo = {}
      this.unreadMsg = 0
    }
  }
})
