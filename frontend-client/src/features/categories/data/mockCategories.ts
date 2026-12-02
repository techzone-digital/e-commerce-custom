import { CategoryStatus } from '../../products/types/product.types';

export interface ClientCategory {
  id: string;
  name: string;
  description: string;
  image: string;
  to: string;
  status?: CategoryStatus;
}

export const MOCK_CATEGORIES: ClientCategory[] = [
  {
    id: 'cat-rings',
    name: 'Rings',
    description: 'Handcrafted temple & gemstone bands',
    image:
      'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-rings',
    status: 'active',
  },
  {
    id: 'cat-chains',
    name: 'Chains',
    description: 'Lustrous linked elegance',
    image:
      'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-chains',
    status: 'active',
  },
  {
    id: 'cat-bangles',
    name: 'Bangles',
    description: 'Traditional wrist adornments',
    image:
      'https://images.unsplash.com/photo-1590179068383-b9c69aacebd3?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-bangles',
    status: 'active',
  },
  {
    id: 'cat-malas',
    name: 'Malas',
    description: 'Sacred crystal garlands',
    image:
      'https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-malas',
    status: 'active',
  },
  {
    id: 'cat-earrings',
    name: 'Earrings',
    description: 'Artisanal jhumkas & drops',
    image:
      'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-earrings',
    status: 'active',
  },
  {
    id: 'cat-necklaces',
    name: 'Necklaces',
    description: 'Regal chokers & haars',
    image:
      'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-necklaces',
    status: 'active',
  },
  {
    id: 'cat-bracelets',
    name: 'Bracelets',
    description: 'Refined cuffs & charm links',
    image:
      'https://images.unsplash.com/photo-1617038220319-276d3cfab638?w=600&q=80&auto=format&fit=crop',
    to: '/shop?category=cat-bracelets',
    status: 'active',
  },
];

