export type CategoryStatus = 'active' | 'inactive';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  productCount: number;
  displayOrder: number;
  status: CategoryStatus;
  createdAt: string;
}

