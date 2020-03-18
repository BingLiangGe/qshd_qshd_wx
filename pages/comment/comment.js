
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
    list:[],
    remark:'',
    detailId:''//工单ID
  },
  adddocremark(){//工单评论
  //remarkPeople;//
  //remarkUserId;//备注人id
  //ID;//工单ID
    let remark = this.data.remark;
    console.log(remark)
    if (!remark){
    app.alert('请填写评论')
  }
    const remarkUserId = String(wx.getStorageSync('uid'));
    const remarkPeople = wx.getStorageSync('username');
    
    const id = this.data.detailId;
    api.adddocremark({ id, remark,remarkPeople,remarkUserId}).then(res => {
      console.log(res);
      app.alert('评论成功')
    wx.reLaunch({
      url: '../workWarn/workWarn',
    })

    
    }).catch(

    )

  },
  bindRemark(e){
//接收评论
    console.log(e.detail.value)
    this.setData({
      remark: e.detail.value
    })
  },
  workDetail(detailId) {
    var that = this;
    /** 产品类型 1 柜子 2  电池   3  订单   （1,2对应detail；3对应docOrderDetail） private Integer productType;*/
    api.workRemark(detailId).then(res => {
      console.log(res);
        let list = this.data.list;
      let arr = [];
      let records = res;
      for (let i in records) {
        let o = {};
        o = records[i];
        arr.push(o)
      }
     
     
      that.setData({
        list: this.data.list.concat(arr)
      })
    }).catch(

    )
  },


  onLoad(option) {
    console.log(option.detailId)
    const detailId=option.detailId;
    this.setData({
      detailId
    })
    this.workDetail(detailId);

  }
},
  'app.user',
  'lease.nextpassword'
);