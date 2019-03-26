// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { getPackage, getBalance, getDeviceStateIconName } = require('../../utils/util');
const config = require('../../config');
const { models } = require('../index/index');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({

  /**
   * 页面的初始数据
   */
  data: {
		batteryMode: null,
		models,
		payType: 2,
		showModal: false,
    showBMonth:false,
		price: 0,
		balance: 0,
    uppon:'',
		singlePay: config.singlePay,
		icon: '',
    packageData:''
	},

	valueChange({ detail }) {
		this.setData({ batteryMode: detail.value });
	},
	selectPay(e) {
		this.setData({ payType: e.target.dataset.value });
	},
	pay() {

		const { payType, batteryMode } = this.data;
    
		this.props.dispatch({ type: 'lease/order', payType: payType * 1, batteryMode });
	},
	goToDeposit() {
		this.goTo('../deposit/deposit');
	},
	goToBuyCard() {
    const {packageData} =this.data;
    const { isBlocked, flag, validtime, city, packageValidTime} =packageData;
    console.log(packageData)
    this.goTo(`../buyCard/buyCard?isblocked=${isBlocked}&flag=${flag}&validtime=${packageValidTime}&city=${city}`);

	},
  submitCoupon(){
wx.navigateBack({
  delta:1,
})
  },

  goMyWallet(){
    const { packageData} =this.data;
    const { isBlocked, flag, validtime, city, packageValidTime, province } = packageData;
    wx.setStorageSync('province', province);
    wx.setStorageSync('city', city);
    console.log(packageData)
    this.goTo(`../cardRecord/cardRecord?isblocked=${isBlocked}&flag=${flag}&validtime=${packageValidTime}`);
  },
	didUpdate({ batteryMode, wallets, deviceDetail, list, paySuccess, user, code, refundMoneyObj }) { // 更新props时会调用
   
		if (this.props && !this.props.paySuccess && paySuccess) {
			setTimeout(() => this.back(), 3000);
		}
		const data = { batteryMode };
		const packageData = getPackage(list, deviceDetail.city, deviceDetail.province);
    console.log(packageData)
    if (packageData &&packageData.card) {  this.setData({ showBMonth: false });} else {this.setData({ showBMonth: true });   }

		data.showModal = !packageData || !packageData.deposit;
  
		data.refundMoney = refundMoneyObj.deposit;
		data.price = refundMoneyObj.price;
		data.balance = getBalance(wallets).toFixed(2);
       
    
		if (packageData) {
    let  userlist = packageData.userTimePackageOrderList;
      wx.setStorageSync('userList', userlist);
      data.packageTime = packageData.packageValidTime;
      if (packageData.isBlocked == 1 && packageData.packageValidTime !== null) { //月卡冻结时的操作
        this.setData({ uppon: true });
      }
		} else {
			data.packageTime = false;
		}

  
   

		data.icon = getDeviceStateIconName(code);
		this.setData(data);
    this.setData({packageData:packageData});
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    // const { dispatch, list } = this.props;
    // console.log(list)
    // list.forEach((lang, index) => {
    //   const { city, province, isBlocked, userTimePackageOrderList } = lang;
    //   console.log(userTimePackageOrderList)
    //   dispatch({ type: 'package/refreshcate', city, province });
    // })

    
	}
},
'app.user',
'app.batteryMode',
'lease.paySuccess',
'lease.deviceDetail',
'app.wallets',
'lease.message',
'lease.code',
'package.list',
'package.refundMoneyObj'
);
