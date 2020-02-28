const config = require('../config');
const makeApi = require('./index');
const { request } = require('../utils/util');

const api = {
  myCabinet:'/dms/app/cabinet/myCabinet',//站点列表


  doors:'/dms/app/cabinet/doors',
  auto:'/dms/app/user/login/auto',
  login:'/dms/app/user/login',
  getBat:'/dms/app/dmsBattery/getBat',
  openCabinet:'/dms/app/dmsBattery/openCabinet',
  getDoor:'/dms/app/dmsBattery/getDoor',
  ctrlState:'/dms/device/cabinet/verificationDischarge',
  findCodeByNull:'/dms/app/dmsBattery/findCodeByNull',
  updatebarCode:'/dms/app/dmsBattery/updatebarCode', 
  myBattery:'/dms/app/dmsBattery/myBattery',
  getCabinetLoginPassword:'/dms/app/dmsBattery/getCabinetLoginPassword',
  getWarningInfoList: '/dms/batteryWarning/getWarningInfoList',//获取用户当前预警通知列表
  completeWarninghandle:'/dms/batteryWarning/completeWarninghandle',//完成预警处理
  acceptWarninghandle:'/dms/batteryWarning/acceptWarninghandle',//接受预警处理
  getWarningInfoDetail:'/dms/batteryWarning/getWarningInfoDetail',//获取单个预警详细
  updateNullBarCode: '/dms/app/dmsBattery/updateNullBarCode',
  getCabinetLoginPassword: '/dms/device/cabinet/getCabinetLoginPassword',//申请密码
    getCabinetLoginPasswordFinish:'/dms/device/cabinet/getCabinetLoginPasswordFinish',//巡检完成
   myallbattery:'/dms/app/dmsBattery/myallbattery' ,
};

const services = makeApi(api);

module.exports = services;
