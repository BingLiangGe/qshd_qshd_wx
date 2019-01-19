// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');

getStoreToPage({
	data: {
		showTel: false,
		city: '',
    nick_name: '',
    avatar: '',
    customer_info: '',
    customer_info_str: {
      "cellphones": [["", "18600164484"]], //数组 [[电话ID, 电话文本]]
    },
	},
	callTel() {
		this.setData({ showTel: !this.data.showTel });
	},
	call() {
		wx.makePhoneCall({
			phoneNumber: '4008321832'
		});
	},
	didUpdate({ list,user }) {
    
  
    const nick_name = user.nickname;
    const { avatar, mobile } = user;
    const customer_info_str = JSON.stringify(this.data.customer_info_str)
    console.log(user)
    this.data.customer_info_str.cellphones = [["", mobile]]
    let customer_info = JSON.stringify(this.data.customer_info_str);
		this.setData({
			city: list.map(p => p.city).join('，')

		});

    this.setData(nick_name, avatar, customer_info);

	},
	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad() {
		const { user } = this.props;
		this.setData({ mobile: user && user.mobile ? user.mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '******' });
	},
	onShow() {}
},
'app.user',
'app.wallets',
'package.list'
);
