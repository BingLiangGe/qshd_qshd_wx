const {
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  wait,
  getBalance,
  urlToSno
} = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
    data: {
      batteryStatus: 0,
      list: [],
      pages: 1,
      pageNum: 1,
    },
    navgateDetail(e) {
      console.log(e.currentTarget.dataset.id)
      const detailId = e.currentTarget.dataset.id
      wx.navigateTo({
        url: '../jobDetail/jobDetail?detailId=' + detailId ,
      })
    },
    workPage() {
      wx.showLoading({
        title: '加载中',
      })
      const mobile = wx.getStorageSync('mobile');
      const pageNum = this.data.pageNum;
      const pages = this.data.pages;
      const status = Number(this.data.batteryStatus);
      const data = {
        current: pageNum,
        query: {
          mobile: mobile,
          status: status,
        },
        size: 2,
      }
      if (pageNum <= pages) {
        api.page(data).then(res => {
          wx.hideLoading();
          let list = this.data.list;
          let arr = [];
          let records = res.records;
          for (let i in records) {
            let o = {};
            o = records[i];
            arr.push(o)
          }
          list = this.data.list.concat(arr)
          console.log(list)
          this.setData({
            list: this.data.list.concat(arr),
            pageNum: this.data.pageNum + 1,
            pages: res.pages,
            total: res.total
          });
        }).catch()
      } else {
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
    this.workPage();

  },
    checkCurrent(e) {

      const that = this;

      if (that.data.batteryStatus === e.target.dataset.current) {
        return false;
      } else {

        that.setData({
          pages: 1,
          pageNum: 1,
          list:[],
          batteryStatus: e.target.dataset.current
        },success=>{
          that.workPage();

                
        }
        
        )

      }
    },


    onLoad(option) {
      this.workPage();
    }
  },
  'app.user',
  'lease.nextpassword'
);