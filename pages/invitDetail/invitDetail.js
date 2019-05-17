// 选择型号，支付页面
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const app = getApp();
getStoreToPage({
  data: {
    list:[],
    current: 0, //当前页
    pageNum: 1, //第几页
    pages: 1,
    currentData: 2,
    currentTab:1,
    navbar: ['已邀请', '已缴费', '已返券', "已失效"],
    TypeItem :''
  },
  //响应点击导航栏
  navbarTap(e) {
    var that = this;
    console.log(e.currentTarget.dataset.idx)
    
 
    that.setData({ currentTab: e.currentTarget.dataset.idx, pageNum: 1, list: [], }, () => {
      this.getDetail();
    });
  },

  stopTouchMove(){
    return false;
  },
  bindchange(e){
    const that = this;
console.log(e)
    that.setData({
      currentData: e.detail.current
    })
  },
  checkCurrent(e) {
    const that = this;
    console.log(e.currentTarget.dataset.current);
    if (that.data.currentData == e.target.dataset.current ) {
      return false;
    } else {
     
      that.setData({ currentData: e.target.dataset.current, pageNum: 1, list: [] }, () => {
        this.getDetail();
      });
    }

     
       
     

  },
  didUpdate({ list, user }) {



  },

  getDetail() {
   let type = this.data.currentTab+1;
   
    const pageNum = this.data.pageNum;
    const pages = this.data.pages;
    if (pageNum <= pages) {
      console.log(123)
      api.getInviterDetails({
        asc: false,
        orderByField: "invitation_time",
        current: pageNum,
        size: 15,
        query: type
      }).then(res => {
      
        wx.hideLoading();
        
        let list = this.data.list;
        let arr = []
       
        let records = res.records;
      if(records){
        for (let i in records) {
          let o = {};
          o = records[i];
          arr.push(o)

        }
        list = this.data.list.concat(arr);

        this.setData({
          list: this.data.list.concat(arr),
          pageNum: this.data.pageNum + 1,
          pages: res.pages
        });
      }
       

      }).catch(err => { });
    } else {
      this.setData({
        
        pageNum:1,
        pages:1
      });
      wx.hideLoading();
  
    }
  },
  onReachBottom() {
    console.log(1)
    this.getDetail();

  },
	/**
	 * 生命周期函数--监听页面加载
	 */
  onLoad() {
this.getDetail();


  },


  onShow() { }
},
  'app.user',
  'app.wallets',
  'package.list'
);
