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
    const islogin=true;
    if (!mobile || !password) {
     app.alert("账号或密码不能为空")
      return;
    }
    this.setData({ stopClicked: true});
    wx.login({
      success: res => {
       const code = res.code;
        api.login({ password, mobile, code }).then(res => {
          wx.reLaunch({
            url: '../myInfo/myInfo?islogin='+islogin,
          })
      
          setData('token', res.jwtAuthenticationDto.token);
          wx.setStorageSync('username', res.dmsUser.username);
          wx.setStorageSync('uid', res.dmsUser.id);
          wx.setStorageSync('token', res.jwtAuthenticationDto.token);
          wx.setStorageSync('mobile', res.dmsUser.mobile);
          wx.setStorageSync('batteryCount', res.batteryCount);
          wx.setStorageSync('cabinetCount', res.cabinetCount);
          
        
          setTimeout(() => { this.setData({ stopClicked: false }); }, 3000)
          //   wx.navigateBack({
          //  delta:1
          //   })


        }).catch(err => {
          this.setData({ stopClicked: false });
        });
      }
    })
 
   
    
    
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
