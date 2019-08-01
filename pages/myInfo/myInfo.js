// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
const api = require('../../services/app');
const {
  wait,
  getBalance,
  urlToSno,
  buttonClicked
} = require('../../utils/util');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const app = getApp();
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
    isLogin:false,//确认退出
    buttonClicked: false, //禁止重复点击
    list: '',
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

  },
  isLogin(){
this.setData({
  isLogin:true
})
  },
  bindcancel(){
    this.setData({
      isLogin: false
    })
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
    this.setData({
      showModalNull: false
    });

    const door = this.data.inputValue;
    if (!door) {
      wx.showModal({ title: '', content: '请输入舱门', })
      this.setData({ takecolBattery: false })
      return;
    }
    const sno = this.data.sno;
    const ctrlType = 2;
    this.openCabinet(sno, door, ctrlType)
    console.log(sno)
  }, //提交开仓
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
        if (res.code == 9007) {
          this.setData({
            messageNull: true,
            id: res.id

          })
        }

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

    }).catch(err => {
     
    });

    // api.auto({
    //   uid
    // }).then((res) => {
    //   console.log(res)
    // });
  },
  onLoad(opt) {
    this.count = 0;

    // this.getListCount();
    const token = wx.getStorageSync('token');
    if (!token){
      wx.login({
        success: res => {
          var code = res.code;
          if (code) {
            wx.setStorageSync('code', code)
            api.auto(
              code
            ).then(res => {
              if (res.type == 3) {
                //  wx.setStorageSync('openid', res.openid);
                wx.reLaunch({
                  url: '../phoneNumber/phoneNumber',
                })
              }
              if (res.type == 1) {
                //  wx.setStorageSync('openid', res.openid);
                console.log(res.dmsUser.mobile)
                const { mobile, username, cabinetName } = res.dmsUser
                this.setData({

                  mobile,
                  username,
                  cabinetName


                })
                wx.setStorageSync('username', res.dmsUser.username);
                wx.setStorageSync('uid', res.dmsUser.id);
                wx.setStorageSync('token', res.jwtAuthenticationDto.token);
                wx.setStorageSync('mobile', res.dmsUser.mobile);
              }

            }).catch(err => {

            });
          } else {
            console.log('获取用户登录失败：' + res.errMsg);
          }
        }
      })
    }else{
      const cabinetName = wx.getStorageSync('cabinetName')||'无';
      const username = wx.getStorageSync('username');
      const mobile = wx.getStorageSync('mobile');
      this.setData({
        cabinetName,
        username,
    
        mobile,
      })

    }
   

  },
  onShow() { },

},

);