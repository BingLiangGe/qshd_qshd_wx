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
    list: '',
    isBattery:'',
    selectNum:''


  },
  ctrlState(ctrlNumber) {
    this.counts++;
    console.log(this.count)

    api.ctrlState({
      ctrlNumber
    }).then(res => {


      const code = res.code;
      const desc = res.desc;

      const curupons = setTimeout(() => {
        this.ctrlState(ctrlNumber);
      }, 3000)

      if (this.counts > 20) {
        this.counts = 0;
        this.setData({ 
          message: '',
        })
        clearTimeout(curupons);
        return;
      }
      this.setData({  message: desc })
      if (desc.length !== 0) { this.count = 0;
        if (res.code == 9007) { this.setData({  messageNull: true,  id: res.id}) }
        clearTimeout(curupons);
        const curupon = setTimeout(() => {
          this.setData({
            message: '',
       
          })
        }, 3000)
      }
      //未获取电池上报 轮询20次取消
    }).catch(err => { });
  },
  xxx(e){
    this.setData({isBattery:e.currentTarget.dataset.sn})
  },
chargingdoor(e){ console.log(e); 
  
  this.setData({selectNum: e.detail.value,})   },//点击获取舱门idx
  getDoor(sno) {//获取门的状态
 api.getDoor({ sno }).then(res => { console.log(res); const list =res;
 if (res){this.setData({  list,sno })} }).catch(err => { });
  },
  openDoor(){
    const { selectNum, sno, isBattery } = this.data;
    if (selectNum) { }else{ wx.showModal({ title: '请选择舱门', content: '', })  }; 
    if (isBattery){ const ctrlType = 2; console.log(ctrlType)}else{
      const ctrlType = 1;
      console.log(ctrlType)
    }
    console.log(selectNum);
    console.log(sno);
    console.log(isBattery);
  },
  



  onLoad(opt) {
    console.log(opt)
    this.counts = 0;
    const sno = opt.sno;
    
    this.getDoor(sno);

  },
  onShow() { },

},

);