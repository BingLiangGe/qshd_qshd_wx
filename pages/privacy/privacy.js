// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
getStoreToPage({
  data: {
    inviter:0,
     oldUser:''
   
  },
  
  didUpdate({ list, user }) {



  },
  getUserOld() {

    api.getOldUser({}).then(res => {
      console.log('获取当前老用户')
      console.log(res)
      if (res) {
        this.setData({ oldUser: res.name});
      }

    }).catch(err => {
      console.log(err)
    });

  },
	/**
	 * 生命周期函数--监听页面加载
	 */
  onLoad() {
    this.getUserOld();
    api.getCountUser().then(res => {
      this.setData({
        inviter: res.countUser,
        oldUser: res.inviter
      })
    });
 
 
  },
  onShareAppMessage(res) {
    const { user} = this.props;
    if (res.from === 'button') {
    }
    return {
      title: '换电一时爽，一直换电一直爽！兄dei，骑士换电一起爽！',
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
