import type { MeasurementKey } from '@/common/schemas/measurements.schema';

export const SEED_CATEGORIES: {
  name: string;
  slug: string;
  requiredMeasurements: MeasurementKey[];
  title: string;
  photo: string;
  sizeBytes: number;
  backSizeBytes: number;
  labelSizeBytes: number;
  description: string;
  color: string;
  size: string;
  measurements: Partial<Record<MeasurementKey, number>>;
}[] = [
  {
    name: 'Tops',
    slug: 'tops',
    requiredMeasurements: ['chest', 'length'],
    title: 'Cream open-knit poncho',
    description:
      'A lightweight open-knit poncho in a soft cream shade, finished with a fringed hem. Easy to layer over a simple top for cooler evenings. Pre-loved and ready for another wardrobe.',
    color: 'Cream',
    size: 'One size',
    measurements: { chest: 110, length: 65 },
    photo: 'photo-1434389677669-e08b4cac3105',
    sizeBytes: 166925,
    backSizeBytes: 449254,
    labelSizeBytes: 435152,
  },
  {
    name: 'Bottoms',
    slug: 'bottoms',
    requiredMeasurements: ['waist', 'inseam'],
    title: 'Classic denim jeans',
    description:
      'Everyday denim with a timeless straight-leg silhouette and a classic five-pocket look. A versatile secondhand staple that pairs easily with shirts, knits and jackets.',
    color: 'Blue',
    size: 'M',
    measurements: { waist: 76, hip: 98, inseam: 74 },
    photo: 'photo-1542272604-787c3835535d',
    sizeBytes: 56365,
    backSizeBytes: 460304,
    labelSizeBytes: 642919,
  },
  {
    name: 'Dresses',
    slug: 'dresses',
    requiredMeasurements: ['chest', 'waist', 'length'],
    title: 'Blue floral summer dress',
    description:
      'A blue floral dress with a relaxed summer feel. Light, easy to style and suitable for casual days. Please compare the measurements with a favourite dress before purchasing.',
    color: 'Blue',
    size: 'M',
    measurements: { chest: 92, waist: 76, length: 98 },
    photo: 'photo-1760097679488-f808c6aca11d',
    sizeBytes: 97456,
    backSizeBytes: 446432,
    labelSizeBytes: 509886,
  },
  {
    name: 'Outerwear',
    slug: 'outerwear',
    requiredMeasurements: ['chest', 'shoulder', 'length'],
    title: 'Black biker jacket',
    description:
      'A black biker-style jacket with a notched collar and zip details. A statement layer for everyday outfits, offered pre-loved for its next owner.',
    color: 'Black',
    size: 'M',
    measurements: { chest: 96, shoulder: 42, sleeve: 58, length: 60 },
    photo: 'photo-1551028719-00167b16eac5',
    sizeBytes: 163062,
    backSizeBytes: 414532,
    labelSizeBytes: 384672,
  },
  {
    name: 'Footwear',
    slug: 'footwear',
    requiredMeasurements: [],
    title: 'Brown lace-up sneakers',
    description:
      'Brown low-top lace-up sneakers with a contrasting white sole. A comfortable-looking casual style for everyday outfits. Check the listed size before purchasing.',
    color: 'Brown',
    size: 'EU 40',
    measurements: {},
    photo: 'photo-1549298916-b41d501d3772',
    sizeBytes: 109818,
    backSizeBytes: 148354,
    labelSizeBytes: 307895,
  },
  {
    name: 'Accessories',
    slug: 'accessories',
    requiredMeasurements: [],
    title: 'Navy everyday backpack',
    description:
      'A navy backpack with a front zip pocket and top handle. Its simple shape makes it a practical option for everyday essentials, commuting or short trips.',
    color: 'Navy',
    size: 'One size',
    measurements: {},
    photo: 'photo-1553062407-98eeb64c6a62',
    sizeBytes: 71738,
    backSizeBytes: 267286,
    labelSizeBytes: 324347,
  },
];

export const SEED_SHOPS = [
  {
    name: 'Second Story',
    description: 'Easy everyday pieces, selected for their next chapter.',
  },
  {
    name: 'The Vintage Edit',
    description: 'Pre-loved denim, outerwear and wardrobe favourites.',
  },
  {
    name: 'Little Wardrobe',
    description: 'Small finds with plenty of life left in them.',
  },
];

export const SEED_ACCOUNTS = [
  { key: 'admin', fullName: 'Seed Admin' },
  { key: 'buyer', fullName: 'Minh Anh' },
  { key: 'second-story', fullName: 'Second Story (Owner)' },
  { key: 'the-vintage-edit', fullName: 'The Vintage Edit (Owner)' },
  { key: 'little-wardrobe', fullName: 'Little Wardrobe (Owner)' },
  { key: 'seller-1', fullName: 'Mai Lê' },
  { key: 'seller-2', fullName: 'An Võ' },
  { key: 'second-story-staff', fullName: 'Second Story (Staff)' },
] as const;

export const DEFAULT_SEED_PASSWORD = 'RewearSeed123!';

export const SEED_USER_ADDRESSES: {
  accountKey: (typeof SEED_ACCOUNTS)[number]['key'];
  recipientName: string;
  phone: string;
  addressLine1: string;
  provinceId: number;
  provinceName: string;
  districtId: number;
  districtName: string;
  wardCode: string;
  wardName: string;
  isDefault: boolean;
}[] = [
  {
    accountKey: 'admin',
    recipientName: 'Seed Admin',
    phone: '0901112233',
    addressLine1: '18 Yên Phụ',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1492,
    districtName: 'Quận Tây Hồ',
    wardCode: '1A0508',
    wardName: 'Phường Yên Phụ',
    isDefault: true,
  },
  {
    accountKey: 'admin',
    recipientName: 'Seed Admin (Thanh Xuân)',
    phone: '0901112233',
    addressLine1: '72 Nguyễn Trãi',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1493,
    districtName: 'Quận Thanh Xuân',
    wardCode: '1A0711',
    wardName: 'Phường Thượng Đình',
    isDefault: false,
  },
  {
    accountKey: 'admin',
    recipientName: 'Seed Admin (Chi nhánh Đà Nẵng)',
    phone: '0901112233',
    addressLine1: '88 Hòa Tiến',
    provinceId: 203,
    provinceName: 'Đà Nẵng',
    districtId: 1687,
    districtName: 'Huyện Hòa Vang',
    wardCode: '40611',
    wardName: 'Xã Hòa Tiến',
    isDefault: false,
  },
  {
    accountKey: 'admin',
    recipientName: 'Seed Admin (Chi nhánh Cần Thơ)',
    phone: '0901112233',
    addressLine1: '65 Thạnh Tiến',
    provinceId: 220,
    provinceName: 'Cần Thơ',
    districtId: 3317,
    districtName: 'Huyện Vĩnh Thạnh',
    wardCode: '55079',
    wardName: 'Xã Thạnh Tiến',
    isDefault: false,
  },
  {
    accountKey: 'buyer',
    recipientName: 'Minh Anh',
    phone: '0901234567',
    addressLine1: '123 Bình Quới',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 1462,
    districtName: 'Quận Bình Thạnh',
    wardCode: '21620',
    wardName: 'Phường 28',
    isDefault: true,
  },
  {
    accountKey: 'buyer',
    recipientName: 'Minh Anh (Bình Dương)',
    phone: '0901234567',
    addressLine1: '45 Thường Tân',
    provinceId: 205,
    provinceName: 'Bình Dương',
    districtId: 3135,
    districtName: 'Huyện Bắc Tân Uyên',
    wardCode: '440910',
    wardName: 'Xã Thường Tân',
    isDefault: false,
  },
  {
    accountKey: 'buyer',
    recipientName: 'Minh Anh (Hải Phòng)',
    phone: '0901234567',
    addressLine1: '28 Xuân Đám',
    provinceId: 224,
    provinceName: 'Hải Phòng',
    districtId: 2108,
    districtName: 'Huyện đảo Cát Hải',
    wardCode: '31312',
    wardName: 'Xã Xuân Đám',
    isDefault: false,
  },
  {
    accountKey: 'buyer',
    recipientName: 'Minh Anh (Đồng Nai)',
    phone: '0901234567',
    addressLine1: '720A Vĩnh Tân',
    provinceId: 204,
    provinceName: 'Đồng Nai',
    districtId: 2049,
    districtName: 'Huyện Vĩnh Cửu',
    wardCode: '480212',
    wardName: 'Xã Vĩnh Tân',
    isDefault: false,
  },
  {
    accountKey: 'second-story',
    recipientName: 'Linh Nguyễn',
    phone: '0902223344',
    addressLine1: '158 An Khánh',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 3695,
    districtName: 'Thành Phố Thủ Đức',
    wardCode: '90768',
    wardName: 'Phường An Khánh',
    isDefault: true,
  },
  {
    accountKey: 'the-vintage-edit',
    recipientName: 'Tuấn Trần',
    phone: '0903334455',
    addressLine1: '88 Bình Quới',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 1462,
    districtName: 'Quận Bình Thạnh',
    wardCode: '21620',
    wardName: 'Phường 28',
    isDefault: true,
  },
  {
    accountKey: 'little-wardrobe',
    recipientName: 'Hà Phạm',
    phone: '0904445566',
    addressLine1: '24 Việt Hưng',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1491,
    districtName: 'Quận Long Biên',
    wardCode: '1A0914',
    wardName: 'Phường Việt Hưng',
    isDefault: true,
  },
  {
    accountKey: 'seller-1',
    recipientName: 'Mai Lê',
    phone: '0905556677',
    addressLine1: '72 An Khánh',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 3695,
    districtName: 'Thành Phố Thủ Đức',
    wardCode: '90768',
    wardName: 'Phường An Khánh',
    isDefault: true,
  },
  {
    accountKey: 'seller-2',
    recipientName: 'An Võ',
    phone: '0906667788',
    addressLine1: '12 Thượng Đình',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1493,
    districtName: 'Quận Thanh Xuân',
    wardCode: '1A0711',
    wardName: 'Phường Thượng Đình',
    isDefault: true,
  },
];

export const SEED_PICKUP_LOCATIONS: {
  shopIndex: number;
  contactName: string;
  phone: string;
  addressLine1: string;
  provinceId: number;
  provinceName: string;
  districtId: number;
  districtName: string;
  wardCode: string;
  wardName: string;
}[] = [
  {
    shopIndex: 0,
    contactName: 'Kho Second Story (Linh Nguyễn)',
    phone: '0909876541',
    addressLine1: '158 Đồng Khởi, Bến Nghé, Quận 1',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 1442,
    districtName: 'Quận 1',
    wardCode: '20101',
    wardName: 'Phường Bến Nghé',
  },
  {
    shopIndex: 1,
    contactName: 'Kho The Vintage Edit (Tuấn Trần)',
    phone: '0909876542',
    addressLine1: '88 Hai Bà Trưng, Bến Nghé, Quận 1',
    provinceId: 202,
    provinceName: 'Hồ Chí Minh',
    districtId: 1442,
    districtName: 'Quận 1',
    wardCode: '20101',
    wardName: 'Phường Bến Nghé',
  },
  {
    shopIndex: 2,
    contactName: 'Kho Little Wardrobe (Hà Phạm)',
    phone: '0909876543',
    addressLine1: '24 Tràng Tiền, Hoàn Kiếm',
    provinceId: 201,
    provinceName: 'Hà Nội',
    districtId: 1489,
    districtName: 'Quận Hoàn Kiếm',
    wardCode: '1A0206',
    wardName: 'Phường Hàng Bài',
  },
];
