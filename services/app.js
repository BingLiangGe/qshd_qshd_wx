const config = require('../config');
const makeApi = require('./index');
const { request} = require('../utils/util');

const api = {
  getOpenid: '/app/wx/getOpenid', // 使用code获取openid
  userInfo: '/app/user/get',
  recharge: '/app/order/charge/order', // 充值下单
  order: '/app/order/consume/order', // 下单
  prePay: '/app/wxPay/prePay', // 预支付
  getUsingOrder: '/app/order/using/order', // 获取当前用户正在使用的订单
  getOrder: '/app/order/list', // 获取订单列表
  depositOrder: '/app/order/deposit/order', // 押金下单
  feedback: {
    url: '/app/feedback/create',
    header: {
      'content-type': 'application/x-www-form-urlencoded'
    },
    isBody: true
  }, // 意见反馈
  getDevice: '/app/device/cabinetPosition', // 传经纬度获取附近电池柜
  getCode: '/app/user/messageCodeBind', // 押金验证码
  walletRecord: '/app/wallet/list', // 交易记录
  getWxMobile: '/app/wx/getPhoneNumber', // 提供加密信息给后端解密

  walletPay: '/app/wallet/pay',
  walletList: '/app/wallet/balance',
  getDeviceData: '/app/device/status', // 设备当前数据点状态
  orderDetail: '/app/order/orderAppDetail',
  rechargeList: '/app/wallet/recharge',
  depositRefund: '/app/wallet/refund/order', // 押金退款
  userUpdate: '/app/user/update',
  retuen: '/app/order/returnBattery',
  getDeviceDetail: '/app/device/cabinet',
  packageList: '/app/packages/list', // 包月时长套餐
  packageOrder: '/app/packages/order/add',
  packageValid: '/app/packages/order/valid',
  changeBattery: '/app/order/changeBattery',
  ctrlState: '/app/order/ctrlState',
  getPackage: {
    url: '/app/wallet/groupByArea',
    method: 'get'
  }, // 获取当前用户拥有的套餐
  feeStandardByArea: '/app/feeStandard/byArea', // 获取需要支付的押金金额
  couponExchange: '/app/coupon/exchange',
  couponlist: '/app/coupon/list',
  couponused: '/app/coupon/used',
  userFeedbackList: '/app/wallet/refund/userfeedbacklist',
  messageCodeChange: '/app/user/messageCodeChange',
  changePhone: '/app/user/changePhone',
  getPinKey: '/app/order/getPinKey',
  setFrozenOrThaw: '/app/packages/order/setFrozenOrThaw',
  remind: '/app/packages/order/remind',
  couponReturn: '/app/coupon/couponReturn',
  updateCouponReturn: '/app/coupon/updateCouponReturn',
  getNotice: '/app/notice/getNotice',
  retreatTimePackage: '/app/packages/retreatTimePackage', //退款接口
  couponReturnList: '/app/coupon/couponReturnList',
  couponRtrunCount: '/app/coupon/couponRtrunCount',
  retreatTimePackageInfo: '/app/packages/retreatTimePackageInfo',
  qrCodeOrder: '/app/order/qrCodeOrder/getQrCode ',
  protocol:'/app/protocol/userProtocol/list',
  getOldUser:'/app/coupon/getOldUser',
  inviterInfo:'/app/coupon/inviterInfo',
   getCountUser:'/app/coupon/getCountUser',
  getInviterDetails:'/app/coupon/getInviterDetails'
};

const services = makeApi(api);

module.exports = services;