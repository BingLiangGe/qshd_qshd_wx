// 购买月卡
const { getStoreToPage } = require('../../utils/pageUtil');
const api = require('../../services/app');
const { sdk } = require('../../libs/platform-sdk/index');
const { getPackage } = require('../../utils/util');

getStoreToPage({
  data: {
		data: [],
		selectId: null,
		selectItem: {}
	},
	select(e) {
		const { data } = this.data;
		const selectId = e.currentTarget.dataset.id;
		const selectItem = data.find(i => i.id === selectId);
		this.setData({ selectId, selectItem });
	},
	pay() {
		const { dispatch, refundMoneyObj: { id, city, province } } = this.props;
		const { selectId } = this.data;
		api.packageOrder({ num: selectId, feeStandardId: id })
		.then(orderNo => api.prePay({ orderNo, payType: 1 }))
		.then(res => sdk.wxPay(res))
		.then(() => {
			dispatch({ type: 'package/refreshPackage', city, province });
		});
	},
	setOption(props = this.props) {
		const { refundMoneyObj: { price, city, province }, list } = props;
		const data = [1, 2, 3, 4, 5, 6].map(i => {
			const id = i * 30;
			return {
				id,
				fee: id * price,
				name: `${id}天免费无限次换电`,
				remark: ''
			};
		});
		this.setData({
			data,
			selectId: data[0].id,
			selectItem: data[0],
			packageOrder: getPackage(list, city, province)
		});
	},
	didUpdate(props) {
		this.setOption(props);
	},
	onShow() {
		this.setOption();
	}
},
'app.user',
'package.refundMoneyObj',
'package.list'
);
