// app.js
const config = require('./config');
const { getData } = require('./utils/util');
const { runModel, store } = require('./models/index');
const appModel = require('./models/app');
const lease = require('./models/lease');
const order = require('./models/order');
const packageModel = require('./models/package');

runModel(appModel);
runModel(lease);
runModel(order);
runModel(packageModel);

App({
	show: 0,
	onLaunch(option) {
	},
	onShow(option) {
		this.show++;
		const { query } = option;
		const dispatch = getData('dispatch');
		if (dispatch)dispatch({ type: 'lease/refreshOrder', init: true });
		if (query.q) {
			if (this.scancodeTime === query.scancode_time) return;
			this.scancodeTime = query.scancode_time;
			const url = decodeURIComponent(query.q);
			console.log('扫码进入', url, query);
			this.scanInit = true;
			dispatch({ type: 'lease/scan', url });
		}
	},
	data: {

	},
	alert(text, opt) {
		wx.showModal({
			title: config.name,
			content: text,
			cancelColor: '#2770e1',
			confirmColor: '#2770e1',
			showCancel: false,
			...opt
		});
	},
});
