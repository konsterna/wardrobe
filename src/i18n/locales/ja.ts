import type { Messages } from '../messages';

export const ja: Messages = {
  siteTitle: 'ワードローブ',
  tagline: '曜日別のコーデと衣服の登録簿を、ひとつの静的サイトに。',
  nav: { outfits: 'コーデ', items: '衣服一覧' },
  weekdays: {
    monday: '月曜日', tuesday: '火曜日', wednesday: '水曜日', thursday: '木曜日',
    friday: '金曜日', saturday: '土曜日', sunday: '日曜日',
  },
  seasons: { winter: '冬', spring: '春', summer: '夏', autumn: '秋' },
  outfits: {
    title: '曜日別コーデ', subtitle: '季節と曜日ごとの組み合わせを、衣服の登録簿から解決して表示します。',
    empty: 'この曜日のコーデは登録されていません。', noteLabel: 'メモ',
  },
  items: {
    title: '衣服一覧', subtitle: 'すべての衣服は管理コードで個体ごとに管理されます。',
    code: '管理コード', brand: 'ブランド', name: '商品名', category: '種別', color: '色',
    size: 'サイズ', serial: '連番', status: 'ステータス', price: '価格',
    spareButtons: 'スペアボタン', notes: '備考', product: '商品', image: '画像', none: '-',
    searchLabel: '衣服を検索', searchPlaceholder: 'コード、ブランド、商品名を入力',
    allCategories: 'すべての種別', allStatuses: 'すべてのステータス',
    noResults: '条件に一致する衣服はありません。', resultCount: '件見つかりました',
  },
  statuses: { owned: '所持', ordered: '購入中', considering: '購入検討中', candidate: '購入候補' },
  categories: {
    outerwear: 'アウター', tops: 'トップス', bottoms: 'ボトムス', footwear: '靴', accessories: '小物',
  },
  spare: { included: 'あり', notIncluded: 'なし', unknown: '不明' },
};
