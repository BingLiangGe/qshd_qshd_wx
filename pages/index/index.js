// index.js
const config = require('../../config');
const mType=true;
const {
	getStoreToPage
} = require('../../utils/pageUtil');
const {
	isEqual,
	getDistance,
  getDeviceStateIconName, buttonClicked
} = require('../../utils/util');
const api = require('../../services/app');
const {
	callWxApi
} = require('../../services/wx');
const navigation = require('./navigation');
const app = getApp();

 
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
let putLower = 0;
const SELF_ID = -1;


const models = [{
	value: '1',
	name: '48'
}];

// 创建自身标点
function makeSelfMarker(loc) {
	const {
		latitude,
		longitude
	} = loc;
	return {
		...marker,
		iconPath: selfIcon,
		latitude,
		longitude,
		id: SELF_ID,
		anchor: {
			x: 0.5,
			y: 0.5
		}
	};
}

function getMarker(obj, selectId) {
	const {
		latitude,
		longitude,
		launchAreaId,
		onlineStatus
	} = obj;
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
getStoreToPage({
		data: {
			markers: [],
      optionId:'',//用户邀请码
			location: null,
      showNotice:true,
			showBattery: false,
      buttonClicked: false,
      curupons:'',//轮询定时器
			models,
			longtimes: '', //清除定时任务
			devices: [],
      returnCouponID:'',
			user: '',
      noticeList:[],//公告详情
			coupon: false, //兑换劵
			selectDevice: {},
			showDetail: false,
			showPrivacy: false,
			show: false,
			lowPowerShow: false,
			nearReturnName: '未知',
			showMap: true,
			polyline: [], // 导航路径
			showCancelNav: false,
			icon: '',
			nick_name: '',
			avatar: '',
			customer_info: '',
			customer_info_str: {
				"cellphones": [
					["", "**********"]
				], 
			},

		},
		refreshTime: 20 * 1000,
		didUpdate(nextProps) {
      
     
			const {
				power,
				lowPowerShowed,
				order,
				code,
				user,
				list
			} = nextProps;
      
      const { devices } = this.data;
  
      // console.log(putLower)
			// const {	avatar,mobile,	id,	city,	} = user;
			// const customer_info_str = JSON.stringify(this.data.customer_info_str);
			// let customer_info = JSON.stringify(this.data.customer_info_str);
      // const nick_name = user.nickname;
      // console.log('进入')
			const data = {};
		
			// this.data.customer_info_str.cellphones = [	["", mobile]]
			if (order && power < 30 && !lowPowerShowed) { 
        putLower++;
        if (!(putLower % 10)) {
          data.lowPowerShow = true;

        }
        //检测订单 电量 是否已提醒
				// const {	devices} = this.data;
				// const {
				// 	latitude: selfLat,
				// 	longitude: selfLng
				// } = this.findSelf();
				// let nearDis = 1000000;
				// let name = '未知';

				// devices.forEach(({
				// 	latitude,
				// 	longitude,
				// 	address
				// }) => {
				// 	const dis = getDistance(latitude, longitude, selfLat, selfLng);
				// 	console.log(dis)
				// 	if (dis < nearDis) {
				// 		nearDis = dis;
				// 		name = address;
				// 	}
				// });
        
       
				// data.nearReturnName = name;
       
			} else {
				data.lowPowerShow = false;
			}

   

			data.icon = getDeviceStateIconName(code);
			this.setData(data);
			// this.setData(nick_name, avatar, customer_info);
			// if (!order && this.props && this.props.order) {
			// 	app.alert('归还成功');
			// }


		},
		markertap(e) { // 点击标点
			const {
				devices
			} = this.data;
			// console.log(devices)
			// console.log(e)
			const id = e.markerId;
			if (id === SELF_ID) return;
			const target = devices.find(d => d.launchAreaId === id);
			this.setData({
				markers: this.getMarkers(devices, id),
				selectDevice: target
			});
		},
  controltap(e){
    console.log(e);
  },
  heartReport(){
    if (!this.mType){
      setTimeout(() => { this.heartReport() }, 30000);
      return;
    }          
    const { id } = this.props.user;
    api.couponReturn({
      userId: id
    }).then(res => {
      if (res == 2 || res == 3 ||res ==1){
        this.setData({ coupon: !this.data.coupon, returnCouponID:res})
      }
      
      const longtimes = setTimeout(() => { this.heartReport() }, 30000);
      
    }); 
  },

getNotice() {
    
  let data = {
    asc: true,
    current: 1,
    limit: 0,
    offset: 0,
    openSort: true,
    optimizeCount: true,
    orderByField: "string",
    pages: 0,
    searchCount: true,
    size: 1,
    total: 0
  };
  api.getNotice(data).then(res => {
// console.log(res.records[0]);
        if(res.records.length!==0&&res.records[0] !==null){
          const listR = res.records;
          let arr = []
          for (let i in listR) {
            // console.log("?=" + i)
            let o = {};
            o = listR[i];
            arr.push(o)

          }
      
          // const notic = wx.setStorageSync('noticeList', noticeList)
          this.setData({ noticeList: this.data.noticeList.concat(arr), showNotice:false });
        }else{
          this.setData({ showNotice: true})
        }   
     }); 
      // // 保存定时器name		
		},
		calcelCoupon() {//美团返惠确认接口
			const {		id		} = this.props.user;
      const { returnCouponID } = this.data;

      if (returnCouponID == 2 || returnCouponID == 3){
        api.updateCouponReturn({ userId: id }).then(res => {
          // console.log('返回')
          // console.log(res)
        });
      }
		
			this.setData({
				coupon: false
			});
		},

		showBattery() {
			this.setData({
				showBattery: !this.data.showBattery
			});
		},
		showDetail() {
			this.setData({
				showDetail: !this.data.showDetail
			});
			// this.setData({ showDetail: true});
		},
		select(e) {
			this.props.dispatch({
				type: 'app/setBattery',
				batteryMode: e.target.dataset.value
			});
		},
		selectBattery() {
			this.setData({
				showBattery: false
			});
		},
		scan() { // 扫码逻辑
      // this.getInformation();
			const {
				user,
				dispatch
			} = this.props;
			// console.log(user)
			// if (!user || !user.mobile) {
			// 	wx.showToast({
			// 		title: '获取用户信息',
			// 		icon: 'loading',
			// 		duration: 2000
			// 	});
			// 	return;
			// }
    
   
			dispatch({
				type: 'lease/scan'
			});
		},
  getInformation(){
    buttonClicked(this);
    wx.getSetting({
      success: (res) => {
        // console.log(res.authSetting)
        if (res.authSetting["scope.userLocation"] == true){    }else{this.getLocationNull(); } }})
  },
		offlineScan() { // 扫码逻辑
			const {
				user,
				dispatch
			} = this.props;
			//    if (!user ) {
			//   	wx.showToast({
			//   		title: '用户未登录',
			//   		icon: 'loading',
			//   		duration: 2000
			//   	});
			//   	return;
			//  }
			dispatch({
				type: 'lease/offlineScan'
			});
		},
		submitPrivacy() {
			wx.setStorageSync(config.keys.privacy, true);
			this.setData({
				showPrivacy: false
			});
			this.getLocation();
		},
		submitCoupon() {
			clearInterval(point);
			this.setData({
				coupon: false
			});
		},
		goToPrivacy() {
			this.goTo('../privacy/privacy');
		},
		mycoupon() {
			const {	id	} = this.props.user;
      const { returnCouponID } = this.data;
      console.log(returnCouponID)
      if (returnCouponID == 2 || returnCouponID == 3) {
        api.updateCouponReturn({
          userId: id
        }).then(res => {
          // console.log('返回')
          // console.log(res)
        });
      }
	
			this.setData({
				coupon: false
			});
			this.goTo('../mycoupon/mycoupon');
		},
		toOrder() {
			const {
				dispatch,
				order
			} = this.props;
			dispatch({
				type: 'order/toCurrentOrder',
				order
			});
		},
  getLocation() { // 10秒定位
    clearTimeout(this.getLocationTimeId);
    return callWxApi('getLocation', {
      type: 'gcj02'
    }).then(res => {
      // console.log('定位回调')
      // console.log(res)
      const {
        location,
        markers
      } = this.data;
      const data = {};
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
      if (!setMarker) {
        delete data.markers
      };
      this.setData(data);
      this.getLocationTimeId = setTimeout(this.getLocation.bind(this), this.refreshTime);
      return res;
    }).catch(err => {
      if (err.errMsg == 'getLocation:fail auth deny') {

        app.alert('小程序需要获取您的位置信息以查看附近的换电柜，请允许授权位置信息！', {
          success: () => {
            callWxApi('openSetting').then(newSetting => {
              if (newSetting.authSetting['scope.userLocation']) {
                setTimeout(this.getLocation.bind(this), 2000);
                // this.getLocation();

              }
            });// 打开设置让用户打开授权
          }
        });
      }
    });
  },

		getLocationNull() { // 10秒定位
			clearTimeout(this.getLocationTimeId);
			return callWxApi('getLocation', {
				type: 'gcj02'
			}).then(res => {
				// console.log('定位回调')
				// console.log(res)
				const {
					location,
					markers
				} = this.data;
				const data = {};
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
				// console.log(selfMarker )
				if (!setMarker) {
					delete data.markers
				};
				this.setData(data);
				this.getLocationTimeId = setTimeout(this.getLocation.bind(this), this.refreshTime);
				return res;
			}).catch(err => {
				console.error('获取位置出错', err);
        app.alert('小程序需要获取您的位置信息以查看附近的换电柜，请允许授权位置信息！', {
          success: () => {
            callWxApi('openSetting').then(newSetting => {
              if (newSetting.authSetting['scope.userLocation']) {
                setTimeout(this.getLocation.bind(this), 2000);
                // this.getLocation();

              }
            }); // 打开设置让用户打开授权
          }
        });

			});
		},
  navgatePdf(e) {
    // console.log(e)
    const id = -1;
    // wx.setStorageSync('protocolInfo', xUrl);
    this.goTo(`../agreePdf/agreePdf?id=${id}`);

  },
		clickcontrol(e) { 
      // console.log(1);
      this.getInformation();
			const map = wx.createMapContext('map', this);
			map.moveToLocation();

		},
		regionchange(e) {

			if (e.type == 'end') {
				this.regionchangeCount++;
				// console.log(this.regionchangeCount)
				if (this.regionchangeCount % 2) return;
				const eType = e.type;
				const map = wx.createMapContext('map', this);


				map.getCenterLocation({
					success: ({
						latitude,
						longitude
					}) => {
						const {
							location,
							devices
						} = this.data;
						// console.log(location)
						  if (location==null){
					

						return;
						  }

						if (location.latitude === latitude && location.longitude === longitude) { // 点击了地图
							this.setData({
								markers: this.getMarkers(devices),
								// selectDevice: {}
							});
							return;
						}
						const newLoc = {
							latitude,
							longitude
						};
						this.setData({
							location: newLoc
						});
						this.getDeviceLocation(newLoc, 10);
					},

					fail: (res) => {

					},
					complete: (complete) => {
						// complete.authSetting = {
						//   "scope.userInfo": true,
						//   "scope.userLocation": true
						// }

					}


				});







			} else { //begin
			}





		},
		hideLowPower() {
			this.setData({
				lowPowerShow: false
			});
			this.props.dispatch({
				type: 'lease/hideLowPower'
			});
		},

		getDeviceLocation({
			latitude,
			longitude
		}, radius) {
			api.getDevice({
				longitude,
				latitude,
				radius
			}).then(devices => {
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
			if (self) markers.unshift(self);
			// console.log(markers);
			return markers;
		},

		navigation() {
			const {
				selectDevice
			} = this.data;
			const {
				latitude,
				longitude,
				name,
				city
			} = selectDevice;

			callWxApi('showModal', {
				content: '为了使导航更加精准，如果您未打开手机GPS功能，请先打开手机GPS功能。',
				showCancel: true,
			});
			this.refreshTime = 3000;
			this.getLocation().then(res =>
				wx.openLocation({
					latitude: latitude,
					longitude: longitude,
					name: name,
					address: city,
				})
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
  hiddenNotice() {//隐藏公告
    this.setData({ showNotice: true });

  },
		hideOther() { // 隐藏按钮与其他柜子，展示取消导航按钮
			const {
				selectDevice,
				markers
			} = this.data;
			const newMarkers = markers.filter(m => m.id === selectDevice.launchAreaId || m.id === SELF_ID);
			this.setData({
				markers: newMarkers,
				show: false,
				showCancelNav: true
			});
		},

		cancelNav() {
			const {
				devices
			} = this.data;
			this.refreshTime = 20000;
			this.setData({
				polyline: [],
				markers: this.getMarkers(devices),
				selectDevice: {},
				show: true,
				showCancelNav: false
			});
		},

		onReady() {
      const curupons = setInterval(() => {
        const { user } = this.props;
        if (user) {
          const { avatar, mobile, id, city, } = user;
          const {optionId}=this.data;
          if (optionId){
            wx.showModal({
              title: '',
              content: optionId,
            })
          }
          const customer_info_str = JSON.stringify(this.data.customer_info_str)
          this.data.customer_info_str.cellphones = [["", mobile]]
          let customer_info = JSON.stringify(this.data.customer_info_str);
          console.log(customer_info)
          const nick_name = user.nickname;
          this.setData({nick_name, avatar, customer_info });
          this.heartReport();
          this.getNotice();
         
          clearInterval(curupons);
        }else{

          this.props.dispatch({
            type: 'app/login'
          });

          setTimeout(() => clearInterval(curupons),30000)
        }
      }, 1000)
     
		},
		onLoad(options) {
      this.regionchangeCount = 0;
      this.couponReturnCount = 0;
      const data = { showMap: false };
      const privacy = wx.getStorageSync(config.keys.privacy);
      console.log(options)
      if (options.id){this.setData({  optionId: options.id, }) }

			if (privacy) this.getLocation();
			else data.showPrivacy = true;

			this.props.dispatch({
				type: 'app/setBattery',
				batteryMode: models[0].value
			});
			this.setData(data);
			setTimeout(() => this.setData({
				showMap: true,
				show: true
			}), 1000);

		},
		onShow() {
      this.mType=true;
			if (app.scanInit) {
				app.scanInit = false;
			}
		},
		onHide() {
      this.mType = false;
    },
		onUnload() {
			clearTimeout(this.getLocationTimeId);
      

		},
		onShareAppMessage(res) {
			const {
				user
			} = this.props;
			console.log(this.props)
			return {
				title: '骑士换电',
				path: `/pages/index/index?id=${user.id}`
			};
		}
	},

	'app.user',
	'package.list',
	'app.batteryMode',
	'lease.order',
	'lease.power',
	'lease.message',
	'lease.code'
);

module.exports.models = models;
