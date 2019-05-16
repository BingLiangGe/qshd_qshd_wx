/** 租赁流程 */
const regeneratorRuntime = require('../libs/regenerator-runtime');
const { effects: { call, select, take } } = require('../libs/redux-saga');
const { sdk } = require('../libs/platform-sdk/index');
const { wait, getBalance, urlToSno } = require('../utils/util');
const appApi = require('../services/app');
const extend = require('./base');
const app = getApp();
const refreshOrderTime = 10000;
let refreshOrderKey = 0;
let showOrderLoadingKey = 0;
let count=0;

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
		power: 100, // 租赁中的电池电量
		lowPowerShowed: false,
		fetchOrder: false, // 是否已经请求了订单
		changeBatteryOrderNo: null, // 换电池时新加的订单
		message: '',
		code: 0,
    staus:true
	},
	effects: {
    *offlineScan({ url }, { put }){
      const { app, lease: { fetchOrder } } = yield select(s => s);
      let user = app.user;
      const mobile = user.mobile;
      if (!user) {
        wx.showLoading({ title: '正在登录...', mask: true });
        yield put({ type: 'app/login' });
        const ac = yield take('app/loginSuccess');
        user = ac.user;
      }
      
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
      // wx.navigateTo({ url: '../offline/offline?sno='+sno });
      try {
        const detail = yield call(appApi.getPinKey, sno);
        if (detail){
          wx.navigateTo({ url: '../offline/offline?Value=' + detail });
        }else{
          wx.showModal({
            title: '',
            content: '',
          })
        }
        
      } catch (error) {

        wx.hideLoading();
        return;
      }  


      wx.hideLoading();
       
    },
    *get({put}){
      const { user } = yield select(s => s.app);
           
      console.log(user)
    },

		*scan({ url }, { put }) {
			const { app, lease: { fetchOrder } } = yield select(s => s);
			if (!fetchOrder) {
				wx.showLoading({ title: '同步订单...', mask: true });
        setTimeout( () =>{

          wx.hideLoading()
        }, 15000);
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
			try {
        wx.setStorage({
          key: 'sno',
          data: sno,
        })
				const detail = yield call(appApi.getDeviceDetail, sno);
        console.log(detail);
        const list = yield call(appApi.getPackage);
        yield put({ type: 'package/set', list });
        const { order } = yield select(s => s.lease); 
				if (detail.onlineStatus !== 1) {
					wx.hideLoading();
					wx.showModal({ title: '设备离线', content: '当前电池柜已离线，暂不能租用。' });
					return;
				}
     
        // if (!detail.borrowAvail) { // 没有可借电池
        //   wx.hideLoading();
        //   wx.showModal({ title: '空仓不足', content: '当前电池柜空仓不足，暂时不能租借。' });
        
        //   return;
        // }
				// if (order && !detail.exchangeAvail) { // 不够1空仓不能换电池
				// 	wx.hideLoading();
        
        //   wx.showModal({ title: '电池不足', content: '当前电池柜电池不足，暂时不能租借。' });
				// 	return;
				// }
			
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
      


		*order({ payType, mode }, { put }) { // 下单支付
			const { sno } = yield select(s => s.lease);
     
			wx.showLoading({ title: '正在下单...', mask: true });
			try {
				const order = yield call(appApi.order, { sno });// 下单
        console.log(order);
				yield put({ type: 'pay', order, payType, sno, checkOrder: true });
			} catch (error) {
        console.log(error);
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
		*checkOrder({ orderNo }, { put }) {
			// for (let i = 0; i < 30; i++) {
			// 	try {
			// 		const orderData = yield call(appApi.orderDetail, orderNo);
			// 		orderData.statusCode = orderData.status;
			// 		if (orderData.statusCode === 4) {
			// 			wx.hideLoading();
			// 			yield put({ type: 'set', order: orderData, paySuccess: true, lowPowerShowed: false });
			// 			refreshOrderTime = 10000;
			// 			yield call(wait, refreshOrderTime);
			// 			yield put({ type: 'refreshOrder' });
			// 			return;
			// 		}
			// 	} catch (error) {
			// 		console.error(`checkOrder 错误${error}`);
			// 	}
			// 	yield call(wait, 1000);
			// }
			// wx.hideLoading();
			// wx.showModal({ title: '确认超时', content: '订单超时，请联系客服。' });
			yield put({ type: 'showOrderLoading', orderNo, checkOrder: true });
		},
    *reFetchOrder({ init }, { put }) {
      const { user } = yield select(s => s.app);
      if (user) {
        let newData = null;
        try {
          newData = yield call(appApi.getUsingOrder);
          yield put({ type: 'setFetchOrder', order: newData });
        } catch (error) {
          return console.error('刷新订单错误', error);
        }
      }
    },
   
		*refreshOrder({ init }, { put }) {
			console.log('刷新');
			refreshOrderKey = Math.random();
			const thisKey = refreshOrderKey;
			const { user } = yield select(s => s.app);
      console.log(user)
			if (user) {
				let newData = null;
				try {
					newData = yield call(appApi.getUsingOrder);
					yield put({ type: 'setFetchOrder', order: newData });
				} catch (error) {
					return console.error('刷新订单错误', error);
				}
				console.log('刷到订单', newData);
				const { changeBatteryOrder } = yield select(s => s.lease);
				if (!newData) {
					if (!init)wx.hideLoading();
					if (changeBatteryOrder) { // 换电池
						yield put({ type: 'set', changeBatteryOrder: null });
						yield put({ type: 'pay', order: changeBatteryOrder, sno: changeBatteryOrder.sno });
					}
					return;
				} else {
					if (changeBatteryOrder && changeBatteryOrder.orderNo === newData.orderNo) { // 已经切换了换电池的订单
						wx.hideLoading();
						yield put({ type: 'set', changeBatteryOrder: null });
						// wx.showModal({ title: '更换电池', content: '新电池柜门已打开，请取走电池。' });
						// refreshOrderTime = 10000;
					}
       
					yield put({ type: 'set', order: newData });
					if (!newData.batterySno) return;// 没有电池不刷订单
					const data = yield call(appApi.getDeviceData, newData.batterySno);// 刷新设备电量信息
					yield put({ type: 'set', power: data.battery_soc });
				}
			}
			console.log(`等${refreshOrderTime / 1000}秒`);
			yield call(wait, refreshOrderTime);
			if (thisKey !== refreshOrderKey) return;
			yield put({ type: 'refreshOrder' });
		},

    
		*showOrderLoading({ orderNo, checkOrder }, { put }) { // 刷新状态框
			wx.hideLoading();
			refreshOrderKey = -1;// 停止刷新订单
      count = ++count;
			// showOrderLoadingKey = Math.random();
			// const thisKey = showOrderLoadingKey;
			let res = null;
			try {
				res = yield call(appApi.ctrlState, orderNo, true);
			} catch (error) {
				console.error('刷新状态失败，1秒后重试');
			}
			if (res) {
				yield put({ type: 'set', message: res.msg, code: res.state });
				if (!res.next) {
          count = 0;
					if (checkOrder) yield put({ type: 'set', paySuccess: true, lowPowerShowed: false });
					yield put({ type: 'refreshOrder' });
					yield call(wait, 3000);
					yield put({ type: 'set', message: null, code: null });
          
        
					return;
				}
			}
			yield call(wait, 3000);
			// if (thisKey !== showOrderLoadingKey) return;// 防止重复触发
    
      
       console.log(count)
      if (count >40) {
        yield put({ type: 'set', message: null, code: null });
        wx.showModal({
          title: '超时结束',
          content: '',
        })
       count =0;
        return;
      }
			yield put({ type: 'showOrderLoading', orderNo, checkOrder });
		},
		*return(action, { put }) {
			yield put({ type: 'set', changeBatteryOrder: null });
			const { order, fetchOrder } = yield select(s => s.lease);
      
			let url = null;
			try {
				url = yield call(sdk.scanQRCode);
			} catch (error) {
				wx.hideLoading();
				return;
			}
			const sno = urlToSno(url);
			if (!sno) {
				wx.showModal({ title: '扫码错误', content: '二维码不正确' });
				wx.hideLoading();
				return;
			}
			if (fetchOrder && !order) return;
			wx.showLoading({ title: '获取设备信息', mask: true });
			try {
				const detail = yield call(appApi.getDeviceDetail, sno);
				if (order && detail.repayAvail < 1) { // 不够2空仓不能还电池
					wx.hideLoading();
					wx.showModal({ title: '空仓不足', content: '当前电池柜空仓不足2仓，暂时不能还电池。' });
					return;
				}
				wx.showLoading({ title: '等待归还', mask: true });
				yield call(appApi.retuen, sno);
				yield put({ type: 'showOrderLoading', orderNo: order.orderNo });
			} catch (error) {
				console.log('发送指令失败', error);
			}
			wx.hideLoading();
		},
		*replace({ sno }, { put }) { // 换流程
			const { order: oldOrder } = yield select(s => s.lease);
			wx.showLoading({ title: '等待归还', mask: true });
      try {
      const order = yield call(appApi.changeBattery, sno);
        console.log(order)
     } catch (error) {
        console.log("order");
        console.log(error)
        }
			try {
				// const order = yield call(appApi.changeBattery, sno);
				yield put({ type: 'set', changeBatteryOrder: order });
				yield put({ type: 'showOrderLoading', orderNo: oldOrder.orderNo });
			} catch (error) {
				console.log('发送指令失败', error);
			}
			wx.hideLoading();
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
