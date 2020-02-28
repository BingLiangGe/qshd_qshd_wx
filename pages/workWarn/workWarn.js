
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
    nextPassWord: '12323123'
  },
  checkCurrent(e) {

    const that = this;

    if (that.data.batteryStatus === e.target.dataset.current) {
      return false;
    } else {

      that.setData({
     
        batteryStatus: e.target.dataset.current
      })
   
    }
  },


  onLoad(option) {
    console.log(this.props.nextpassword)
    const nextPassWord = this.props.nextpassword;
    if (this.props.nextpassword) {
      console.log(1);
      this.setData({
        nextPassWord: nextPassWord
      })
    }
    // this.setData({
    //   nextPassWord:this.props.nextpassword
    // })
  }
},
  'app.user',
  'lease.nextpassword'
);