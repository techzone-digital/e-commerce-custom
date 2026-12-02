import { Document, Types } from 'mongoose';

export type CategoryStatus = 'active' | 'inactive';

export interface ICategory {
  name: string;
  slug: string;
  description: string;
  image: string;
  imagePublicId?: string;
  productCount: number;
  displayOrder: number;
  status: CategoryStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface ICategoryDocument extends ICategory, Document {
  _id: Types.ObjectId;
}

export interface CategoryResponse {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  imagePublicId?: string;
  productCount: number;
  displayOrder: number;
  status: CategoryStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCategoryDTO {
  name: string;
  slug?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  status?: CategoryStatus;
}

export interface UpdateCategoryDTO {
  name?: string;
  slug?: string;
  description?: string;
  image?: string;
  displayOrder?: number;
  status?: CategoryStatus;
}
