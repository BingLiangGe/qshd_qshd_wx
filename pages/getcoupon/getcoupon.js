// 选择型号，支付页面
const {  getStore} = require('../../utils/getStore');
const api = require('../../services/app');
const { extendsPage, getStoreToPage} = require('../../utils/pageUtil');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const app = getApp();
getStoreToPage({
  data: {
      vaule:'',
    wxOpenId:'',
    couponKey:'',
    records:''
  },
  watchPassWord({ detail }) {
    console.log(detail.value)
    this.setData({ couponKey: detail.value });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  getcoupons(){
    const { couponKey } = this.data;
    if (couponKey == '') {
      app.alert('请输入优惠券内容')
      return;
    }
    const { user } = this.props;
    const { wxOpenId } = user;
    api.couponExchange({couponKey,wxOpenId}).then(res => 
      wx.showModal({
        title: '兑换成功，是否使用优惠券',
        content: '',
        success: function (res) {
          if (res.cancel) { } else {
            wx.redirectTo({ url: '../mycoupon/mycoupon', })
          }
        },
        fail: function (res) { },//接口调用失败的回调函数
        complete: function (res) { },//接口调用结束的回调函数（调用成功、失败都会执行）
      })
    ).catch(err => { 
      // app.alert(err.message);
      // return;
      console.error(err);});   
  },
  immediate(e){   
    console.log(e);
    const couponKey = e.target.dataset.text;
    api.couponused({ couponKey }).then((res) => {
      console.log(res);
      
      app.alert(res.used)
      this.onLoad();
    }).catch(err => { console.error(err);; });
  },
  onReady(){


  },
  onLoad() {
  
  
  },
  onShow() { },

},
  'app.user',
  'app.batteryMode',
  'package.refundMoneyObj',
  'lease.power',
  'lease.lowPowerShowed',
);