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
  callWxApi
} = require('../../services/wx');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const {
  isEqual,
  getDistance,
  getDeviceStateIconName
} = require('../../utils/util');
const app = getApp();
const paytype = 1;

getStoreToPage({
    data: {
      showClearStorge: false,
      barCode: '',
      door: '',
      passWord:'',
      id: '', //上报电池的记录ID
      messageNull: false, //电池上报为空处理
      takeBatteryClicked: false, //禁止领电池
      takecolBattery: false, //禁止取电池
      takecolBatterys: false, //禁止开空仓
      scanClicked: false, //禁止多次扫码
      message: '',
      buttonClicked: false, //处理多次点击
      showModal: false,
      inputDoor: '',
      inputValue: '', //输入框的值
      sno: '',
      showModalNull: false

    },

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


    clearStorage() {
      wx.clearStorage();
      wx.navigateTo({
        url: '../phoneNumber/phoneNumber',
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



    scan() {
      wx.scanCode({
        success: (res) => {
          wx.hideLoading();
          const sno = urlToSno(res.result)

          if (!sno) {
            wx.showModal({
              title: '扫码错误',
              content: '二维码不正确'
            });
            this.setData({
              takecolBattery: false,
              takecolBatterys: false, //禁止开空仓
            });
            wx.hideLoading();
            return;
          }
          this.setData({
            sno
          });
          api.getDoor({
            sno
          }).then(res => {
            const door = res.data;
            console.log(door);
            this.openCabinet(sno, door, 1)
          }).catch(err => {});



        },
        fail: (res) => {
          console.log(res);
        }

      })
    },
    hideNullModal() { //处理电池
      this.setData({
        messageNull: false
      })
    },
    postBarcodes() { //补录空电池
      this.setData({
        takeBatteryClicked: true
      });
      wx.scanCode({
        success: (res) => {
          const barCode = res.result;
          const id = this.data.id;
          if (barCode.length <= 16 && barCode.length > 20) {
            this.setData({
              takeBatteryClicked: false
            });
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
     
          });

          this.setData({
            takeBatteryClicked: false
          });


        },
        fail: (res) => {
          wx.hideLoading(),
            this.setData({
              takeBatteryClicked: false
            });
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

    hideModal() {
      this.setData({
        barCode: '',
        takeBatteryClicked: false,
      });
    }, //隐藏录入框
    onCancel() {
      this.setData({
        showModal: false,
        takecolBattery: false,
      });
    }, //隐藏输入框
    onConfirm() {
      this.setData({
        showModalNull: false
      });

      const door = this.data.inputValue;
      if (!door) { wx.showModal({ title: '', content: '请输入舱门', })
        this.setData({ takecolBattery: false})
        return;
      }
      const sno = this.data.sno;
      const ctrlType = 2;
      this.openCabinet(sno, door, ctrlType)
      console.log(sno)
    }, //提交开仓
    onCancelOne() {
      this.setData({
        showModalNull: false,
        takecolBatterys: false,
      });
    },

    onConfirmOne() {//开空仓
      const door = this.data.inputValue;
      const sno = this.data.sno;
      const ctrlType = 1;
      buttonClicked(this);
    
      console.log(buttonClicked(this))
      if (!door) {
        wx.showModal({  title: '',content: '请输入舱门', })
        this.setData({ takecolBatterys: false })
        return;
      }
      this.setData({  showModalNull: false });
      this.openCabinet(sno, door, ctrlType)
    
    }, //提交开仓

    colBattery() {
      this.setData({
          takecolBattery: true
        }),
        wx.scanCode({
          success: (res) => {
            wx.hideLoading();
            const sno = urlToSno(res.result)
            if (!sno) {
              wx.showModal({
                title: '扫码错误',
                content: '二维码不正确'
              });
              this.setData({
                  takecolBattery: false
                }),
                wx.hideLoading();
              return;

            }
            this.setData({
              sno
            });
            this.getDoor(sno);
          },
          fail: (res) => {
            wx.hideLoading();
            this.setData({
              takecolBattery: false
            })
          },
        })

    },
  getPassWord(){
    wx.scanCode({
      success: (res) => {
        wx.hideLoading();
        const sno = urlToSno(res.result)
        if (!sno) {  wx.showModal({  title: '扫码错误',  content: '二维码不正确'});wx.hideLoading();return; }
        api.getCabinetLoginPassword(
          sno
        ).then(res => {
          console.log(res)
          this.setData({
            passWord:res,
            
          });
        }).catch(err => {
       
        });
      },
      fail: (res) => {
      
     },
    })
  },

    colBatterys() {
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
  cabinetDoor() { //柜门展示
    // this.setData({  takecolBatterys: true});
    wx.scanCode({
      success: (res) => {
        console.log(res)
        wx.hideLoading();
        const sno = urlToSno(res.result)
        console.log(sno)
        if (!sno) {
          wx.showModal({  title: '扫码错误',  content: '二维码不正确'  });
          wx.hideLoading();
          this.setData({ takecolBatterys: false,takecolBattery: false, });return;  }
        // this.setData({      sno });

        // wx.navigateTo({
        //   url: '../inquiryDoor/inquiryDoor',
        // })
        this.goTo(`../inquiryDoor/inquiryDoor?sno=${sno}`);
        // this.getDoorNull(sno);
      },
      fail: (res) => {
        wx.hideLoading();
        this.setData({
          takecolBatterys: false
        })
      },
    })
  },

    inputChange(e) {
      console.log(e.detail.value);
      const inputValue = e.detail.value;

      this.setData({
        inputValue: inputValue
      });
    }, //输入框值获取

    postBarcode() { //领电池
      const barCode = this.data.barCode
      api.getBat({
        barCode
      }).then(res => {
        console.log(barCode);
        app.alert("录入成功")
        this.setData({
          barCode: '',
          takeBatteryClicked: false,
        });
      }).catch(err => {
        this.setData({
          barCode: '',
          takeBatteryClicked: false,
        });
      });
    },

    takeBattery() {
      this.setData({
        takeBatteryClicked: true
      });
      // const { user, dispatch } = this.props;
      wx.showLoading({
        title: '扫描条形码',
      })
      // dispatch({ type: 'lease/takeBattery' });
      setTimeout(() =>{
        wx.hideLoading()
      }, 5000)
      wx.scanCode({
        success: (res) => {
          wx.hideLoading();
          console.log(res);
          const barCode = res.result;
          console.log(barCode.length)
          if (barCode.length < 16 && barCode.length > 20) {
            this.setData({
              barCode: '',
              takeBatteryClicked: false
            });
            wx.showModal({
              title: '扫描二维码不正确',
              content: '',
            });
            return;
          }
          this.setData({
            barCode,
            takeBatteryClicked: false
          });
        },
        fail: (res) => {
          wx.hideLoading(),
            this.setData({
              takeBatteryClicked: false
            });
        }


      })
    },

    supplEmentary() {
      // api.findCodeByNull().then(res => {
      //   console.log(res); 
      // if(!res){
      //     wx.showModal({
      //       title: '当前没有异常电池',
      //       content: '',
      //     })
      //     return;
      // }
      wx.navigateTo({
        url: '../offline/offline',
      })

      // }).catch(err => {

      // }); 

    },
    onReady() {


    },
    onLoad() {
      this.count = 0;
      console.log('首页提示')
      //  wx.getStorage({
      //   key: 'token',
      //   success: function(res) {
      // //     return;
      // //   },
      // //   fail: function (res) {
      // //    wx.reLaunch({
      // //      url: '../phoneNumber/phoneNumber',
      // //    });
      // //   }
      // // })
      const token = wx.getStorageInfoSync().keys;
      if (!token) {
        this.setData({
          showClearStorge: true
        })
      }


    },
    onShow() {},

  },

);