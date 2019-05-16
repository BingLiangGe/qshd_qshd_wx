// 购买月卡
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const api = require('../../services/app');
const {
  sdk
} = require('../../libs/platform-sdk/index');
const {
  getPackage,
  buttonClicked
} = require('../../utils/util');
const app = getApp();
getStoreToPage({
    data: {
      inviter:'',//邀请人
      inviteType:'',//类型
      showMod:false,
      idInput:'',
      data: [],
      selectId: null,
      selectItem: {},
      selectFee:null,
      isFreeze: '',
      count:'',//可用优惠券
      city:'',
      flag: true,
      buttonClicked: false,
      isblocked: '',
      time: 0,
      free:'',
      couponKey:'',
      coupon: false,
      
      blockedPackageTime: ''
    },
    select(e) {
      const {
        data, free
      } = this.data;
      console.log(data);
      const selectId = e.currentTarget.dataset.id;
      const selectFee = e.currentTarget.dataset.fee;
      console.log(selectFee);
      const selectItem = data.find(i => i.id === selectId);
      this.setData({
        selectId,
        selectItem,
        selectFee
      });
    },
  navDuction(){
    const { province, city, selectFee}=this.data;
    console.log(selectFee)
    this.goTo(`../buyCard/deduction?city=${city}&province=${province}&selectFee=${selectFee}`);
  },
  hideModID(){
    this.setData({ showMod: false })
  },
  idInput(e){
    console.log(e.detail.value);
    this.setData({ idInput:e.detail.value})
  },
  updateId(e) {
    console.log(this.data.idInput);
    const userId= this.data.idInput;
    api.inviterInfo(userId).then(res => {
  console.log(res);
  if(res){
    this.getUserOld();
  }else{
    app.alert('添加失败')
  }
     
      this.setData({ showMod: false })

    }).catch(err => {
      console.log(err)
      this.setData({ showMod: false })
    });
  
  },
  updateP(){

    this.setData({ showMod: !this.data.showMod});
  },
    hideLowPower() {
      this.setData({
        coupon: false
      });
      // this.props.dispatch({ type: 'lease/hideLowPower' });
    },
    showModals() {
      console.log(1)
      this.setData({
        coupon: true
      });
    },
  couponRtrunCount(userId, city, province) {   //获取当前可用优惠券
    console.log(this.data.selectFee)
    const free = this.data.selectFee;
    api.couponRtrunCount({
      free,
      userId,
      city,
      province,
    }).then(res => {
      this.setData({
        count: res
      })
     
    }).catch(err => {
      console.log(err)
    });

  },
  getUserOld() {   

    api.getOldUser({}).then(res => {
      console.log('获取当前老用户')
  console.log(res.name)
      console.log(res.type)
  if(res){
    this.setData({ inviter: res.name, inviteType:res.type})
  }

    }).catch(err => {
      console.log(err)
    });

  },
    isFreeze() {
      const {  dispatch, refundMoneyObj } = this.props;
      const isBlocked = this.data.isblocked == 0 ? '1' : '0';
      const { id,
        city,
        province,
        promotionList,
        discountType
      } = refundMoneyObj;
      api.setFrozenOrThaw({
          city: city,
          province: province,
          isBlocked: isBlocked
        })
        .then(res => {
            dispatch({
              type: 'package/refreshcate',
              city,
              province
            });

            if (isBlocked == 0) {
              app.alert('月卡已经解冻，可以继续使用骑士换电服务！')
              setTimeout(() => wx.navigateBack({
                delta: 3
              }), 1000);
            } else {

              app.alert('月卡冻结已生效，如需继续租电服务请解冻月卡！')
              setTimeout(() => wx.navigateBack({
                delta: 3
              }), 1000);



            }
          }

        ).catch(err => {
          console.error(err);
        });

    },

    pay() {

      buttonClicked(this);

      // wx.showLoading({
      //   title: '正在支付',
      //   mask: true
      // }),
      //   setTimeout(() => {
      //     wx.hideLoading();
      //   }, 2000),
      // this.setData({ time: 10, bannedClick: true });
      // this.countTime();

      // wx.showLoading({
      //   title: '正在支付',
      //   mask:true
      // })
      // setTimeout(function () {
      //   wx.hideLoading()
      // }, 2000)

      const {
        dispatch,
        refundMoneyObj
      } = this.props;
      if (!refundMoneyObj) return;
      const {
        id,
        city,
        province,
        promotionList,
        discountType
      } = refundMoneyObj;
      const {
        selectId, 
        couponKey
      } = this.data;
      const deviceSno = wx.getStorageSync('sno');
      const order = {
        feeStandardId: id,
        num: selectId,
      };

      if (discountType === 1 && promotionList && promotionList.length) {
        order.promotionId = selectId;
        delete order.num;
      }
      api.packageOrder(order)
        .then(orderNo => api.prePay({
          orderNo,
          payType: 1,
          couponKey,
          sno: deviceSno
        }).catch(err => {
         console.log(err);
         console.log(data);
          wx.showModal({
            title: '新版本续费需知',
            content: '首次续费时，需扫描充电柜二维码进行续费',
            cancelText: '稍后再续',
            confirmText: '立刻扫描',
            success: function(res) {
              if (res.confirm) {
                dispatch({
                  type: 'lease/scan'
                });
              } else if (res.cancel) {
                return;
              }
            }
          });

        }))
        .then(res =>

          sdk.wxPay(res))
        .then(() => {
          dispatch({
            type: 'package/refreshPackage',
            city,
            province
          });
        });
    },


    setOption(props = this.props) {
      const {
        refundMoneyObj,
        list
      } = props;
      if (!refundMoneyObj) return;
      const {
        price,
        city,
        province,
        promotionList,
        discountType,
        giveList
      } = refundMoneyObj;
    
      console.log(refundMoneyObj);
      const data = discountType === 1 && promotionList && promotionList.length ?
        promotionList.map(p => ({
          id: p.id,
          num: p.num,
          fee: p.fee,
          // name: `${p.num}天免费无限次换电`,
          name: `一个月内无限次换电`,
          remark: '优惠套餐'
        })) :
        discountType === 2 && giveList && giveList.length ? giveList.map(g => ({
          id: g.fullNum,
          num: g.fullNum + g.giveNum,
          fee: (g.fullNum * price).toFixed(2),
          // name: `${g.fullNum + g.giveNum}天免费无限次换电`,
          name: `免费内无限次换电`,
          remark: `含赠送${g.giveNum}天`
        })) : [1, 2, 3, 4, 5, 6].map(i => {
          const id = i * 30;
          return {
            id,
            num: id,
            fee: (id * price).toFixed(2),
            name: `${id}天免费无限次换电`,
          };
        });
        console.log(data);
      this.setData({
        data,
        selectId: data[0].id,
        selectFee: data[0].fee,
        selectItem: data[0],
        packageOrder: getPackage(list, city, province)
      });
    },
    
    didUpdate(props) {
      this.setOption(props);

    },
    countTime() {
      const {
        time
      } = this.data;
      if (time <= 0) return;
      setTimeout(() => {
        this.setData({
          time: time - 1
        });
        this.countTime();
      }, 1000);
    },
    onShow(e) {
      console.log('onShow');
      this.setOption();
      var that=this;
      wx.getStorage({
        key: 'free',  success(res) {
          that.setData({ free: res.data }, ()=> {  
            wx.removeStorageSync('free');});     } });
      wx.getStorage({
        key: 'couponKey', success(res) {
          that.setData({ couponKey: res.data }, () => {
            wx.removeStorageSync('couponKey');
          });
        }
      });
    },
    onLoad(option) {
      console.log(option);
      const { user } = this.props;
      const userId = user.id;
      

      const city = wx.getStorageSync('city');
      const province = wx.getStorageSync('province');
 
      this.setData({ city, province});
      this.couponRtrunCount(userId, city, province);
      this.getUserOld();
    }
  },
  'app.user',
  'package.refundMoneyObj',
  'package.list'
);