import { Category } from '../types/category.types';
import { MOCK_PRODUCTS } from '../../products/data/mockProducts';

const getProductCount = (categoryId: string): number =>
  MOCK_PRODUCTS.filter((product) => product.categoryId === categoryId).length;

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-rings',
    name: 'Rings',
    slug: 'rings',
    description: 'Antique temple rings, gemstone bands, and customisable solitaire rings.',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-rings'),
    displayOrder: 1,
    status: 'active',
    createdAt: '2026-01-15',
  },
  {
    id: 'cat-chains',
    name: 'Chains',
    slug: 'chains',
    description: 'Lustrous rope-link, box, and temple-style gold and silver chains.',
    image:
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-chains'),
    displayOrder: 2,
    status: 'active',
    createdAt: '2026-01-20',
  },
  {
    id: 'cat-bangles',
    name: 'Bangles',
    slug: 'bangles',
    description: 'Traditional kadas, carved gold bangles, and sterling silver sets.',
    image:
      'https://images.unsplash.com/photo-1590179068383-b9c69aacebd3?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-bangles'),
    displayOrder: 3,
    status: 'active',
    createdAt: '2026-02-02',
  },
  {
    id: 'cat-malas',
    name: 'Malas',
    slug: 'malas',
    description: 'Sacred natural quartz crystal malas and spiritual adornments.',
    image:
      'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-malas'),
    displayOrder: 4,
    status: 'active',
    createdAt: '2026-02-14',
  },
  {
    id: 'cat-earrings',
    name: 'Earrings',
    slug: 'earrings',
    description: 'Handcrafted jhumkas, temple studs, and contemporary drop earrings.',
    image:
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-earrings'),
    displayOrder: 5,
    status: 'active',
    createdAt: '2026-03-01',
  },
  {
    id: 'cat-necklaces',
    name: 'Necklaces',
    slug: 'necklaces',
    description: 'Regal filigree chokers, layered haars, and heirloom necklaces.',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-necklaces'),
    displayOrder: 6,
    status: 'active',
    createdAt: '2026-03-10',
  },
  {
    id: 'cat-bracelets',
    name: 'Bracelets',
    slug: 'bracelets',
    description: 'Artisanal cuff bracelets, charm links, and everyday wristwear.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=200&q=80&auto=format&fit=crop',
    productCount: getProductCount('cat-bracelets'),
    displayOrder: 7,
    status: 'active',
    createdAt: '2026-03-15',
  },
];
