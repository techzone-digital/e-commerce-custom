import { Document, Types } from 'mongoose';

export type ProductMaterial = 'Gold' | 'Silver' | 'Spadika';
export type FulfilmentType = 'Ready to Ship' | 'Made to Order';
export type ProductStatus = 'active' | 'inactive' | 'draft';

export interface IProductImage {
  url: string;
  publicId: string;
}

export interface IProduct {
  name: string;
  slug: string;
  sku: string;
  description: string;
  categoryId: Types.ObjectId;
  material?: ProductMaterial;
  price: number;
  mrp?: number;
  images: IProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime: number | null;
  customisationAvailable: boolean;
  customisationDetails: string | null;
  status: ProductStatus;
  isNew: boolean;
  isFeatured: boolean;
  specifications: Record<string, string>;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProductDocument extends IProduct, Omit<Document, 'isNew'> {
  _id: Types.ObjectId;
}

export interface ProductResponse {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  categoryId: string;
  material?: ProductMaterial;
  price: number;
  mrp?: number;
  images: IProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity: number | null;
  productionTime: number | null;
  customisationAvailable: boolean;
  customisationDetails: string | null;
  status: ProductStatus;
  isNew: boolean;
  isFeatured: boolean;
  specifications: Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateProductDTO {
  name: string;
  slug?: string;
  description?: string;
  categoryId: string;
  material?: ProductMaterial;
  price: number;
  mrp?: number;
  images: IProductImage[];
  fulfilmentType: FulfilmentType;
  stockQuantity?: number | null;
  productionTime?: number | null;
  customisationAvailable?: boolean;
  customisationDetails?: string | null;
  status?: ProductStatus;
  isNew?: boolean;
  isFeatured?: boolean;
  specifications?: Record<string, string>;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedProductsResponse {
  products: ProductResponse[];
  pagination: ProductPagination;
}

export interface UpdateProductDTO {
  name?: string;
  slug?: string;
  sku?: string;
  description?: string;
  categoryId?: string;
  material?: ProductMaterial;
  price?: number;
  mrp?: number;
  images?: IProductImage[];
  fulfilmentType?: FulfilmentType;
  stockQuantity?: number | null;
  productionTime?: number | null;
  customisationAvailable?: boolean;
  customisationDetails?: string | null;
  status?: ProductStatus;
  isNew?: boolean;
  isFeatured?: boolean;
  specifications?: Record<string, string>;
}

export interface ProductPagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedProductsResponse {
  products: ProductResponse[];
  pagination: ProductPagination;
}
