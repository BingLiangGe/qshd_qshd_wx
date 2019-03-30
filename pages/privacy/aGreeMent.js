// 充值
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');

getStoreToPage({
  data: {
  list:[]
  },
  valueChange({ detail }) {
    this.setData({ value: detail.value });
  },
navgate(e){
  console.log(e)
  const id = e.currentTarget.dataset.id;
  // wx.setStorageSync('protocolInfo', xUrl);
  this.goTo(`../agreePdf/agreePdf?id=${id}`);

},
  protocol() {
  
    api.protocol(0).then(res => {
      this.setData({
   list:res

      })
    
      });
    


    // // 保存定时器name		
  },
  pay() {
    const { props: { dispatch }, data: { value, amounts } } = this;
    const tem = amounts.find(a => a.value === value);
    dispatch({ type: 'app/recharge', amount: tem.name, id: value });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    this.protocol();
  }
},
  'app.user'
);
