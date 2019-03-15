// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { models } = require('../index/index');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({
  data: {
    disableds:true,//BTN
    hiddenName: true,
    evaContent:'输入您的建议和反馈',
   itemList:'' ,
    vauFeedback:'',
    inputValue:'',
    city:'',
    province:'',
    deposit:'',
    isSelecte:false
  },
  itemSelected: function (e) {
    var index = e.currentTarget.dataset.index;
    console.log(index)
    var item = this.data.itemList[index];
    item.isSelected = !item.isSelected;
    
    this.setData({ itemList: this.data.itemList});
  },
  checkboxChange: function (e) { 
    console.log('checkbox发生change事件，携带value值为：', e.detail.value)
    let vauFeedback = e.detail.value;
   
    if (vauFeedback != null){
      this.setData({ vauFeedback, disableds:false }); 
    }else{
    
    this.setData({ vauFeedback, disableds:true}); }
  },

  textDisplay:function(e){
    let hiddenName = this.data.hiddenName
    let isSelecte  = this.data.isSelecte
    this.setData({
      hiddenName: !hiddenName,
      isSelecte: !isSelecte,
      disableds:false
    });
  },
  bindinputs:function(e){//获取输入框的值
    console.log(e.detail.value)
    const inputValue = e.detail.value;
    this.setData({inputValue});
  },
  submission:function(e){
    // let vauFeedback = this.data.vauFeedback ;
    
    let vauFeedback = this.data.vauFeedback;
    let inputValue =this.data.inputValue;
    console.log(inputValue)
    let city = this.data.city;
    let province = this.data.province;
    const deposit = this.data.deposit;
    if (vauFeedback || inputValue){} else{
      app.alert('内容不能为空')
      return;
    }
    console.log(deposit)
    console.log('跳转')
    this.goTo(`../verifyMobile/verifyMobile?city=${city}&refundMoney=${deposit}
    &province=${province}&vauFeedback=${vauFeedback}&inputValue=${inputValue}`);
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(opt) {
  console.log(opt)
    this.setData({ city: opt.city, province: opt.province, deposit: opt.refundMoney});
  wx.showLoading({
    title: '加载中',
  })
api.userFeedbackList({ asc: false, orderByField: 'id', current: 1, size: 10, query: {} }).then(res =>{
  wx.hideLoading();
 let itemList = [];
let data = res.records;
 for (let i = 0; i < data.length; i++) { data[i].isSelected = false; itemList.push(data[i])  } console.log(itemList)
 this.setData({itemList});
}).catch(err => { console.error(err);; });   }

},
  'order.currentOrder',
  'lease.power'
);
