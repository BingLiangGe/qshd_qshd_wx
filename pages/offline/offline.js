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
function p(s) {
  return s < 10 ? '0' + s : s;
}
function formatDate(nows) {
  var now = new Date(nows);
  var year = now.getFullYear();
  var month = now.getMonth() + 1;
  var date = now.getDate();
  var hour = p(now.getHours());

  var minute = p(now.getMinutes());
  var second = p(now.getSeconds());
  return year + "-" + month + "-" + date + " " + hour + ":" + minute + ":" + second;
}

getStoreToPage({
    data: {
      list: [],
      listLength: true,
      barCode: '',
      id: '',
      scrollHeight: 0,
      pageNum:1, //第几页/或者从第几条数据开始(根据后台接口的条件，我这里是第二种)
      pages:1,
      sayloading: ' ' //上拉的文字显示
    },
    scan(e) {
      console.log(e)
      // const { user, dispatch } = this.props;
      const id = e.currentTarget.dataset.id;
      console.log(id);
      wx.showLoading({
        title: '扫描条形码',
      })
      // dispatch({ type: 'lease/takeBattery' });
      setTimeout(() => {
        wx.hideLoading()
      }, 2000);
      wx.scanCode({
        success: (res) => {
          wx.hideLoading();
          console.log(res);
          wx.hideLoading();
          const barCode = res.result;

          if (barCode.length > 17 || barCode.length < 10) {
            wx.showModal({
              title: '扫描二维码不正确',
              content: '',
            });
            return;
          }


          this.setData({
            barCode,
            id
          });
        }
      })

    },
    myBattery() {
      wx.showLoading({
        mask: true
      });
    setTimeout(()=>wx.hideLoading(),5000);
      
      const userId = wx.getStorageSync('uid');
      const pageNum = this.data.pageNum;
      console.log(pageNum)
      const pages = this.data.pages;

      if (pageNum<= pages) {
      api.myBattery({
        asc: false,
        orderByField: 'ctime',
        current: pageNum,
        size: 13,
        query: {
          userId
        }
      }).then(res => {
        wx.hideLoading();
        let list = this.data.list;
        let arr = []
        let records = res.records;
        for (let i in records) {
          let o = {};
          let d = records[i].utime;
         
          records[i].utimes=formatDate(d);
     
          o = records[i];

          arr.push(o)
        }
        list =this.data.list.concat(arr)
        console.log(list)
        this.setData({
          list: this.data.list.concat(arr),
          pageNum: this.data.pageNum + 1,
          pages: res.pages
        });


      }).catch(err => {});
      }else{
        wx.hideLoading();
        wx.showToast({
          title: '没有更多数据了',
          icon: 'success',
          duration: 2000
        })
      }





    },
    postBarcode() { //领电池
      const barCode = this.data.barCode;
      const id = this.data.id;
      api.updatebarCode({
        barCode,
        id
      }).then(res => {
        console.log(barCode);
        app.alert("录入成功")
        this.setData({
          barCode: ''
        });
      }).catch(err => {
        this.setData({
          barCode: ''
        });
      });
    },

    hideModal() {
      this.setData({
        barCode: ''
      });
    },
    bindDownLoad() {




    },


    onPullDownRefresh() {
      console.log(1)

    },
    onReachBottom() {
      console.log(1)
      this.myBattery();

    },

    onLoad() {
      let that = this;
      wx.getSystemInfo({
        success: (res) => {
          that.setData({
            scrollHeight: res.windowHeight
          });
        }
      });
      this.myBattery();
      // api.findCodeByNull().then(res => {
      //   if(!res){wx.showModal({ title: '当前没有异常电池',  content: '',})
      //       wx.navigateBack({   delta:1   });     return; }
      // res.forEach(r => { 
      //   let d = r.ctime;
      //   r.citmes = formatDate(d);
      //   this.setData({ list: res });
      //   });
      //   console.log(res)   
      // }).catch(err => {
      // }); 

    },
    onShow() {},

  },

);