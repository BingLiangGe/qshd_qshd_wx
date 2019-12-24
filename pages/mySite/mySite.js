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
    pageindex: 1,//请求页数
    total:''//总页数
  },

  myCabinet(){
    var that=this;
    let pageindex=this.data.pageindex;
    const userId = wx.getStorageSync('uid');
    const data = { asc: true, orderByField: 'ctime', current: pageindex, size: 100, query: { userId }}
    api.myCabinet(data).then(res=>{
      let { records } = res;
      let list = that.data.siteList;
      let arr = []
      for (var i in records) {
        let o = {}; o = records[i];
        arr.push(o)
      }
      console.log(arr)
      that.setData({ siteList: that.data.siteList.concat(arr), });
    }).catch(

    )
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