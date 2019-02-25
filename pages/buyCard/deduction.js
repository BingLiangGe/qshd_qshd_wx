// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');

getStoreToPage({
  data: {
    isRefund:false,
    couponList:'',
    couponkey:'',
    free:''
  },
  valueChange({ detail }) {
    this.setData({ value: detail.value });
  },
  useCashCoupon(e){
  
    const {couponkey,free} = e.currentTarget.dataset;
    console.log(free)
    this.setData({ isRefund: true, couponkey, free });
      },
  retreatTimePackage(){
     const { couponkey, free}=this.data;
     wx.setStorageSync('couponkey', couponkey);
     wx.setStorageSync('free', free);
    wx.navigateBack({
      detail:1
    })
    console.log(couponkey)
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
    console.log(province)
    const { user} = this.props;
   const userId =user.id;
   
    api.couponReturnList({ userId, city, province}).then(res => {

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
