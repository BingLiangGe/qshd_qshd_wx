// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
const api = require('../../services/app');
const {
  wait,
  getBalance,
  urlToSno,
  buttonClicked
} = require('../../utils/util');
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
      total: '',
      barCode: '',
      newbarCode:'',
      repairNumber:'',
      receiveNumber:'',//补充数
      newSno:'',
      list:[],
      pages: 1,
      pageNum: 1,
      batteryStatus:1,
      showModal: false,
      showModalNull: false,
      messageNull: '',
      message: '',
      showModalNull: false,
      takeBatteryClicked: false, //禁止领电池
      buttonClicked: false ,//处理多次点击
      currentData: 0,
    },
    hideModal() {
      this.setData({
        barCode: '',
        takeBatteryClicked: false,
      });
    }, //隐藏录入框

  //点击切换，滑块index赋值
  checkCurrent(e){
   
    const that = this;

    if (that.data.batteryStatus === e.target.dataset.current) {
      return false;
    } else {

      that.setData({
        pageNum:1,
        pages:1,
        list:[],
        batteryStatus: e.target.dataset.current
      })
      that.myBattery();
    }
  },
 
getNullMessage(e){
  console.log(e)
  const sno = e.currentTarget.dataset.sno;
  console.log(sno);
  buttonClicked(this);
  
  wx.showLoading({
    title: '扫描条形码',
  })
  setTimeout(() => {
    wx.hideLoading()
  }, 5000)
  wx.scanCode({
    success: (res) => {
      wx.hideLoading();
      console.log(res);
      const barCode = res.result;
      console.log(barCode.length)
      if (barCode.length < 16 && barCode.length > 20) {
        this.setData({
          messageNull:false,
          newbarCode: barCode,
          newSno:sno ,
        });
        wx.showModal({
          title: '扫描二维码不正确',
          content: '',
        });
        return;
      }
      this.setData({
        messageNull: true,
        newbarCode: barCode,
        newSno: sno,

      });
    },
    fail: (res) => {
      wx.hideLoading()
    }
  })

},
  postBarcodes() { //补录空电池
    const barCode = this.data.newbarCode;
    const sno = this.data.newSno;
    api.updateNullBarCode({
      barCode,
      sno
    }).then(res => {
      console.log(barCode);
      app.alert("录入成功" ,{
        success: () => {
          wx.reLaunch({
            url: '../myInfo/myInfo',
          })
        }
      })
      this.setData({ messageNull: false });
    
    }).catch(err => {
      this.setData({ messageNull: false });
    });
  },
    hideNullModal() { //处理电池
      this.setData({
        messageNull: false
      })
    },
    takeBattery() {
      buttonClicked(this);
      // const { user, dispatch } = this.props;
      wx.showLoading({
        title: '扫描条形码',
      })
      // dispatch({ type: 'lease/takeBattery' });
      setTimeout(() => {
        wx.hideLoading()
      }, 5000)
      wx.scanCode({
        success: (res) => {
          wx.hideLoading();
          console.log(res);
          const barCode = res.result;
          console.log(barCode.length)
          if (barCode.length < 16 && barCode.length > 20) {
            this.setData({
              barCode: '',
          
            });
            wx.showModal({
              title: '扫描二维码不正确',
              content: '',
            });
            return;
          }
          this.setData({
            barCode,
         
          });
        },
        fail: (res) => {
          wx.hideLoading()
        }
      })
    },
    postBarcode() { //领电池
      const barCode = this.data.barCode
      api.getBat({
        barCode
      }).then(res => {
        console.log(barCode);
        app.alert("录入成功")
        this.setData({
          barCode: '',
          takeBatteryClicked: false,
        });
      }).catch(err => {
        this.setData({
          barCode: '',
          takeBatteryClicked: false,
        });
      });
    },

    myBattery() {
      wx.showLoading({
        mask: true
      });
      setTimeout(() => wx.hideLoading(), 5000);

      const userId = wx.getStorageSync('uid');
      const pageNum = this.data.pageNum;
      console.log(pageNum)
      const pages = this.data.pages;
      if (pageNum <= pages) {
        api.myallbattery({
          asc: false,
          orderByField: 'ctime',
          current: pageNum,
          size: 13,
          query: {
            batteryStatus:this.data.batteryStatus,
            userId
          }
        }).then(res => {
          wx.hideLoading();
          let list = this.data.list;
          console.log(list)
          let arr = []
          let records = res.page.records;
         console.log(res.page.records)
          if (records.length!==0){
            for (let i in records) {
              let o = {};
              let d = records[i].utime;
              records[i].utimes = formatDate(d);
              o = records[i];

              arr.push(o)
            }
         console.log(arr)
       
          list = this.data.list.concat(arr)
            console.log(JSON.stringify(list))
          this.setData({
            list: this.data.list.concat(arr),
            pageNum: this.data.pageNum + 1,
            repairNumber: res.repairNumber,
            receiveNumber: res.receiveNumber,
            pages: res.page.pages,
            total: res.page.total
            });
          }else{
            this.setData({
              list: '',
              pageNum: this.data.pageNum + 1,
              repairNumber: res.repairNumber,
              receiveNumber: res.receiveNumber,
              pages: res.page.pages,
              total: res.total
            });
          }

        }).catch(err => {});
      } else {
        wx.hideLoading();
        wx.showToast({
          title: '没有更多数据了',
          icon: 'success',
          duration: 2000
        })
      }
    },
  myBatteryReceive() {
    wx.showLoading({
      mask: true
    });
    setTimeout(() => wx.hideLoading(), 5000);

    const userId = wx.getStorageSync('uid');
    const pageNum = this.data.pageNum;
    console.log(pageNum)
    const pages = this.data.pages;
    if (pageNum <= pages) {
      api.myallbattery({
        asc: false,
        orderByField: 'ctime',
        current: pageNum,
        size: 13,
        query: {
          batteryStatus: this.data.batteryStatus,
          userId
        }
      }).then(res => {
        wx.hideLoading();
        let list = this.data.list;
        let arr = []
        let records = res.page.records;
        console.log(res.page.records)
        if (records.length !== 0) {
          for (let i in records) {
            let o = {};
            let d = records[i].utime;
            records[i].utimes = formatDate(d);
            o = records[i];

            arr.push(o)
          }
        }

        list = this.data.list.concat(arr)
        console.log(list)
        this.setData({
          list: this.data.list.concat(arr),
          pageNum: this.data.pageNum + 1,
          repairNumber: res.repairNumber,
          receiveNumber: res.receiveNumber,
          pages: res.pages,
          total: res.total
        });

      }).catch(err => { });
    } else {
      wx.hideLoading();
      wx.showToast({
        title: '没有更多数据了',
        icon: 'success',
        duration: 2000
      })
    }
  },
    onLoad(opt) {
      const mobile = wx.getStorageSync('mobile')
      this.myBattery();
    },
    onReachBottom() {
      console.log(1)
      this.myBattery();

    },
    onShow() {},

  },

);