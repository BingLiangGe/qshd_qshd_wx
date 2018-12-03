// index.js
const config = require('../../config');
const { getStore } = require('../../utils/getStore');
const { getStoreToPage } = require('../../utils/pageUtil');
const { isEqual, getDistance, getDeviceStateIconName } = require('../../utils/util');
const api = require('../../services/app');
const { callWxApi } = require('../../services/wx');
const navigation = require('./navigation');

const app = getApp();
const getProps = getStore('app.user', 'app.wallets');
const selfIcon = '../../assets/icon_self.png';
const markerIcon = '../../assets/home_map_icon_positioning_nor.png';
const offlineMarkerIcon = '../../assets/home_map_icon_positioning_nor_offline.png';


const marker = {
	id: 0,
	iconPath: markerIcon,
	latitude: 23.099994,
	longitude: 113.324520,
	width: 50,
	height: 50
};

const SELF_ID = -1;

const models = [
	{ value: '1', name: '48' }
];

// 创建自身标点
function makeSelfMarker(loc) {
	const { latitude, longitude } = loc;
	return {
		...marker,
		iconPath: selfIcon,
		latitude,
		longitude,
		id: SELF_ID,
		anchor: { x: 0.5, y: 0.5 }
	};
}

function getMarker(obj, selectId) {
	const { latitude, longitude, launchAreaId, onlineStatus } = obj;
	return {
		...marker,
		id: launchAreaId,
		latitude,
		longitude,
		width: selectId === launchAreaId ? marker.width * 1.2 : marker.width,
		height: selectId === launchAreaId ? marker.height * 1.2 : marker.height,
		iconPath: onlineStatus === 1 ? markerIcon : offlineMarkerIcon
	};
}

getStoreToPage(
	{
		data: {
			markers: [],
			location: null,
			showBattery: false,
			models,
			devices: [],
			selectDevice: {
        
      },
			showDetail: false,
			showPrivacy: false,
			show: false,
			lowPowerShow: false,
			nearReturnName: '未知',
			showMap: true,
			polyline: [], // 导航路径
			showCancelNav: false,
      nick_name:'',
      avatar:'',
      customer_info:'',
      customer_info_str: {
        "cellphones": [["", "18600164484"]], //数组 [[电话ID, 电话文本]]
      },
      note_info: JSON.stringify({
        "title": "业务记录标题",
        "custom_fields": {
          "TextField_1": "普通文本内容",
        }
      }),
    
		},
		refreshTime: 20 * 1000,
		didUpdate(nextProps) {
			const { power, lowPowerShowed, order, code,user} = nextProps;
			const data = {};
      const nick_name = user.nickname;
      const {avatar,mobile} = user;
      console.log(mobile)
      console.log(user)
      const customer_info_str = JSON.stringify(this.data.customer_info_str)
      
      this.data.customer_info_str.cellphones = [["", mobile]]
      let customer_info = JSON.stringify(this.data.customer_info_str);
      console.log(customer_info)
			if (order && power < 30 && !lowPowerShowed) { //检测订单 电量 是否已提醒
				const { devices } = this.data;
         
				const { latitude: selfLat, longitude: selfLng } = this.findSelf();
				let nearDis = 100000;
				let name = '未知';
				devices.forEach(({ latitude, longitude, address }) => {
					const dis = getDistance(latitude, longitude, selfLat, selfLng);
					if (dis < nearDis) {
						nearDis = dis;
						name = address;
					}
				});
				data.lowPowerShow = true;
				data.nearReturnName = name;
			} else {
				data.lowPowerShow = false;
			}
			data.icon = getDeviceStateIconName(code);

      this.setData({
        data, nick_name, avatar, customer_info
      });
			// if (!order && this.props && this.props.order) {
			// 	app.alert('归还成功');
			// }
		},
		markertap(e) { // 点击标点
			const { devices } = this.data;
      console.log(devices)
      console.log(e)
			const id = e.markerId;
			if (id === SELF_ID) return;
			const target = devices.find(d => d.launchAreaId === id);
			this.setData({
				markers: this.getMarkers(devices, id),
				selectDevice: target
			});
			api.getDeviceDetail(target.sno).then(data => {
				this.setData({ selectDevice: { ...target, ...data } });
			});
		},
		showBattery() {
			this.setData({ showBattery: !this.data.showBattery });
		},
		showDetail() {
			this.setData({ showDetail: !this.data.showDetail });
      // this.setData({ showDetail: true});
		},
		select(e) {
			this.props.dispatch({ type: 'app/setBattery', batteryMode: e.target.dataset.value });
		},
		selectBattery() {
			this.setData({ showBattery: false });
		},
		scan() { // 扫码逻辑
			const { user, dispatch } = this.props;
			// if (!user || !user.mobile) {
			// 	wx.showToast({
			// 		title: '获取用户信息',
			// 		icon: 'loading',
			// 		duration: 2000
			// 	});
			// 	return;
			// }
			dispatch({ type: 'lease/scan' });
		},
		submitPrivacy() {
			wx.setStorageSync(config.keys.privacy, true);
			this.setData({ showPrivacy: false });
			this.getLocation();
		},
		goToPrivacy() {
			this.goTo('../privacy/privacy');
		},
		toOrder() {
			const { dispatch, order } = this.props;
			dispatch({ type: 'order/toCurrentOrder', order });
		},
		getLocation() { // 10秒定位
			clearTimeout(this.getLocationTimeId);
			return callWxApi('getLocation', { type: 'gcj02' }).then(res => {
        console.log('定位回调')
        console.log(res)
				const { location, markers } = this.data;

					const data = {};
      
          console.log(location)
					if (!location) {
           
						data.location = res;
						this.getDeviceLocation(res, 1);
					}
					let hasSelf = false;
					let setMarker = false;
					const selfMarker = makeSelfMarker(res);
					data.markers = markers.map(m => {
						if (m.id === selfMarker.id) {
							hasSelf = true;
							if (!isEqual(m, selfMarker)) {
								setMarker = true;
								return selfMarker;
							}
						}
						return m;
					});
					if (!hasSelf) {
						setMarker = true;
            
						data.markers.unshift(selfMarker);
					}
        console.log(selfMarker )
					if (!setMarker) {
            delete data.markers};
					this.setData(data);
					this.getLocationTimeId = setTimeout(this.getLocation.bind(this), this.refreshTime);
					return res;
			}).catch(err => {
				console.error('获取位置出错', err);
				if (err.errMsg === 'getLocation:fail auth deny') {
					app.alert('小程序需要获取您的位置信息以查看附近的电池柜，请授权位置信息', { success: () => {
						callWxApi('openSetting').then(newSetting => {
							if (newSetting.authSetting['scope.userLocation']) {
								this.getLocation();
							}
						});// 打开设置让用户打开授权
					} });
				}
			});
		},
		regionchange() {
      console.log('regionchange');
			this.regionchangeCount++;
			if (this.regionchangeCount % 2) return;
			const map = wx.createMapContext('map', this);
			map.getCenterLocation({
				success: ({ latitude, longitude }) => {
					const { location, devices } = this.data;
          console.log('latitude, longitude')
          console.log(latitude, longitude)
					if (location.latitude === latitude && location.longitude === longitude) { // 点击了地图
						this.setData({
							markers: this.getMarkers(devices),
							selectDevice: {}
						});
						return;
					}
					const newLoc = { latitude, longitude };
					this.setData({ location: newLoc });
					this.getDeviceLocation(newLoc, 10);
				}
			});
		},
		hideLowPower() {
			this.setData({ lowPowerShow: false });
			this.props.dispatch({ type: 'lease/hideLowPower' });
		},

		getDeviceLocation({ latitude, longitude }, radius) {
			api.getDevice({ longitude, latitude, radius }).then(devices => {
				this.setData({
					markers: this.getMarkers(devices),
					devices,
					selectDevice: {}
				});
			});
		},

		findSelf() {
			return this.data.markers.find(m => m.id === SELF_ID);
		},
		getMarkers(devices = this.data.devices, id) {
			const markers = devices.map(d => getMarker(d, id));
			const self = this.findSelf();
			if (self)markers.unshift(self);
			console.log(markers);
			return markers;
		},

		navigation() {
      const { selectDevice } = this.data;
      const { latitude, longitude, name, city } = selectDevice;
      this.hideOther();
      callWxApi('showModal', {
        content: '为了使导航更加精准，如果您未打开手机GPS功能，请先打开手机GPS功能。',
        showCancel: true,
      });
      this.refreshTime = 3000;
      this.getLocation().then(res =>
        wx.openLocation({ latitude: latitude, longitude: longitude, name: name, address: city, })
      )
        // .then(res => navigation.getRidingRoute(res.longitude, res.latitude, longitude, latitude))
        // .then(({ points, data }) => {

        //   this.setData({
       
        //     showCancelNav: true,
        //     show: true,
        //     selectDevice: {},
        //     markers: this.getMarkers(devices),
      
        //   });
        // });
		},
    hideOther() { // 隐藏按钮与其他柜子，展示取消导航按钮
      const { selectDevice, markers } = this.data;
      const newMarkers = markers.filter(m => m.id === selectDevice.launchAreaId || m.id === SELF_ID);
      this.setData({ markers: newMarkers, show: true, showCancelNav: true, });
    },
		cancelNav() {
			const { devices } = this.data;
			this.refreshTime = 20000;
			this.setData({
				polyline: [],
				markers: this.getMarkers(devices),
				selectDevice: {},
				show: true,
				showCancelNav: false
			});
		},
   
    onready(){
 
      
    },
		onLoad() {
      const { user } = this.props;
      console.log(user)
      this.regionchangeCount = 0;
      const data = { showMap: false };
    
      const privacy = wx.getStorageSync(config.keys.privacy);
      if (privacy) this.getLocation();
      else data.showPrivacy = true;
      this.props.dispatch({ type: 'app/setBattery', batteryMode: models[0].value });
      this.setData(data);
      setTimeout(() => this.setData({ showMap: true, show: true }), 1000);
		},
		onShow() {
			if (app.scanInit) {
				app.scanInit = false;
			}
		},
		onHide() {
		},
		onUnload() {
			clearTimeout(this.getLocationTimeId);
		},
		onShareAppMessage(res) {
			const { user } = this.props;
      
			return {
				title: '骑士换电',
				path: `/pages/index/index?id=${user.id}`
			};
		}
	},
	'app.user',
	'app.batteryMode',
	'lease.order',
	'lease.power',
	'lease.message',
	'lease.code'
);

module.exports.models = models;

