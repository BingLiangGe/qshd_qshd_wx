
const { getStoreToPage
} = require('../../utils/pageUtil');
const { wait, getBalance, urlToSno } = require('../../utils/util');
const config = require('../../config');
const app = getApp();
const api = require('../../services/app');
const imgs = require('../../assets/imgs');
const WxParse = require('../../wxParse/wxParse.js');

getStoreToPage({
  data: {
    images: [],
    num:'',//星级评分
    num_gray:'',
    nextPassWord: '12323123',
    detailType:'',
    productType:'',
    showText:true,//提示信息是否显示
    notLookCount:'',
    detailId:'',
    list:[],
    reason:'',//处理原因
    procesResult: '',//处理结果
    opinion:'',//改善意见
    typeList:[]
  },
  navgateSlectPeo(){
    const detailId = this.data.detailId;
    this.goTo(`../selectPeople/selectPeople?detailId=${detailId}`);
  },
  chooseImg(){
    var that = this;
    var images = this.data.images;
    if (images.length >= 3) {
      this.setData({
        lenMore: 1
      });
      wx.showModal({
        title: '最多上传3张',
        content: '',
      })
      setTimeout(function () {
        that.setData({
          lenMore: 0
        });
      }, 2500);
      return false;
    }
    wx.chooseImage({
      count: 3, // 默认9
      sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有
      success: function (res) {
        // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
        var tempFilePaths = res.tempFilePaths;
        var images = that.data.images;
        console.log(config.apiRoot)
        for (var i = 0; i < tempFilePaths.length; i++) {
     
          if (images.length >= 3) {
            that.setData({
              images: images
            });
            return false;
          } else {
            wx.getImageInfo({
              src: tempFilePaths[i],
              success: (res)=> {
               
              }
            })  
            images.push(tempFilePaths[i]);
          }
        }
        console.log(images);
        that.setData({
          images: images,
          showText:false
        });
      }
    });
  },
  textParse(){
    wx.showToast({
      title: '复制成功',
    })
    wx.setClipboardData({
      data: '点击复制的内容',
      success: function (res) {
        wx.getClipboardData({
         
          success: (res)=> {
            console.log(res.data) // data
          }
        })
      }
    })
  },
  bindTextAreaBlur(e){
    //改善建议
    this.setData({
      opinion:e.detail.value
    })
  },
  bindReason(e){
    console.log(e.detail.value)
    this.setData({
      reason: e.detail.value
    })
  },
  bindResult(e){
    this.setData({
      procesResult: e.detail.value
    })
  },
  navigateComment(){
    const detailId = this.data.detailId;
  
    this.goTo(`../comment/comment?detailId=${detailId}`);

  },
  proComplete(){
    let { reason, procesResult, opinion}=this.data;
    if (!reason&&!procesResult&&!opinion){
      app.alert('请填写完整的原因，结果，建议');
      return;
    }
    const id = this.data.detailId;
    
    api.workEnd({ reason, procesResult, opinion, id }).then(res => {
    console.log(res);
   
      wx.reLaunch({
       url: '../workSubmit/workSubmit',
     })

  
    }).catch(
  console.log(e)

     )

  },

  deleteImg(e){
    var imgs = this.data.images;
    console.log(imgs)
    var index = e.currentTarget.dataset.index;
    imgs.splice(index, 1);
    this.setData({
      images: imgs
    });
  },
  uploadPhoto(){
    let docId = this.data.detailId
    let images = this.data.images;
    console.log(images[0])
    let fileName=[];
    console.log(fileName)
    images.forEach(function (item, index) {
      fileName.push( wx.getFileSystemManager().readFileSync(item, 'base64'));
      // fileName.push('data:image/png;base64,' + wx.getFileSystemManager().readFileSync(item, 'base64'));//使用异步的
      // wx.getFileSystemManager().readFile({
      //   filePath: item, //选择图片返回的相对路径
      //   encoding: 'base64', //编码格式
      //   success: res => { //成功的回调
      //     fileName.push('data:image/png;base64,' + res.data)
      //   }
      // })
    })

    console.log(fileName.constructor === Array)
    console.log(fileName)
    
  
    api.workUpload({ docId, fileName}).then(res => {
   
    
             if(res==true){
               app.alert('上传成功')
             }else{
               app.alert('上传失败')
             }
   
     }).catch(

     )

  },
  navRemake(){

  },
  workDetail(detailId){
    var that=this;
    /** 产品类型 0 柜子 1 电池   2  订单   （1,2对应detail；3对应docOrderDetail） private Integer productType;*/

    api.workDetail( detailId ).then(res => {
      const {productType}=res;
      console.log(res.productType)
      console.log(res.detail)
      if (!res.detail){
        that.setData({
          typeList: res.docOrderDetail,


        })
      }else{
        that.setData({
          typeList: res.detail,


        })
      }
      // if (productType == 1  || productType == 0){
      //   that.setData({
      //     typeList: res.detail,
       
      //   })
      // }else{
      //   that.setData({
      //     typeList: res.docOrderDetail,
         
        
      //   })
      // }
      const article = res.doc.docDescribe;
      const evaluate_yellow = 5 - res.doc.evaluate;
      console.log(article)
      WxParse.wxParse('article', 'html', article, that, 5);
     
      that.setData({
        list:res.doc,
        num_gray: evaluate_yellow,
        num: res.doc.evaluate,
        images:res.imgs,
        notLookCount: res.notLookCount,//评论未读数
       productType: res.productType
      })
    }).catch(

    )
  },


  onLoad(option) {
    const detailId = option.detailId;
    const detailType = option.detailType;
    console.log(option.detailType)
    this.setData({
      detailId: detailId,
      detailType: detailType
    })
    this.workDetail(detailId);

    

  }
},
  'app.user',
  'lease.nextpassword'
);