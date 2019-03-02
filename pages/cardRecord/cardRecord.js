// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');
const { getPackage, buttonClicked } = require('../../utils/util');
const app = getApp();

getStoreToPage({
  data: {
    userList: '',
    isblocked: '',
    coupon:'',
    orderNo:'',
    reFee:'',
    remainderDay:'',

    province:'',
    buttonClicked: false, //处理多次点击
    flag: '',
    count:'',
    blockedPackageTime:'',
    validtime: '',
    city: '',
    coupon: false,
    isRefund:false
  },
  frozen(){
   console.log(1);
  },

  retreatTimePackage(){
    buttonClicked(this);
    const orderNo = this.data.orderNo;
    console.log(orderNo)
    api.retreatTimePackage(orderNo)
      .then(res => {
        if(res==false){
          app.alert('退款失败，请联系管理员')
        } else{
          app.alert('退款成功，如需继续换电请购买月卡')
        }

        setTimeout(function () {
          wx.navigateBack({
            delta: 2
          })
        }, 2000)
        this.setData({ isRefund: false });
      }
      ).catch(err => {
        this.setData({ isRefund: false });

      });
  },
  refundModal(e) {
    const orderNo = e.currentTarget.dataset.orderno;
    console.log(orderNo)
    this.retreatTimePackageInfo(orderNo)
    this.setData({ isRefund: true, orderNo: orderNo }); 
    
    
     },
  showModals() {this.setData({ coupon: true});},
  hideLowPower() { this.setData({ coupon: false });},
  hideRefundM() { this.setData({isRefund: false });},
  goToBuyCard(e) {
    const { city, province } = this.data
    
    this.goTo(`../buyCard/buyCard?city=${city}&province=${province}`)
    // this.goTo(`../cardRecord/cardRecord?isblocked=${isblocked}&flag=${flag}&validtime=${validtime}&city=${city}`)
  },
  retreatTimePackageInfo(orderNo){
    api.retreatTimePackageInfo(orderNo).then(res => {

      this.setData({ reFee:res.reFee, remainderDay:res.remainderDay }); 
    }).catch(err => {
      this.setData({ isRefund: false });
      
       console.error(err);});
  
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

  isFreeze() {
    const { dispatch, refundMoneyObj} = this.props;
    const isBlocked = this.data.isblocked == 0 ? '1' : '0';
    const {  id, city, province, promotionList, discountType} = refundMoneyObj;
    api.setFrozenOrThaw({ city: city,  province: province,   isBlocked: isBlocked })
      .then(res => {
        dispatch({
          type: 'package/refreshcate',
          city,
          province
        });
        if (isBlocked == 0) {
          app.alert('月卡已经解冻，可以继续使用骑士换电服务！')
          setTimeout(() => wx.navigateBack({
            delta: 3
          }), 1000);
        } else {
          app.alert('月卡冻结已生效，如需继续租电服务请解冻月卡！')
          setTimeout(() => wx.navigateBack({
            delta: 3
          }), 1000);
        }
      }
      ).catch(err => {
        this.setData({ coupon: false });
        console.error(err);
      });

  },
  onLoad(option) {
    console.log(option)
    const { isblocked, flag, validtime, } = option;
    const city = wx.getStorageSync('city');
    const province = wx.getStorageSync('province');
    let userList = wx.getStorageSync('userList');
    console.log(city)
    if (validtime !== "null" && flag =="true") {
      api.remind(city).then(res => {
        const {
          count,
          blockedPackageTime
        } = res;
        console.log(res);
        this.setData({   
          count: count,
          blockedPackageTime: blockedPackageTime
        })
      }).catch(err => {
        console.error(err);
      });
    }
    this.setData({
      userList, isblocked, flag, validtime, city, province
    })
  }
},
  'app.user',
  'lease.deviceDetail',
  'app.refundMoney',
  'package.refundMoneyObj'
);
