// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const config = require('../../config');
const app = getApp();
getStoreToPage({
	data: {
		name: config.name,
	},
	getPhoneNumber({ detail }) {
		if (detail.iv && detail.encryptedData) { // 获取到加密信息，交给后端解析
			this.props.dispatch({ type: 'app/getPhoneNumber', detail });
		}
	},
	getUserInfo({ detail: { userInfo: info } }) {
		const { dispatch } = this.props;
		if (!info) return;
		dispatch({ type: 'app/updateUserInfo', info });
	},
    onLoad(option) {
      console.log(option)
      if (option.binding) {
      app.alert('您暂时未绑定手机号码，请先绑定手机号码再进行换电');
    }
  }
},
'app.user'
);
