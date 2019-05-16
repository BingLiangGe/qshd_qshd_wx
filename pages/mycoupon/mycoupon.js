// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
const api = require('../../services/app');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const {
  getPackage
} = require('../../utils/util');
const app = getApp();
getStoreToPage({
    data: {
      expires: true,
      ywcoupon: true,
      records: '',
      scrollTop: 0,
      scrollHeight: 0,
      isFirstLoad: true, // 用于判断List数组是不是空数组，默认true，空的数组
      current: 0, //当前页
      hiddenloading: true, // “加载更多
    },
    immediate(e) {
      console.log(e);
      const couponKey = e.currentTarget.dataset.text;
      console.log()
      const {
        dispatch,
        refundMoneyObj
      } = this.props;
      const {
        user
      } = this.props;
      const {
        province,
        city
      } = user;
      console.log(province, city)
      api.couponused({
          couponKey
        }).then((res) => {
          if(res==true){
           app.alert("使用成功");}else{
            app.alert("优惠券使用失败");
           }
          setTimeout(function() {
            wx.navigateBack({
              delta:1
            })
          }, 2000)

        })
        .then(() => {


        })
        .catch(err => {
          console.error(err);;
        });

    },
    //事件处理函数
    DingBu: function(e) {
      // console.log('使用局部方法滑动到了页面底部');
      // const current = this.data.current;
      // api.couponlist({ current: current, }).then((res) => {
      //   let list = this.data.records;
      //   console.log(list)
      //   let records = res.records;
      //   for (var i = 0; i < records.length; i++) {
      //     list.push(records[i]);
      //   }

      //   this.setData({
      //     records: list,
      //     current: this.data.current + 1,

      //   });
      // }).catch(err => { console.error(err); app.alert('提交失败'); });

    },
    didUpdate(props) {
      console.log(props)
    },
    scroll: function(event) {
      //该方法绑定了页面滚动时的事件，我这里记录了当前的position.y的值,为了请求数据之后把页面定位到这里来。
      this.setData({
        scrollTop: event.detail.scrollTop
      });
    },
    onReady() {
      //列表请求{ asc: true, current: 1, size: 10, query: {} }
      wx.showLoading({
        title: '加载中',
      })

      api.couponlist({
        asc: false,
        orderByField: 'ctime',
        current: 1,
        size: 30,
        query: {}
      }).then((res) => {
        wx.hideLoading();
        let records = res.records;
        if (records == '') {
          this.setData({
            ywcoupon: false
          });
        }
        this.setData({
          records
        });
      }).catch(err => {
        wx.hideLoading();
        app.alert('更新数据失败');
      });
      var that = this;
    },
    onLoad() {


    },


    onShow() {},

  },
  'app.user',


  'package.refundMoneyObj',
  'package.list'
);