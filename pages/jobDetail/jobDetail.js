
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



  onLoad(option) {

  }
},
  'app.user',
  'lease.nextpassword'
);