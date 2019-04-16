/**
 * 所有配置
 */

const config = { 
	name: '骑士i换电',
  version: 'v1.4.2',
  // appid: 'wxf65ae947f1271535',
  // apiRoot: 'http://192.168.1.60:8080',
//  apiRoot: 'http://192.168.1.56:8080',
//  apiRoot: 'http://192.168.1.48:8080',
  // apiRoot:'https://app.qishilidian.com',
  // imgUrl: 'https://app.qishilidian.com/static/', 
  // apiRoot: 'https://gizwits.app.qishi                                                                                                                                                                                                                                                                                                                                                yidian.com',
  //  imgUrl: 'https://prodtest.qishiyidian.com/static/',

  appid: 'wx57546500d859dc2b',
  apiRoot:'https://app.qishiyidian.com',
  imgUrl:'https://app.qishiyidian.com/static/', 

  // imgUrl: 'https://apptest.dgqishihddz.com/static/',

	apiVersion:'boliwei',
	appKey: '123456',
	keys: {
		privacy: 'privacyKey',
		batteryMode: 'batteryMode'
	},
  amapKey:'6a2740d7176f5a55562b69da005c0142',
	singlePay: false // 是否开启按次收费
};

module.exports = config;
 