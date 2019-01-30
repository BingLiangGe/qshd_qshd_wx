// index.js
const config = require('../../config');
const { getStoreToPage } = require('../../utils/pageUtil');
const { isEqual, getDistance, getDeviceStateIconName } = require('../../utils/util');
const api = require('../../services/app');
const { callWxApi } = require('../../services/wx');
const navigation = require('./navigation');
const app = getApp();



getStoreToPage(
  {
    data: {
      noticList:'',
    },

    didUpdate(nextProps) {
    


    },
   
    
  

    onReady() {
   
    },
    onLoad() {
  
      try {
        const noticList = wx.getStorageSync('noticeList')
        if (noticList) {
          this.setData({noticList});
          console.log(noticList);
          
         }
      } catch (e) {
         // Do something when catch error
      }

    },
    onShow() {

    },
    onHide() {
    },
    onUnload() {
 

    },
  
  },

  'app.user',
  'package.list',
  'app.batteryMode',
  'lease.order',
  'lease.power',
  'lease.message',
  'lease.code'
);



