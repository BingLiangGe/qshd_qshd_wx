// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
 let mTypes = true;
let mCodes = true;

const {
  getPackage,
  buttonClicked
} = require('../../utils/util');
const wxbarcode = require('../../utils/index.js');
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
      buttonClicked: false,
      code: '',
      animationData: null
    },

    /**
     * 生命周期函数--监听页面加载
     */

    onReady() {


    },
    animationDa() {
   
      var animation = wx.createAnimation({})
      animation.rotate(720).step({
        duration: 3000
      })
      this.setData({
        animationData: animation.export()
      })
    },
    animationDaq() {
    
      var animation = wx.createAnimation({})
      animation.rotate(360).step({
        duration: 6000
      })
      this.setData({
        animationData: animation.export()
      })
    },
    getSanQrCodeResult() {
      const { order } = this.props;
      // if (order) {
      const { orderNo } = order;
      const requestQrCodeType = 1;
      console.log(this.mCodes); 
      api.getSanQrCodeResult({ returnOrderNum: orderNo }).then((res) => {
        console.log(res)
        const long = setTimeout(() => { this.getSanQrCodeResult() }, 20000);
        if (!mCodes) { clearTimeout(long) }
      }).catch(err => { });
    },
    qrCodeOrders() {
      const requestQrCodeType = 2;
      wx.showLoading({
        title: '请稍候',
      })
      const order=this.props;
      if(order){
        api.qrCodeOrder(
          {requestQrCodeType}
        ).then((res) => {
          wx.hideLoading();
          console.log(res)
          wxbarcode.qrcode('qrcode', res, 620, 620);
          const longtimes = setTimeout(() => { this.qrCodeOrders() }, 500000);
          if (!mTypes) { clearTimeout(longtimes) }
        }).catch(err => { wx.hideLoading(); });

      }else{
        wx.hideLoading();
      }

    },

    onLoad(option) {
      // wxbarcode.barcode('barcode', 'http://blog.geekxz.com', 680, 200);
      // wxbarcode.qrcode('qrcode','http://blog.geekxz.com', 520, 520);
      this.getSanQrCodeResult();
      this.qrCodeOrders();



    },

    onShow() {
      this.mTypes=true;
      this.mCodes=true;
    },
 
  onUnload () {
    console.log('onUnload')
    mTypes = false;
    mCodes = false;
  }

  },
  'lease.order',

);