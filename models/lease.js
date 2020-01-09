/** 租赁流程 */
const regeneratorRuntime = require('../libs/regenerator-runtime');
const { effects: { call, select, take } } = require('../libs/redux-saga');
const { sdk } = require('../libs/platform-sdk/index');
const { wait, getBalance, urlToSno } = require('../utils/util');
const appApi = require('../services/app'); 
const extend = require('./base');
let count = 0;
const refreshOrderTime = 10000;
let refreshOrderKey = 0;
let showOrderLoadingKey = 0;

function showModal(title, content) {
	return new Promise((res, ret) => {
		wx.showModal({
			title,
			content,
			success(r) {
				if (r.confirm) {
					res();
				} else if (res.cancel) {
					ret();
				}
			}
		});
	});
}

module.exports = extend({
	namespace: 'lease',
	state: {
		sno: '',
		paySuccess: false,
		order: void 0,
		deviceDetail: null,
    nextpassword:'',//下发的密码
    operationRecordId:'',//返回的ID
    getDetailSno:'',
		message: '',
		code: 0
	},
	effects: {
		*scan({ url }, { put }) {
			const { app, lease: { fetchOrder } } = yield select(s => s);
			if (!fetchOrder) {
				wx.showLoading({ title: '同步订单...', mask: true });
				yield take('lease/setFetchOrder');
			}
			let user = app.user;
			if (!user) {
				wx.showLoading({ title: '正在登录...', mask: true });
				yield put({ type: 'app/login' });
				const ac = yield take('app/loginSuccess');
				user = ac.user;
			}

       const mobile = user.mobile;
      if (!mobile) {
        wx.navigateTo({ url: '../phoneNumber/phoneNumber?binding=true' });
        return;
      }
			wx.showLoading({ title: '获取设备信息', mask: true });
			if (!url) {
				try {
					url = yield call(sdk.scanQRCode);
				} catch (error) {
					wx.hideLoading();
					return;
				}  
			}
			const sno = urlToSno(url);
      
			if (!sno) {
				wx.showModal({ title: '扫码错误', content: '二维码不正确' });
				wx.hideLoading();
				return;
			}
      wx.setStorage({
        key: 'sno',
        data: sno,
      })
			try {
				const detail = yield call(appApi.getDeviceDetail, sno);
        console.log(detail)
				const { order } = yield select(s => s.lease);
				if (detail.onlineStatus !== 1) {
					wx.hideLoading();
					wx.showModal({ title: '设备离线', content: '当前电池柜已离线，暂不能租用。' });
					return;
				}
				if (order && !detail.exchangeAvail) { // 不够1空仓不能换电池
					wx.hideLoading();
					wx.showModal({ title: '空仓不足', content: '当前电池柜空仓不足1仓，暂时不能换电池。' });
					return;
				}
				if (!detail.borrowAvail) { // 没有可借电池
					wx.hideLoading();
					wx.showModal({ title: '电池不足', content: '当前电池柜电池不足，暂时不能租借。' });
					return;
				}
				yield put({ type: 'package/set', refundMoneyObj: detail.feeStandard });// 提前获取押金和月卡金额
				yield put({ type: 'set', sno, paySuccess: false, deviceDetail: detail });
				wx.hideLoading();
				if (order) {
          	
          if (order.statusCode == -2 || order.statusCode == 2){
            wx.showModal({ title: '异常订单', content: '暂时不能租借，请联系管理员' });
            return;
          }
        	yield call(showModal, '更换电池', '确定更换电池吗？');
					yield put({ type: 'replace', sno });
				} else {
					wx.navigateTo({ url: '../pay/pay' });
				}
			} catch (error) {
				wx.hideLoading();
			}
		},
    *nextPassWord({ url,callback }, { put }){
      if (!url) {
        try {
          url = yield call(sdk.scanQRCode);
        } catch (error) {
          wx.hideLoading();
          return;
        }
      }
      const sno = urlToSno(url);
      console.log(sno)
      const nextPassword = yield call(appApi.getCabinetLoginPassword,  sno );
      console.log(nextPassword)
      yield put({ type: 'set', getDetailSno: sno });
     
      yield put({ type: 'set', nextpassword: nextPassword.password });
      yield put({ type: 'set', operationRecordId: nextPassword.operationRecordId });
      callback(111)

    },
    *queryCompleted({ init},{put}){
      const { app, lease: { getDetailSno, operationRecordId } } = yield select(s => s);
      
     
      try {
        const getFinish = yield call(appApi.getCabinetLoginPasswordFinish, {sno: getDetailSno, operationRecordId: operationRecordId});
        console.log(getFinish)
        wx.reLaunch({
          url: '../myInfo/myInfo',
        })
      } catch (error) {
      }
    },
      
    *colBattery({ url }, { put }){
      if (!url) {
        try {
          url = yield call(sdk.scanQRCode);
          const sno = urlToSno(url);
          console.log(sno)
          if (!sno) {
            wx.showModal({ title: '扫码错误', content: '二维码不正确' });
            wx.hideLoading();
            return;
          }
        } catch (error) {
          wx.hideLoading();
          return;
        }

      }

      },
    *takeBattery({ url }, { put }) {
      
      if (!url) {
        try {
          console.log(1)
          barCode = yield call(sdk.scanQRCode); //电池条形码
  
          
          console.log(barCode)
          // wx.showModal({ title: "是否录入电池，条形码为：", content: url });
          //   wx.hideLoading();
          //   return;

          wx.showModal({
            title: '是否录入电池，条形码为：',
            content: barCode,
            cancelText: '否',
            confirmText: '是',
            success: function (res) {
              if (res.confirm) {
                            
               
            
              } else if (res.cancel) {
                console.log('用户点击取消')
              }
            }

          });
          
        } catch (error) {
          wx.hideLoading();
          return;
        }  
      
      }
    },
    // *scan({ init }, { put }) {
    //   const { app, lease: { fetchOrder } } = yield select(s => s);
    //   let user = app.user;
	  //   	wx.showLoading({ title: '正在登录...', mask: true });
		// 		yield put({ type: 'app/login' });
				
    //   if (!user) {
		// 		wx.showLoading({ title: '正在登录...', mask: true });
    //     console.log(1)
		//  		yield put({ type: 'app/login' });
		//  		const ac = yield take('app/loginSuccess');
		// 	user = ac.user;
		//  	}

    // },



		*order({ payType, mode }, { put }) { // 下单支付
			const { sno } = yield select(s => s.lease);
			wx.showLoading({ title: '正在下单...', mask: true });
			try {
				const order = yield call(appApi.order, { sno });// 下单
				yield put({ type: 'pay', order, payType, sno, checkOrder: true });
			} catch (error) {
				wx.hideLoading(); 
			}
		},
		*pay({ order, payType, sno, checkOrder }, { put }) {
			const { wallets } = yield select(s => s.app);
			const balance = getBalance(wallets);
			if (order.payMoney) { // 非包月
				if (!payType && order.payMoney > balance) payType = 1;
				if (payType === 1) {
					const prePay = yield call(appApi.prePay, {
						orderNo: order.orderNo,
						payType: 1,
						sno
					});
					yield call(sdk.wxPay, prePay);
				} else {
					if (order.payMoney > balance) {
						wx.showToast({
							title: '余额不足',
							icon: 'loading',
							duration: 2000
						});
						return setTimeout(() => wx.navigateTo({ url: '../recharge/recharge' }), 2000);
					}
					yield call(appApi.walletPay, { orderNo: order.orderNo });
					yield put({ type: 'app/getWallets' });
				}
				yield put({ type: 'paySuccess', order });
			} else {
				if (checkOrder) yield put({ type: 'checkOrder', orderNo: order.orderNo });
				else yield put({ type: 'refreshOrder' });// 直接刷一次订单
			}
		},
		*paySuccess({ order }, { put }) {
			wx.showLoading({ title: '订单确认中...', mask: true });
			yield put({ type: 'set', changeBatteryOrder: null });
			yield put({ type: 'checkOrder', orderNo: order.orderNo });
		},
    *showOrderLoading({ctrlNumber }, { put }) { // 刷新状态框
      wx.hideLoading();
  
      count = ++count;
      let res = null;
      try {
        res = yield call(appApi.ctrlState, { ctrlNumber} );
      } catch (error) {
        console.error('刷新状态失败，1秒后重试');
        yield put({ type: 'set', message: null, code: null });        
        return
      }
      if (res) {
        console.log(res.desc)
        if (res.desc){

       
        yield put({ type: 'set', message: res.desc, code: res.code });
        }
        if (res.code) {
          count = 0;

          yield call(wait, 3000);
          yield put({ type: 'set', message: null, code: null });
          return;
        }
    
      }
      yield call(wait, 3000);

      if (count > 20) {
        yield put({ type: 'set', message: '超时结束', code: null });
        yield call(wait, 3000);
        yield put({ type: 'set', message: null, code: null });
        count = 0;
        return;
      }
      yield put({ type: 'showOrderLoading', ctrlNumber});
    },
    *openDoor({ ctrlType, door,sno},{put}){
      //小程序开仓取电池 开空仓 ，2:去电池 1：开空仓
      ///openCabinet  , sno, ctrlType: ctrlType, door, 
      const openCabinet = yield call(appApi.openCabinet, { ctrlType, sno, door});
      console.log(openCabinet)
      const ctrlNumber = openCabinet.ctrlNumber;
      if (ctrlNumber){
        yield put({ type: 'set', message:"正在开启舱门...", code: null });
      }
      yield put({ type: 'showOrderLoading', ctrlNumber });
    }
	
	
	},
	reducers: {
		hideLowPower(state) {
			return { ...state, lowPowerShowed: true };
		},
		setFetchOrder(state, { order }) {
			return { ...state, fetchOrder: true, order };
		}
	}
});
