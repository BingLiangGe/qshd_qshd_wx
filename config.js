/**
 * 所有配置
 */

const config = {
	name: '骑士换电',
	version: 'v0.3.2',
  appid: 'wx57546500d859dc2b',
  apiRoot: 'https://app.greenway.iotsdk.com',
  imgUrl: 'https://app.greenway.iotsdk.com/static/',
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
