export type CategoryStatus = 'active' | 'inactive';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  imagePublicId?: string;
  productCount: number;
  displayOrder: number;
  status: CategoryStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateCategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  status?: CategoryStatus;
}

export interface UpdateCategoryPayload {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  status?: CategoryStatus;
}

