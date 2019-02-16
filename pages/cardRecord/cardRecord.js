// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');
const { getPackage, buttonClicked } = require('../../utils/util');
const app = getApp();

getStoreToPage({
  data: {
    userList:'',
    isblocked:'',
    flag:'',
    validtime:'',
    city:''
  },


  goToBuyCard(e) {
  

 
    const { isblocked, flag, validtime, city}=this.data
    console.log(isblocked)
    this.goTo(`../buyCard/buyCard?isblocked=${isblocked}&flag=${flag}&validtime=${validtime}&city=${city}`)
    // this.goTo(`../cardRecord/cardRecord?isblocked=${isblocked}&flag=${flag}&validtime=${validtime}&city=${city}`)
  },
  didUpdate(props) {
    const { refundMoneyObj } = props;
    const data = {};
    data.city = refundMoneyObj ? refundMoneyObj.city : '';
    this.setData(data);
  },
  countTime() {
    const { time } = this.data;
    if (time <= 0) return;
    setTimeout(() => {
      this.setData({ time: time - 1 });
      this.countTime();
    }, 1000);
  },
  onLoad(option) {
    console.log(option)
    const { isblocked,flag,validtime,city}=option;
    let userList = wx.getStorageSync('userList');
    console.log(userList)
    console.log(flag);
    this.setData({
      userList, isblocked, flag, validtime, city
    })
  }
},
  'app.user',
  'lease.deviceDetail',
  'app.refundMoney',
  'package.refundMoneyObj'
);
