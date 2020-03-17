// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
siteList:[],//站点数据
    pages: 1,
    pageNum: 1,
    total:''//总页数
  },

  myCabinet(){
    var that=this;
    const pageNum = this.data.pageNum;
    const pages = this.data.pages;
    const userId = wx.getStorageSync('uid');
    const data = { asc: true, orderByField: 'ctime', current: pageNum, size: 10, query: { userId }}
    if (pageNum <= pages) {
    api.myCabinet(data).then(res=>{
      let { records } = res;
      let list = that.data.siteList;
      let arr = []
      for (var i in records) {
        let o = {}; o = records[i];
        arr.push(o)
      }
      console.log(arr)
      that.setData({
        siteList: that.data.siteList.concat(arr), 
        pageNum: this.data.pageNum + 1,
        pages: res.pages, });
    }).catch(

    )}else{
      wx.hideLoading();
      wx.showToast({
        title: '没有更多数据了',
        icon: 'success',
        duration: 2000
      })
    }
  },
  onReachBottom() {
    console.log(1)
    this.myCabinet();

  },

//   navgate(){
// wx.navigateTo({
//   url: '../siteDetail/siteDetail',
// })
//   },

  onLoad(option) {
    this.myCabinet();
  }
},
  'app.user'
);