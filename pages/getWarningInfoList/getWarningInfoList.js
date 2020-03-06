
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
    notLookWarningCount:'',
    notLookUnsolvedDocCount:'',
  },

  notlook() {
   
    const mobile = wx.getStorageSync('mobile');
    api.notlook(mobile).then(res => {
      console.log(res)
      this.setData({
        notLookWarningCount: res.notLookWarningCount,
        notLookUnsolvedDocCount: res.notLookUnsolvedDocCount
      })
   
     
    }).catch(err => {
    
    });
  },

  onLoad(option) {
    this.notlook();
  }
},
  'app.user',
  'lease.nextpassword'
);