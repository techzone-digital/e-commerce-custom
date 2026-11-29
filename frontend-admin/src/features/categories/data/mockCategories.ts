import { Category } from '../types/category.types';

export const MOCK_CATEGORIES: Category[] = [
  {
    id: 'cat-1',
    name: 'Gold Jewellery',
    slug: 'gold-jewellery',
    description: 'Handcrafted 22K and 18K traditional and contemporary gold ornaments.',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=200&q=80&auto=format&fit=crop',
    productCount: 24,
    displayOrder: 1,
    status: 'active',
    createdAt: '2026-01-15',
  },
  {
    id: 'cat-2',
    name: 'Silver Jewellery',
    slug: 'silver-jewellery',
    description: '925 sterling silver pieces with antique oxidised and polished finishes.',
    image:
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=200&q=80&auto=format&fit=crop',
    productCount: 18,
    displayOrder: 2,
    status: 'active',
    createdAt: '2026-01-20',
  },
  {
    id: 'cat-3',
    name: 'Spadika Jewellery',
    slug: 'spadika-jewellery',
    description: 'Sacred natural quartz crystal malas and spiritual adornments.',
    image:
      'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=200&q=80&auto=format&fit=crop',
    productCount: 12,
    displayOrder: 3,
    status: 'active',
    createdAt: '2026-02-02',
  },
  {
    id: 'cat-4',
    name: 'Chains',
    slug: 'chains',
    description: 'Lustrous rope-link, box, and temple-style gold and silver chains.',
    image:
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=200&q=80&auto=format&fit=crop',
    productCount: 15,
    displayOrder: 4,
    status: 'active',
    createdAt: '2026-02-14',
  },
  {
    id: 'cat-5',
    name: 'Bangles',
    slug: 'bangles',
    description: 'Traditional kadas, carved gold bangles, and sterling silver sets.',
    image:
      'https://images.unsplash.com/photo-1590179068383-b9c69aacebd3?w=200&q=80&auto=format&fit=crop',
    productCount: 9,
    displayOrder: 5,
    status: 'inactive',
    createdAt: '2026-03-01',
  },
  {
    id: 'cat-6',
    name: 'Rings',
    slug: 'rings',
    description: 'Antique temple rings, gemstone bands, and customisable solitaire rings.',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=200&q=80&auto=format&fit=crop',
    productCount: 21,
    displayOrder: 6,
    status: 'active',
    createdAt: '2026-03-10',
  },
];

