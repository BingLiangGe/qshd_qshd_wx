// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({
  data: {
    isRefund:false,
    couponList:'',
    couponkey:'',
    free:'',
    name:'',
    selectFee:''
  },
  valueChange({ detail }) {
    this.setData({ value: detail.value });
  },
  useCashCoupon(e){
  
    const free = e.currentTarget.dataset.free;
    const couponKey = e.currentTarget.dataset.couponkey;
    const name = e.currentTarget.dataset.name;
    const selectFee = this.data.selectFee;
    console.log(selectFee)
    console.log(free)
    if (selectFee < free){
      app.alert('不能使用这张优惠劵');
      return;
    }
  
    this.setData({ isRefund: true, couponKey, free, name});
      },
  retreatTimePackage(){
    const { couponKey, free}=this.data;
    console.log(couponKey)
    wx.setStorageSync('couponKey', couponKey);
     wx.setStorageSync('free', free);
    wx.navigateBack({
      detail:1
    })
    
    console.log(free)
    wx.redirectTo({
      url: '../../pages/buyCard/buyCard' 
    })
  },
  hideRefundM(){
    this.setData({ isRefund: false });
  },
  pay() {
    const { props: { dispatch }, data: { value, amounts } } = this;
    const tem = amounts.find(a => a.value === value);
    dispatch({ type: 'app/recharge', amount: tem.name, id: value });
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(option) {
    console.log(option)
    const city = option.city;
    const province = option.province;
    const selectFee = option.selectFee;
        const free   =option.selectFee;
    const { user} = this.props;
   const userId =user.id;
    this.setData({ selectFee});
   
    api.couponReturnList({ free, userId, city, province}).then(res => {

      const couponList= res;
      this.setData({
        couponList
      })
    }

 
    );
  }
},
  'app.user'
);
