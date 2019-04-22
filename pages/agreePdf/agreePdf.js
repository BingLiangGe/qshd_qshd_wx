// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const WxParse = require('../../wxParse/wxParse.js');
getStoreToPage({
  data: {
    amounts: [],
    value: 5,
    userXiey:''
  },
  valueChange({ detail }) {
    this.setData({ value: detail.value });
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(e) {
    console.log(e);
    var that = this;
    const id =e.id;
    wx.showLoading({
      title: '加载中',
    })
    api.protocol(id).then(res => {
      wx.hideLoading();
      console.log(res)
      if(res.length !== 0){
        const article = res[0].protocolInfo;
        console.log(article)
        WxParse.wxParse('article', 'html', article, that, 5);
      }
   
  

    });
    /**
     * 初始化emoji设置 
     */
    // WxParse.emojisInit('[]', "/wxParse/emojis/", {
    //   "00": "00.gif",
    //   "01": "01.gif",
    //   "02": "02.gif",
    //   "03": "03.gif",
    //   "04": "04.gif",
    //   "05": "05.gif",
    //   "06": "06.gif",
    //   "07": "07.gif",
    //   "08": "08.gif",
    //   "09": "09.gif",
    //   "09": "09.gif",
    //   "10": "10.gif",
    //   "11": "11.gif",
    //   "12": "12.gif",
    //   "13": "13.gif",
    //   "14": "14.gif",
    //   "15": "15.gif",
    //   "16": "16.gif",
    //   "17": "17.gif",
    //   "18": "18.gif",
    //   "19": "19.gif",
    // });
    /**
     * html解析示例
     */
    let article = wx.getStorageSync('protocolInfo');




  },
  onUnload(){
    wx.removeStorageSync('protocolInfo');

  }



  


},
 
);