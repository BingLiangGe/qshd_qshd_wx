// 验证手机号退押金
const { connectPage } = require('../../utils/pageUtil');
const { getStore } = require('../../utils/getStore');
const { getPackage, equalCity } = require('../../utils/util');
const api = require('../../services/app');
const app = getApp();

connectPage({
  data: {
    codeDisabled: true,
    mobileDisabled: true,
    submitDisabled:true,
    smsCode: '',
    mobile: '请输入手机号码',
    time: 0,
    reason_id: '',
    reason_context: '',
  },
  getCode() {
    const { mobile, mobileDisabled, time } = this.data;
    const  myreg = /^[1][2,3,4,5,6,7,8,9][0-9]{9}$/;
    if (! myreg.test(mobile)) {
     app.alert('请填写正确的手机号码')
     return ;
    }
    api.messageCodeChange(mobile).then((res) => {
     
      this.setData({ time: 60, submitDisabled:false});
      this.countTime();
    });
  },
  mobileInput({ detail }) {
    const data = { mobile: detail.value };
    if (/^1[23456789]\d{9}$/.test(detail.value)) data.mobileDisabled = false;
    this.setData(data);
  },
  submit() {
    const { smsCode, mobile,  } = this.data;
    wx.showLoading({ title: '提交中', })
      api.changePhone({
        smsCode,mobile
    }).then(res => {
      app.alert('手机号码修改成功');
      wx.hideLoading();
      this.props.dispatch({ type:'app/getUserInfo'});
      setTimeout(function () {
        wx.redirectTo({
          url: '../account/account',
        })
      }, 2000)

        }).catch(err => {
          wx.hideLoading();
          console.error(err);;
        });
  },
  verifyInput({ detail }) {
    const data = { smsCode: detail.value };
    if (detail.value.length === 4) data.codeDisabled = false;
    this.setData(data);
  },
  //获取手机号
  mobileInput({ detail }) {
    const data = { mobile: detail.value };
    if (/^1[345678]\d{9}$/.test(detail.value)) data.mobileDisabled = false;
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


 

  didUpdate(props) {
    console.log(props);
   
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(opt) {


 
  }
},
  getStore('app.user', 'package.list', 'lease.order')
);
