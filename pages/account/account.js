// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({
  data: {
    showTel: false,
    showNotice:false,
    noticeList:'',
    display: '',
    city: '',
    onPageScroll:'100%',
    nick_name: '',
    avatar: '',
    customer_info: '',
    customer_info_str: {
      "cellphones": [["", "18600164484"]], //数组 [[电话ID, 电话文本]]
    },
  },
  navigateErcode() {
    const { order } = this.props;
    if (order) {
      wx.navigateTo({
        url: '../offline/getLocation',
      })
    } else {

      app.alert('没有订单')
    }
    console.log(order)
  },
  offlineScan() { // 扫码逻辑
    const {
      user,
      dispatch
    } = this.props;
    //    if (!user ) {
    //   	wx.showToast({
    //   		title: '用户未登录',
    //   		icon: 'loading',
    //   		duration: 2000
    //   	});
    //   	return;
    //  }
    dispatch({
      type: 'lease/offlineScan'
    });
  },
  callTel() {
    this.setData({ showTel: !this.data.showTel });
  },
  call() {
    wx.makePhoneCall({
      phoneNumber: '4008321832'
    });
  },
  showview() {
    this.setData({
      display: "block"
    })
  },
  hideview() {
    this.setData({
      display: "none"
    })
  }
,
  onPageScroll(e) {
    console.log(e.scrollTop);//{scrollTop:99}
    let that=this;
    const scrollTop = e.scrollTop;
    wx.getSystemInfo({
      success(res) {
        console.log(res);
        // 屏幕宽度、高度
        const windowHeight = res.windowHeight + scrollTop;
        console.log(windowHeight);    
        that.setData({ onPageScroll: windowHeight })
      }
    })
  },
  
  getNotice() {
    api.getNotice().then(res => {
      console.log(res);
      if (res.length !== 0) {
        const noticeList = res;
        const notic = wx.setStorageSync('noticeList', noticeList)
        this.setData({ noticeList, showNotice: false });
      } else {
        this.setData({ showNotice: true })
      }
    });

  },
  didUpdate({ list, user }) {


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
    this.getNotice();
    const { user } = this.props;
    this.setData({ mobile: user && user.mobile ? user.mobile.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '******' });
  },
  onShow() { }
},
  'app.user',
  'app.wallets',
  'package.list'
);
