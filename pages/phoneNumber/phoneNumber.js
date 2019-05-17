// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const { setData, getData } = require('../../utils/util');
getStoreToPage({
	data: {
		name: config.name,
    stopClicked:false
	},
  formSubmit(e){
    console.log('form发生了submit事件，携带数据为：', e.detail.value);
    const { mobile, password,  } = e.detail.value;
    if (!mobile || !password) {
     app.alert("账号或密码不能为空")
      return;
    }
    this.setData({ stopClicked: true});
    api.login({ password, mobile  }).then(res => {
      console.log(res.jwtAuthenticationDto.token)
      setData('token', res.jwtAuthenticationDto.token);
      wx.setStorageSync('uid', res.uid);
      wx.setStorageSync('token', res.jwtAuthenticationDto.token);
      wx.setStorageSync('mobile', mobile);
      
 
      wx.setStorageSync('password', password);
      setTimeout(() =>{ this.setData({ stopClicked: false });}, 5000)
      wx.navigateBack({
     delta:1
      })
      setTimeout
    }).catch(err => {
      this.setData({ stopClicked: false});
    });
    
    
  },

    onLoad(option) {
      // console.log(option)
    //   if (option.binding) {
    //   app.alert('您暂时未绑定手机号码，请先绑定手机号码再进行换电');
    // }
  }
},
'app.user'
);
