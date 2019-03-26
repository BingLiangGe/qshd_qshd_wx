// index.js
const config = require('../../config');
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  isEqual,
  getDistance,
  getDeviceStateIconName
} = require('../../utils/util');
const api = require('../../services/app');
const {
  callWxApi
} = require('../../services/wx');
const navigation = require('./navigation');
const app = getApp();
getStoreToPage({
    data: {
      listTotal: [],
      pageNum: 1,
      pages: 1, // 总页数
    },

    getNotice() {
      wx.showLoading({
        title: '加载中',
        mask: true,
      })
      const pageNum = this.data.pageNum;

      let data = {
        asc: true,
        current: pageNum,
        limit: 0,
        offset: 0,
        openSort: true,
        optimizeCount: true,
        orderByField: "string",
        pages: 0,
        searchCount: true,
        size: 10,
        total: 0
      };
      const pages = this.data.pages;
      if (pageNum<=pages) {
        api.getNotice(data).then(res => {
          wx.hideLoading();
          let listR = res.records;
     
          let arr = []
   
          if (listR.length !== 0) {
            for (let i in listR) {
              // console.log("?=" + i)
              let o = {};
              o = listR[i];
              // console.log("===" + JSON.stringify(o))
              arr.push(o)

            }
            console.log(res.pages)
            this.setData({
              listTotal: this.data.listTotal.concat(arr),
              pageNum: this.data.pageNum + 1,
              pages: res.pages
            });
          } else {
            return;
          }
        });
      }else{
        wx.hideLoading();
        wx.showToast({
          title: '没有更多数据了',
          icon: 'success',
          duration: 2000
        })
      }


      // // 保存定时器name		
    },

    didUpdate(nextProps) {



    },




    onReachBottom() {
      console.log(1)
      this.getNotice();

    },
    onReady() {

    },
    onLoad() {

      // try {
      //   const noticList = wx.getStorageSync('noticeList')
      //   if (noticList) {
      //     this.setData({noticList});
      //     console.log(noticList);

      //    }
      // } catch (e) {
      //    // Do something when catch error
      // }

      this.getNotice();

    },
    onShow() {
      // console.dir(Promise)

    },
    onHide() {},
    onUnload() {


    },

  },

  'app.user',
  'package.list',
  'app.batteryMode',
  'lease.order',
  'lease.power',
  'lease.message',
  'lease.code'
);