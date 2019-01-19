/**
 * 所有配置
 */

const config = { 
	name: '骑士换电',
  version: 'v1.2.9',
  appid: 'wxf65ae947f1271535',
  //  apiRoot: 'http://192.168.1.149:8080',
  apiRoot:'https://app.qishilidian.com',
  imgUrl: 'https://app.qishilidian.com/static/', 
 
  // apiRoot: 'https://gizwits.app.qishiyidian.com',
  //  imgUrl: 'https://prodtest.qishiyidian.com/static/',

  // appid: 'wx57546500d859dc2b',
  // apiRoot: 'https://app.qishiyidian.com',
  // imgUrl: 'https://app.qishiyidian.com/static/', 

  // imgUrl: 'https://apptest.dgqishihddz.com/static/',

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
