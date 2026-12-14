import type { Messages } from '../messages';

export const ko: Messages = {
  siteTitle: '워드로브',
  tagline: '요일별 코디와 아이템 등록부를 하나의 정적 사이트에.',
  nav: { outfits: '코디', items: '아이템', search: '코드 검색' },
  weekdays: {
    monday: '월요일', tuesday: '화요일', wednesday: '수요일', thursday: '목요일',
    friday: '금요일', saturday: '토요일', sunday: '일요일',
  },
  seasons: { winter: '겨울', spring: '봄', summer: '여름', autumn: '가을' },
  outfits: {
    title: '요일별 코디', subtitle: '계절과 요일별 조합을 아이템 등록부에서 해석해 표시합니다.',
    empty: '이 요일에 등록된 코디가 없습니다.', noteLabel: '메모',
  },
  items: {
    title: '아이템 목록', subtitle: '모든 아이템은 관리 코드로 개체별로 관리됩니다.',
    code: '관리 코드', brand: '브랜드', name: '상품명', category: '종류', color: '색상',
    size: '사이즈', serial: '연번', status: '상태', price: '가격',
    spareButtons: '여분 단추', notes: '비고', product: '상품', image: '이미지', none: '-',
  },
  statuses: { owned: '소유', ordered: '주문 중', considering: '구매 검토 중', candidate: '구매 후보' },
  categories: {
    outerwear: '아우터', tops: '상의', bottoms: '하의', footwear: '신발', accessories: '액세서리',
  },
  spare: { included: '있음', notIncluded: '없음', unknown: '미확인' },
  search: {
    title: '관리 코드 검색', subtitle: '실물 라벨이 가리키는 아이템을 찾습니다.',
    placeholder: '코드, 브랜드, 상품명을 입력', noResults: '일치하는 아이템이 없습니다.', resultCount: '개 찾음',
  },
};
