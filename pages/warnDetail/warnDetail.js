// 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');
const api = require('../../services/app');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const app = getApp();
function p(s) {
  return s < 10 ? '0' + s : s;
}
function formatDate(nows) {
  var now = new Date(nows);
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = p(now.getHours());

  var minute = p(now.getMinutes());
  var second = p(now.getSeconds());
  return year + "-" + month + "-" + date + " " + hour + ":" + minute + ":" + second;
}

getStoreToPage({
  data: {
    id:'',
    msgDuration:'',//处理时长
    ctime:'',//创建时间预警时间
    utime: '', //
    proposal:'',//建议
    result:'',//处理结果
    msgStatus:'',//处理详情
    causes: '', //原因
    confirmCtime: '',//,确认接受时间
    confirmEndtime: '', //确认完成时间
    sn:'',
    inputProposal: '',//输入建议
    inputResult: '',//输入处理结果
    inputCauses: '',//输入原因
    city:'',//城市
    cabinetName:'',//站点名
    cabinetIdx:'',//站点编号
    warningName:'',//预警名称
    warningType:'',//预警类型
    warningNumber:'',//告警数值
    warningId:'',//预警配置ID
    msgTime: '',
    acceptYj:false,//
  },

  shoWModal() {
    this.setData({ acceptYj: false,})
  },
  getReason(e){
    console.log(e.detail.value);
    const inputCauses=e.detail.value;
  
      this.setData({
        inputCauses,
      })
    
   
  },
  getDataBindTap(e){
    console.log(e.detail.value);
    const inputResult = e.detail.value;

      this.setData({
        inputResult,
      })
    

  },
  getJiany(e){
    console.log(e.detail.value);
    const inputProposal = e.detail.value;
  
      this.setData({
        inputProposal,
      })
   

  },

  onPullDownRefresh() {
 },
  getWarningInfoDetail(id) {
    wx.showLoading({
      title: '加载中',
    })
    api.getWarningInfoDetail(id).then(res => {
      wx.hideLoading();
      const { level, warningType, warningName, reportNumber, warningNumber, sn, msgStatus, city, cabinetName, cabinetIdx, result, causes, proposal,msgDuration}=res;
      const ctime = formatDate(res.ctime);
      const utime = formatDate(res.utime);
      const confirmCtime = formatDate(res.confirmCtime);
      const confirmEndtime = formatDate(res.confirmEndtime);
      const msgTime = formatDate(res.msgTime);
      console.log(ctime);
      console.log(msgTime);
    this.setData({
      ctime, utime, confirmCtime, confirmEndtime, msgTime, level, warningType, msgStatus, warningName, warningNumber, sn, city, cabinetName, cabinetIdx, reportNumber, result, causes, proposal, msgDuration
    })
      
    }).catch(err => {
      wx.hideLoading();
     });

   },
  ShowStatus(){
    this.setData({ acceptYj: true, })
  },
  handle(){
    const { msgStatus, inputProposal, inputResult, inputCauses, id, cabinetName} = this.data;
    console.log(inputResult)
 

    if (msgStatus==1){
      if (!inputResult) {
        app.alert('请输入处理结果')
        this.setData({ acceptYj: false, })
        return;
      } else if (!inputProposal) {
        app.alert('请输入改善建议')
        this.setData({ acceptYj: false, })
        return;
      } else if (!inputCauses) {
        app.alert('请输入原因')
        this.setData({ acceptYj: false, })
        return;
      }
      api.completeWarninghandle({ causes:inputCauses, result:inputResult, proposal:inputProposal, id}).then(res => {
        this.setData({ acceptYj: false, })
        app.alert(cabinetName+'处理完成');
         
        wx.reLaunch({
          url: '../myInfo/myInfo',
        })  

     }).catch(err => { 
       this.setData({ acceptYj: false, })
     });
    } else{
      api.acceptWarninghandle({id}).then(res => {

        console.log(res);
        this.setData({ acceptYj: false, })
        app.alert('接受成功');
        wx.reLaunch({
          url: '../myInfo/myInfo',
        })

      }).catch(err => {
        this.setData({ acceptYj: false, })


       });
    }
 
    
  },

  onLoad(opt) {
  const {id}=opt;
  this.setData({
    id,
  })
    this.getWarningInfoDetail(id);
 
  },
  onShow() { },

},

);