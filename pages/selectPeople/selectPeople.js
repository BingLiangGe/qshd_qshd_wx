
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
    id:'',//工单ID
    selectId:'',//选择的人的ID
    isSelect:false,
    items: [
      { name: 'USA', value: '美国' },
      { name: 'CHN', value: '中国', checked: 'true' },
      { name: 'BRA', value: '巴西' },
      { name: 'JPN', value: '日本' },
      { name: 'ENG', value: '英国' },
      { name: 'TUR', value: '法国' },
    ]

  },
  submitSelect(){
    this.setData({
      isSelect: true,
    })
  },
  hideModal(){
    this.setData({
      isSelect: false,
    })
  },

  radioChange (e) {
    console.log(e)
    console.log('radio发生change事件，携带value值为：', e.detail.value);
    this.setData({

      selectId: e.detail.value
    })
  },
  userlist(detailId){
 

    api.userlist(detailId).then(res => {
     console.log(res)
  
     this.setData({
       items:res 
     })
    }).catch(err => {
    
    });
  },
  dbocChange(){
    const newUserId=this.data.selectId;
    
    const id = this.data.id;
    api.dbocChange({ newUserId, id}).then(res => {
      console.log(res)
      this.setData({
        isSelect: false,
      })
      wx.reLaunch({
        url: '../workWarn/workWarn',
      })
    }).catch(err => {
      console.log(err)
      this.setData({
        isSelect: false,
      })
    });
  },




  onLoad(option) {
    console.log(option.detailId)
    const detailId=option.detailId;
    this.setData({
      id: detailId
    })
    this.userlist(detailId);
  }
},
  'app.user',
  'lease.nextpassword'
);