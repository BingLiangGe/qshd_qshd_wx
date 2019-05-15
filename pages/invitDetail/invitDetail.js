// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
getStoreToPage({
  data: {

    currentData: 1,
  },
  bindchange(e){
    const that = this;
    that.setData({
      currentData: e.detail.current
    })
  },
  checkCurrent(e) {
    const that = this;
    if (that.data.currentData === e.target.dataset.current) {
      return false;
    } else {that.setData({ currentData: e.target.dataset.current }) }
  },
  didUpdate({ list, user }) {



  },

  getUserOld() {

    api.getOldUser({}).then(res => {
      console.log('获取当前老用户')
      console.log(res)
      if (res) {
        this.setData({ oldUser: res.name });
      }

    }).catch(err => {
      console.log(err)
    });

  },
	/**
	 * 生命周期函数--监听页面加载
	 */
  onLoad() {



  },


  onShow() { }
},
  'app.user',
  'app.wallets',
  'package.list'
);
