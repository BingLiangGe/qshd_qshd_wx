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
    const updateManager = wx.getUpdateManager()

    updateManager.onCheckForUpdate((res) =>{
      // 请求完新版本信息的回调
      console.log(res.hasUpdate)
    })

    updateManager.onUpdateReady( () =>{
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success: function (res) {
          if (res.confirm) {
            // 新的版本已经下载好，调用 applyUpdate 应用新版本并重启
            updateManager.applyUpdate()
          }
        }
      })

    })

    updateManager.onUpdateFailed(()=>{
      // 新的版本下载失败
    })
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
