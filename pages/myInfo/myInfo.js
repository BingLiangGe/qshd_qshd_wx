// 选择型号，支付页面
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');
const paytype = 1;

function formatDate(nows) {
  var now = new Date(nows);
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = now.getHours();
  var minute = now.getMinutes();
  var second = now.getSeconds();
  return year + "-" + month + "-" + date + " " + hour + ":" + minute + ":" + second;
}
getStoreToPage({
  data: {
    isChekinLog:true,
    isLogin:false,//确认退出
    notLookTotalCount:'',
    buttonClicked: false, //禁止重复点击
    list: '',
    batteryCount:"",//拥有电池数
    cabinetCount:"",//拥有设备数
    slectCode:'',    
    showModalNull:'',
    showModal:'',
    door:'',
    message: '',
    isBattery: '',
    selectNum: '',
    mobile:'',
    cabinetName:'',
    username:'',
    total:'',
    id:'',
    inputValue:'',
    routers: [
      {
        name: '取电池',
        url: '/pages/Course/course',
        icon: imgs.takeOut,
        code: '1'
      },
      {
        name: '开空仓',
        url: '/pages/Course/course',
        icon: imgs.openEmpty,
        code: '2'
      },
      {
        name: '领取电池',
        url: '/pages/Course/course',
        icon: imgs.Qcode,
        code: '3'
      },
      {
        name: '申请密码',
        url: '/pages/nextPassWord/nextPassWord',
        icon: imgs.key,
        code: '4'
      },
      {
        name: '巡检',
        icon:imgs.battry,
        code: '5'
      },
      {
        name: '邀请有奖',
        icon: '/image/python_ico.png',
        code: '6'
      },
    ]
   

  },
  isLogin(){
this.setData({
  isLogin:true
})
  },
  navgateLogin(){
    wx.reLaunch({
      url: '../phoneNumber/phoneNumber',
    })
  },
  bindcancel(){
    this.setData({
      isLogin: false
    })
  },

  notlook() {

    const mobile = wx.getStorageSync('mobile');
    api.notlook(mobile).then(res => {
      console.log(res)
      this.setData({
        notLookTotalCount: res.notLookTotalCount
       
      })


    }).catch(err => {

    });
  },
  clearStorage() {
    wx.clearStorage();
    wx.reLaunch({
      url: '../phoneNumber/phoneNumber',
    })
  },
  inputChange(e) {
    console.log(e.detail.value);
    const inputValue = e.detail.value;

    this.setData({
      inputValue: inputValue
    });
  },
  getListCount(){
    const userId = wx.getStorageSync('uid');
    api.getWarningInfoList({
      asc: true, orderByField: 'ctime', current: 1, size: 10, query: { userId }
    }).then(res => {
      console.log(res.total)
    this.setData({
      total:res.total
    })
    }).catch(err => { });
  },
  
  onConfirmOne() {//开空仓
    const door = this.data.inputValue;
    const sno = this.data.sno;
    const ctrlType = 1;
    buttonClicked(this);

    console.log(buttonClicked(this))
    if (!door) {
      wx.showModal({ title: '', content: '请输入舱门', })
      this.setData({ takecolBatterys: false })
      return;
    }
    this.setData({ showModalNull: false });
    this.openCabinet(sno, door, ctrlType)

  }, //提交开仓

  colBattery() {
    this.setData({
      takecolBattery: true
    }),
      buttonClicked(this);
      wx.scanCode({
        success: (res) => {  wx.hideLoading();
        const sno = urlToSno(res.result)
          if (!sno) {
         wx.showModal({ title: '扫码错误',  content: '二维码不正确' });
            this.setData({  takecolBattery: false}),wx.hideLoading();
            return; }
          this.setData({  sno  });
          this.getDoor(sno);
        },
        fail: (res) => { wx.hideLoading();
         this.setData({  takecolBattery: false })  },  }) },

  getDoor(sno) {
    api.getDoor({
      sno
    }).then(res => {
      this.setData({
        door: res,
        showModal: true
      });
    }).catch(err => {
      this.setData({
        takecolBattery: false,
      });
    });
  },
  colBatterys() {
    buttonClicked(this);
    this.setData({
      takecolBatterys: true
    });
    wx.scanCode({
      success: (res) => {
        wx.hideLoading();
        const sno = urlToSno(res.result)
        if (!sno) {
          wx.showModal({
            title: '扫码错误',
            content: '二维码不正确'
          });
          wx.hideLoading();
          this.setData({
            takecolBatterys: false,
            takecolBattery: false,
          });
          return;

        }
        this.setData({
          sno
        });
        this.getDoorNull(sno);
      },
      fail: (res) => {
        wx.hideLoading();
        this.setData({
          takecolBatterys: false
        })
      },
    })
  },
  getDoorNull(sno) {
    api.getDoor({
      sno
    }).then(res => {
      this.setData({
        door: res,
        showModalNull: true,
      });
    }).catch(err => {
      this.setData({
        takecolBatterys: false,
      });
    });
  },

  onConfirm() {
    this.setData({  showModalNull: false});
    const door = this.data.inputValue;
    if (!door) {
      wx.showModal({ title: '', content: '请输入舱门', })
      this.setData({ takecolBattery: false })
      return;
    }
    const sno = this.data.sno;
    const ctrlType = 2;
    this.openCabinet(sno, door, ctrlType)
   
  }, //提交开仓
  //站点列表
  myCabinet(){
    const userId = wx.getStorageSync("uid")
      let data={
        asc: false, orderByField: 'ctime',
        current: 1, size: 13,
        query: {userId} }

    api.myCabinet(
      data
    ).then(res => {
      console.log(res)
    }).catch(err => {
 
    });
  },
  openCabinet(sno, door, ctrlType) { //小程序开仓取电池 开空仓 ，2:去电池 1：开空仓
    api.openCabinet({
      sno,
      ctrlType: ctrlType,
      door,
    }).then(res => {
      console.log(res)
      this.setData({
        showModal: false
      });

      if (res.ctrlNumber) {
        const ctrlNumber = res.ctrlNumber;
        this.ctrlState(ctrlNumber);
      }
    }).catch(err => {
      this.setData({
        showModal: false,
        takecolBattery: false,
        takecolBatterys: false,
      });
    });

    //  dispatch({ type: 'package/removePackage', package: depositWallet });   
  },
  onCancel() {
    this.setData({
      showModal: false,
     
    });
  },
  onCancelOne(){
    this.setData({
      showModalNull: false,

    });
  },
  hideNullModal() { //处理电池
    this.setData({
      messageNull: false
    })
  },
  postBarcodes() { //补录空电池
 
    wx.scanCode({
      success: (res) => {
        const barCode = res.result;
        const id = this.data.id;
        if (barCode.length < 15 || barCode.length > 20) {
         
          wx.showModal({
            title: '扫描二维码不正确',
            content: '',
          });
          this.setData({
            messageNull: false
          });
          return;
        }
        api.updatebarCode({
          barCode,
          id
        }).then(res => {
          console.log(barCode);
          app.alert("录入成功")
          this.setData({ messageNull: false });
        }).catch(err => {
          this.setData({ messageNull: false });
        });

   


      },
      fail: (res) => {
        wx.hideLoading();
       
      }

    })
  },
  ctrlState(ctrlNumber) {
    this.count++;
    console.log(this.count)

    api.ctrlState({
      ctrlNumber
    }).then(res => {


      const code = res.code;
      const desc = res.desc;

      const curupons = setTimeout(() => {
        this.ctrlState(ctrlNumber);
      }, 3000)

      if (this.count > 20) {
        this.count = 0;
        this.setData({
          takecolBattery: false,
          takecolBatterys: false,
          message: '',
        })
        clearTimeout(curupons);
        return;
      }

      this.setData({
        message: desc
      })
      if (desc.length !== 0) {
        this.count = 0;
        // if (res.code == 9007) {
        //   this.setData({
        //     messageNull: true,
        //     id: res.id

        //   })
        // }

        clearTimeout(curupons);
        const curupon = setTimeout(() => {
          this.setData({
            message: '',
            takecolBattery: false,
            takecolBatterys: false,
            takecolBattery: false,
            takecolBatterys: false,
          })
        }, 3000)
      }
      //未获取电池上报 轮询20次取消

    }).catch(err => {


    });


  },
  auto(code) {
    api.auto(
     code
    ).then(res => {
      console.log(res)
      this.setData({
        mobile:res.dmsUser.mobile,
        username:res.dmsUser.username,
        cabinetName:res.list[0].cabinetName || '--'
       })
       
      setData('token', res.jwtAuthenticationDto.token);
      wx.setStorageSync('username', res.dmsUser.username);
      wx.setStorageSync('uid', res.dmsUser.id);
      wx.setStorageSync('token', res.jwtAuthenticationDto.token);
      wx.setStorageSync('mobile', res.dmsUser.mobile);
      wx.setStorageSync('batteryCount', res.batteryCount);
      wx.setStorageSync('cabinetCount', res.cabinetCount);

    }).catch(err => {
     
    });

    // api.auto({
    //   uid
    // }).then((res) => {
    //   console.log(res)
    // });
  },
  jumpDirection(e){
    var that=this;
    console.log(e.currentTarget.dataset.code)
    const code = e.currentTarget.dataset.code
    this.setData({
      slectCode: code
    })
    if(code==1||code==2){
      that.scanPlay();
      return;
    }
    if(code==4){
      // wx.navigateTo({
      //   url: '../nextPassWord/nextPassWord',
      // })
      this.props.dispatch({
        type: 'lease/nextPassWord',
        callback: (response) => {
          console.log(response)
          if (response) {
            wx.reLaunch({
              url: '../nextPassWord/nextPassWord',
            })
          } else {
            console.log('支付失败')
          }
        }
      });
      return;
    }
      },
      //code 4
    nextPassWord(){
    this.getProps
      

    } , 
  //code 1  取电池
  scanPlay(){
    const slectCode = this.data.slectCode;
    console.log(slectCode)
    wx.scanCode({
      success(res) {
        const result=res.result
        var pos = res.result.indexOf('=');
        
        const sno = result.substr(pos + 1)
        console.log(result.substr(pos+1))
    
       
       
        if (sno.length > 19 && !isNaN(sno)){
          console.log(!isNaN(sno))
          console.log(sno.length)
            wx.navigateTo({
              url: '../siteDetail/siteDetail?sno=' + sno + '&slectCode=' + slectCode,
            })
        }else{
          console.log(!isNaN(sno))
          console.log(sno.length)
        }
      }
    })

  },
  //登陆
  autoPlay(){
    var that=this;
    wx.login({
      success: res => {
        var code = res.code;
        if (code || batteryCount) {
          wx.setStorageSync('code', code)
          api.auto(
            code
          ).then(res => {
            console.log(res)
            if (res.type == 3) {
              //  wx.setStorageSync('openid', res.openid);
            this.setData({
              isChekinLog: false,
            })
              
           }
            if (res.type == 1) {
              const {mobile, username } = res.dmsUser;
              const { batteryCount, cabinetCount}=res;
              that.setData({
              
                username,
                cabinetCount,
                batteryCount,
                mobile,
              })
              wx.setStorageSync('username', res.dmsUser.username);
              wx.setStorageSync('uid', res.dmsUser.id);
              wx.setStorageSync('token', res.jwtAuthenticationDto.token);
              wx.setStorageSync('mobile', res.dmsUser.mobile);
              wx.setStorageSync('batteryCount', res.cabinetCount);
              wx.setStorageSync('batteryCount', res.batteryCount);
            }

          }).catch(err => {

          });
        } else {
          console.log('获取用户登录失败：' + res.errMsg);
        }
      }
    })
  },
  onLoad(opt) {
   console.log(opt)
    this.count = 0;
    const token = wx.getStorageSync('token');
    if (token){
      const cabinetName = wx.getStorageSync('cabinetName') || '无';
      const username = wx.getStorageSync('username');
      const mobile = wx.getStorageSync('mobile');
      const batteryCount= wx.getStorageSync('batteryCount');
      const cabinetCount= wx.getStorageSync('cabinetCount');
      this.notlook();
      this.setData({
        cabinetName,
        username,
        cabinetCount,
        batteryCount,       
        mobile,
      })
  return;
    }else{
      this.autoPlay();
    }
  //   console.log(opt)
  //   const isLogin=opt.isLogin;
  //   const token = wx.getStorageSync('token');
  //   console.log(app.globalData.isLogin)
  //   if (isLogin){
  //      const cabinetName = wx.getStorageSync('cabinetName')||'无';
  //     const username = wx.getStorageSync('username');
  //     const mobile = wx.getStorageSync('mobile');
  //     const batteryCount= wx.getStorageSync('batteryCount');
  //     const cabinetCount= wx.getStorageSync('cabinetCount');
  //     this.setData({
  //       cabinetName,
  //       username,
  //       cabinetCount,
  //       batteryCount,       
  //       mobile,
  //     })
  // return;
      
  //   }else {
  //     this.autoPlay();
  //   }
   

  },
  onShow() {
   console.log(this)
   console.log(23123);
    this.autoPlay();
   },

},

 'app.user',
);