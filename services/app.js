const config = require('../config');
const makeApi = require('./index');
const { request } = require('../utils/util');

const api = {
  
  login:'/dms/app/user/login',
  getBat:'/dms/app/dmsBattery/getBat',
  openCabinet:'/dms/app/dmsBattery/openCabinet',
  getDoor:'/dms/app/dmsBattery/getDoor',
  ctrlState:'/dms/device/cabinet/verificationDischarge',
  findCodeByNull:'/dms/app/dmsBattery/findCodeByNull',
  updatebarCode:'/dms/app/dmsBattery/updatebarCode', 
  myBattery:'/dms/app/dmsBattery/myBattery',
  getCabinetLoginPassword:'/dms/app/dmsBattery/getCabinetLoginPassword',
  

 
};

const services = makeApi(api);

module.exports = services;
