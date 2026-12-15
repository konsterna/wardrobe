import type { Messages } from '../messages';

export const zh: Messages = {
  siteTitle: '衣橱',
  tagline: '将工作日搭配与单品登记簿放在一个静态网站中。',
  nav: { outfits: '搭配', items: '单品' },
  weekdays: {
    monday: '星期一', tuesday: '星期二', wednesday: '星期三', thursday: '星期四',
    friday: '星期五', saturday: '星期六', sunday: '星期日',
  },
  seasons: { winter: '冬', spring: '春', summer: '夏', autumn: '秋' },
  outfits: {
    title: '工作日搭配', subtitle: '按季节与星期组合的搭配,由单品登记簿解析显示。',
    empty: '这一天没有登记搭配。', noteLabel: '备注',
  },
  items: {
    title: '单品列表', subtitle: '每件单品都按其管理编号单独管理。',
    code: '管理编号', brand: '品牌', name: '名称', category: '类别', color: '颜色',
    size: '尺码', serial: '序号', status: '状态', price: '价格',
    spareButtons: '备用纽扣', notes: '备注', product: '商品', image: '图片', none: '-',
    searchLabel: '搜索单品', searchPlaceholder: '输入编号、品牌或名称',
    allCategories: '全部类别', allStatuses: '全部状态',
    noResults: '没有符合条件的单品。', resultCount: '件单品',
  },
  statuses: { owned: '已拥有', ordered: '已下单', considering: '考虑中', candidate: '候选' },
  categories: {
    outerwear: '外套', tops: '上衣', bottoms: '下装', footwear: '鞋类', accessories: '配饰',
  },
  spare: { included: '有', notIncluded: '无', unknown: '未知' },
};
