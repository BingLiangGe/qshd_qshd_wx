// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
getStoreToPage({
  data: {
    inviter:0
   
  },
  
  didUpdate({ list, user }) {



  },
	/**
	 * 生命周期函数--监听页面加载
	 */
  onLoad() {
    api.getCountUser().then(res => {
      this.setData({
        inviter:res
      })
    });
 
 
  },
  onShareAppMessage(res) {
    const { user} = this.props;
    if (res.from === 'button') {
    }
    return {
      title: '转发',
      path: `/pages/index/index?id=${user.id}`,
      success: function (res) {
        console.log('成功', res)
      }
    }
  },

  onShow() { }
},
  'app.user',
  'app.wallets',
  'package.list'
);
