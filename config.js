/**
 * 所有配置
 */

const config = {
	name: 'BD运营管理',
	version: 'v1.2.2',
  appid:'wxe88e6dd388e18b59',
  // imgUrl:'https://dms.qishilidian.com/static/',
  imgUrl: 'https://dms.qishiyidian.com/static/',
  

    // apiRoot: 'https://dms.qishiyidian.com', //正式环境
  // apiRoot:'http://192.168.1.23:8086',
  //  apiRoot: 'http://192.168.1.115:8086',
  apiRoot: 'https://dms.qishilidian.com', //测试环境
	apiVersion: 'boliwei',
	appKey: '123456',
	keys: {
		privacy: 'privacyKey',
		batteryMode: 'batteryMode'
	},
	amapKey: '596f902f1516a4b926c0ed091250f431',
	singlePay: false // 是否开启按次收费
};

module.exports = config;
