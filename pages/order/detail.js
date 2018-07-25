// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const { models } = require('../index/index');

getStoreToPage({
  data: {
		models
	},

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
	}
},
'order.currentOrder',
'lease.power'
);
