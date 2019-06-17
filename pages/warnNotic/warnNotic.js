// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
const api = require('../../services/app');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const app = getApp();

function formatDate(nows) {
  var now = new Date(nows);
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = now.getHours();
  var minute = now.getMinutes();
  var second = now.getSeconds();
  return year + "-" + month + "-" + date + " " + hour + ":" + minute + ":" + second;
}
getStoreToPage({
  data: {
    list: [],
    lists: [],
    pageNum: 1, //第几页/或者从第几条数据开始(根据后台接口的条件，我这里是第二种)
    pages: 1


  },
  navgate(e){
    console.log(e.currentTarget.dataset.id)
    const id = e.currentTarget.dataset.id;
    const status = e.currentTarget.dataset.status;
    this.goTo(`../warnDetail/warnDetail?id=${id}&status=${status}`);
  },
 getList(){
   const userId = wx.getStorageSync('uid');
   const pages = this.data.pages;
   const pageNum = this.data.pageNum;
   if (pageNum <= pages) {
     wx.showLoading({
       title: '加载中',
     })
     api.getWarningInfoList({
       asc: true, orderByField: 'ctime', current: pageNum,size: 10,query: { userId }
     }).then(res => {
       wx.hideLoading();
       let list = this.data.list;
       var  pages=res.pages || 1;
       let arr = []
       let records = res.records;
       for (let i in records) {
         let o = {};
         let d = records[i].utime;
         records[i].utimes = formatDate(d);
         o = records[i];
         arr.push(o)
       }
     console.log(arr)
       this.setData({
         list: list.concat(arr),
         pageNum: this.data.pageNum + 1,
         pages: pages
       });
     }).catch(err => { });
   } else {

console.log('2');
     wx.hideLoading();

   }
  
  },

  onPullDownRefresh(){
    console.log('onPullDownRefresh');
  },

  onReachBottom() {
    console.log(1);
    this.getList();
  },



  onLoad() {

    this.getList();
  },
  onShow() { },

},

);