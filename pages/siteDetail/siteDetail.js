// 选择型号，支付页面 buttonClicked
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const app = getApp();
const { buttonClicked} = require('../../utils/util');
const api = require('../../services/app');
const imgs = require('../../assets/imgs');
function showModals(title, content, showCancel) {
  return new Promise((res, ret) => {
    wx.showModal({
      title,
      content,
      showCancel,
      success(r) {
        if (r.confirm) {
          res();
        } else if (res.cancel) {
          ret();
        }
      }
    });
  });
}

getStoreToPage({
    data: {
      isonline: false,
      message:'',
      buttonClicked: false,
      slectCode:'',//1取电池 2开空仓
      sno:"",
      doorList:[],
      isMask:true
    },
    //整柜查询遍历
    cabinetDoors() {
      wx.showLoading({
        title: '加载中',
      })
      var that=this;const sno =this.data.sno;
     let data= {
        asc: false,  orderByField: 'ctime',  current: 1,     size: 20,
       query: {  sno   }}
      api.doors(data).then((res) => {
        wx.hideLoading();
        
        let {records}=res;
        let list =that.data.doorList;
        let arr = []
        for (var i in records) {   let o = {}; o = records[i];
          arr.push(o)  }
        // console.log(that.data.doorList.concat(arr))
        that.setData({ doorList: arr, isonline:true}); }).catch(err => { });},
//refresh
  refreshDoor(){
    this.cabinetDoors()
  },

        //开仓
  openDoor(e){
    buttonClicked(this);
    var that=this;
    const sno = that.data.sno;
    const slectCode = that.data.slectCode;
    console.log(e.currentTarget.dataset)
    //doorenable 是否禁用 0 启用 1禁用
    const { barcode, doorenable, serial } = e.currentTarget.dataset;
    const ctrlType = barcode ? '2' : '1';
    //serial 舱门号
  
    if(doorenable==1){
     
      wx.showModal({
        title: '温馨提示',
        content: '舱门已禁用，是否取消禁用，开启舱门',
        success(res) {
          if (res.cancel) {
           
          return;
          } else if (res.confirm) {
          
            if (slectCode == 1 && barcode) {
              that.props.dispatch({ type: 'lease/openDoor', ctrlType: ctrlType, door: serial, sno: sno })//开空仓wx.hideLoading();
              return;
            } else if (slectCode == 1 && !barcode) {
             
              app.alert('请选择有电池的仓')
              return;
            }
            if (slectCode == 2 && !barcode) {
              that.props.dispatch({ type: 'lease/openDoor', ctrlType: ctrlType, door: serial, sno: sno })//开空仓   
              wx.hideLoading();
            } else {
              app.alert('请选择空仓')
              wx.hideLoading();
              return;
            }
            return;
          }
        }
      })
      return;

    }else{
      if (slectCode == 1 && barcode) {
        that.props.dispatch({ type: 'lease/openDoor', ctrlType: ctrlType, door: serial, sno: sno })//开空仓
        return;
      } else if (slectCode == 1 && !barcode) {

        app.alert('请选择有电池的仓')
        return;
      }
      if (slectCode == 2 && !barcode) {
        that.props.dispatch({ type: 'lease/openDoor', ctrlType: ctrlType, door: serial, sno: sno })//开空仓
      } else {
        app.alert('请选择空仓')
        return;
      }
    }
   
 
  ////小程序开仓取电池 开空仓 ，2:去电池 1：开空仓
 


  },
  disableDoor(){
    var that=this;
    wx.showModal({
      title: '禁用提示',
      content: '该舱门已被禁用，是否接触禁用',
      success: (c)=> {
        console.log('success', c)
      },
      fail: (a) => {
        console.log('fail', a)
      },
      complete: (b) => {
        console.log('complete', b)
      }
    })
  
  },


    onLoad(option) {
      console.log(option.slectCode)
      console.log(option.sno)
      //1是取电池 //2是开空仓
      if (option.sno){
        this.setData({
          sno: option.sno,
        slectCode:option.slectCode
        })
      }
      console.log(this.props) 
      this.cabinetDoors();
    }
  },
  'app.user',
  'lease.message'
);