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
getStoreToPage({
    data: {
      Length: 6, //输入框个数
      isFocus: true, //聚焦
      Value: '******', //输入的内容
      time: 90
    },

    /**
     * 生命周期函数--监听页面加载
     */
    countTime() {
      const {
        time
      } = this.data;
      if (time <= 0) {
        // wx.redirectTo({
        //   url: '../index/index',
        // })

        return;
      }
      setTimeout(() => {
        this.setData({
          time: time - 1
        });
        this.countTime();
      }, 1000);
    },
    bindrect() {
      wx.navigateBack()

    },
    onReady() {


    },
    onLoad(option) {
      const {
        Value
      } = option;
      var that = this;
      this.setData({
        Value
      });
      // api.getPinKey(sno).then((res) => {
      //     console.log(res);

      //   })
      //   .catch(err => {
      //     app.alert(err.message)
      //     // this.setData({
      //     //   Value: '123456'
      //     // });
      //   });


    },
    onShow() {},

  },
  'app.user',
  'app.batteryMode',
  'package.refundMoneyObj',
  'lease.power',
  'lease.lowPowerShowed',
);