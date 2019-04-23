 // 选择型号，支付页面
const {
  getStore
} = require('../../utils/getStore');

const  wxbarcode = require('../../utils/index.js');
const api = require('../../services/app');
const {
  extendsPage,
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const getProps = getStore('app.user', 'app.wallets');
const app = getApp();

getStoreToPage({
  data: {
    code:']Ì±Â0 EÑys ;v»°Ó¹#¨YdÿNXXîtt_Øï9ç$Ù¼~3!ÚþÛ[sÇ ¦ØYJÉU &\{Dþ\GÈ<*~¯ã%N}kCÑjv ÒÊ^ª)Þ¿ãü'

  },

  /**
   * 生命周期函数--监听页面加载
   */

  onReady() {


  },
 
  onLoad(option) {
    // wxbarcode.barcode('barcode', 'http://blog.geekxz.com', 680, 200);
    // wxbarcode.qrcode('qrcode','http://blog.geekxz.com', 520, 520);
  
    api.qrCodeOrder().then((res) => {
      console.log(res)
      wxbarcode.qrcode('qrcode', res, 620, 620);
   
     })
      .catch(err => {
     
     });


  },
  onShow() { },

},

);