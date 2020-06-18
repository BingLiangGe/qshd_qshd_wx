// 选择型号，支付页面
const {
  getStoreToPage
} = require('../../utils/pageUtil');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');


getStoreToPage({
  data: {
    siteList:[],//站点数据
    isUpReresh:true,//是否下拉
    showText:'暂时没有站点数据',
    disableQuery:true,
    pages: 1,
    ss:true,
    // region:'',
    pageNum: 1,
    pageNumSlect: 1,
    region: ['全部', '全部', '全部'],
    total:''//总页数
  },
  enterSite(e){
  this.setData({
    ss:false,
    upSelect:false,
    isUpReresh: false,
    disableQuery: false,
    pageNum: 1,
    showText:'请输入搜索内容',
    siteList:[]
  })

  },
  selectCity(e){

    this.setData({
     ss:true,
      isUpReresh: true,
      disableQuery:true,
      region: ['全部', '全部', '全部'],
       siteList:[],
      pageNum:1,
      showText:'暂时没有站点数据'
    })
    this.myCabinet()
  },
  bindRegionChange (e) {
    console.log('picker发送选择改变，携带值为', e.detail.value)
    let  slectArea =e.detail.value;
    console.log(slectArea[0])
    this.selectAreaQuery(slectArea)
    this.setData({
      pageNum:1,

      siteList:'',
      slectArea:slectArea,
      region: e.detail.value
    })
  },
  selectAreaQuery(slectArea){
    console.log(slectArea);
    const province = slectArea[0];
    const city = slectArea[1];
    const area = slectArea[2];
    console.log(area)
 
    var that = this;
    const pageNum = this.data.pageNumSlect;
    const pages = this.data.pages;
    const userId = wx.getStorageSync('uid');
    const data = { asc: true, orderByField: 'ctime', current: pageNum, size: 200, query: { userId, province, city, area } }
    // if (pageNum <= pages) {
      api.myCabinet(data).then(res => {
        let { records } = res;
        let list = that.data.siteList;
        let arr = []
        for (var i in records) {
          let o = {}; o = records[i];
          arr.push(o)
        }
        console.log(arr)
       
        that.setData({
          siteList: arr,
          disableQuery:false
          // pageNum: this.data.pageNum + 1,
          // pages: res.pages,
        });
      }).catch(

      )
    // } else {
    //   wx.hideLoading();
    //   wx.showToast({
    //     title: '没有更多数据了',
    //     icon: 'success',
    //     duration: 2000
    //   })
    // }
  },
  getInputVaule(e){
    console.log(e.detail.value)
    this.myCabinetName(e.detail.value)
  },

  myCabinet(){
    var that=this;
    const pageNum = this.data.pageNum;
    const pages = this.data.pages;
    const userId = wx.getStorageSync('uid');
    const data = { asc: true, orderByField: 'ctime', current: pageNum, size: 10, query: { userId }}
    if (pageNum <= pages) {
    api.myCabinet(data).then(res=>{
      let { records } = res;
      let list = that.data.siteList;
      let arr = []
      for (var i in records) {
        let o = {}; o = records[i];
        arr.push(o)
      }
      console.log(arr)
      that.setData({
        siteList: that.data.siteList.concat(arr), 
        pageNum: this.data.pageNum + 1,
        pages: res.pages, });
    }).catch(

    )}else{
      wx.hideLoading();
      wx.showToast({
        title: '没有更多数据了',
        icon: 'success',
        duration: 2000
      })
    }
  },
  myCabinetName(e) {
    console.log(e)
    const name = e;
    var that = this;
    const pageNum = this.data.pageNum;
    const pages = this.data.pages;
    const userId = wx.getStorageSync('uid');
    const data = { asc: true, orderByField: 'ctime', current: pageNum, size: 10, query: { userId,name} }
   
      api.myCabinet(data).then(res => {
        let { records } = res;
        let list = that.data.siteList;
        let arr = []
        for (var i in records) {
          let o = {}; o = records[i];
          arr.push(o)
        }
        console.log(arr)
        if(arr.length==0){
          this.setData({showText:'无搜索结果换个词试试吧~'})
        }
        that.setData({
          siteList: arr,
          pageNum:1,
          // pageNum: this.data.pageNum + 1,
          pages:1,
        });
      }).catch(

      )
   
  },
  onReachBottom() {
    console.log(1)
    const isUpReresh = this.data.isUpReresh;
    const disableQuery = this.data.disableQuery;
    console.log(disableQuery)
    if (isUpReresh && disableQuery){
      this.myCabinet();
    }else{
      console.log(isUpReresh)

    }
    

  },
  // get

//   navgate(){
// wx.navigateTo({
//   url: '../siteDetail/siteDetail',
// })
//   },

  onLoad(option) {
    this.myCabinet();
  }
},
  'app.user'
);