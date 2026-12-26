import { ProductMaterial } from '../types/product.types';

export interface SpecFieldConfig {
  key: string;
  label: string;
  placeholder: string;
  type?: 'text' | 'select' | 'textarea' | 'number';
  options?: string[];
}

export const DEFAULT_SPEC_FIELDS: SpecFieldConfig[] = [
  { key: 'materialPurity', label: 'Material/Purity', placeholder: 'e.g., 22K Yellow Gold / 925 Silver' },
  { key: 'weight', label: 'Weight', placeholder: 'e.g., 15.0 grams' },
  { key: 'dimensions', label: 'Dimensions', placeholder: 'e.g., Standard' },
];

export const GOLD_PURITY_FIELD: SpecFieldConfig = {
  key: 'goldPurity',
  label: 'Gold Purity',
  placeholder: 'Select gold purity',
  type: 'select',
  options: ['9K (375)', '14K (585)', '18K (750)', '20K (833)', '22K (916)', '23K (958)', '24K (995)'],
};

export const SILVER_PURITY_FIELD: SpecFieldConfig = {
  key: 'silverPurity',
  label: 'Silver Purity',
  placeholder: 'Select silver purity',
  type: 'select',
  options: ['800', '835', '900', '925', '958', '970', '990', '999'],
};

const CLASP_TYPE_FIELD: SpecFieldConfig = {
  key: 'claspType',
  label: 'Clasp Type',
  placeholder: 'Select clasp type',
  type: 'select',
  options: ['Hook', 'Lobster Clasp', 'Spring Ring', 'S-Hook', 'Adjustable Dori', 'Other'],
};

export const MALAS_SPEC_FIELDS: SpecFieldConfig[] = [
  {
    key: 'beadType',
    label: 'Bead Type',
    placeholder: 'Select bead type',
    type: 'select',
    options: ['Spadika', 'Karungali', 'Rudraksha', 'Sandalwood', 'Other'],
  },
  {
    key: 'metalType',
    label: 'Metal Type',
    placeholder: 'Select metal type',
    type: 'select',
    options: ['None', 'Gold', 'Silver', 'Gold + Silver', 'Other'],
  },
  GOLD_PURITY_FIELD,
  {
    key: 'goldWeight',
    label: 'Gold Weight (grams)',
    placeholder: 'e.g., 5.2',
    type: 'number',
  },
  SILVER_PURITY_FIELD,
  {
    key: 'silverWeight',
    label: 'Silver Weight (grams)',
    placeholder: 'e.g., 12.5',
    type: 'number',
  },
  { key: 'beadSize', label: 'Bead Size', placeholder: 'e.g., 8mm' },
  { key: 'beadCount', label: 'Bead Count', placeholder: 'e.g., 108 beads' },
  { key: 'malaLength', label: 'Mala Length', placeholder: 'e.g., 42 inches' },
  { key: 'weight', label: 'Total Weight (grams)', placeholder: 'e.g., 35.0', type: 'number' },
  { key: 'pendantDetails', label: 'Pendant Details', placeholder: 'e.g., Gold-plated Om pendant' },
  {
    key: 'additionalDetails',
    label: 'Additional Details',
    placeholder: 'Any additional details about the mala...',
    type: 'textarea',
  },
];

export const CATEGORY_SPEC_FIELDS: Record<string, SpecFieldConfig[]> = {
  malas: MALAS_SPEC_FIELDS,
  malai: MALAS_SPEC_FIELDS,
  rings: [
    GOLD_PURITY_FIELD,
    SILVER_PURITY_FIELD,
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 8.2 grams' },
    { key: 'ringSize', label: 'Ring Size', placeholder: 'e.g., Size 14' },
    {
      key: 'finish',
      label: 'Finish',
      placeholder: 'Select finish',
      type: 'select',
      options: ['High Polish', 'Matte', 'Antique', 'Oxidized', 'Rhodium Plated', 'Other'],
    },
  ],
  chains: [
    GOLD_PURITY_FIELD,
    SILVER_PURITY_FIELD,
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 16.5 grams' },
    { key: 'chainLength', label: 'Chain Length', placeholder: 'e.g., 22 inches' },
    CLASP_TYPE_FIELD,
  ],
  bangles: [
    GOLD_PURITY_FIELD,
    SILVER_PURITY_FIELD,
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 24.2 grams' },
    { key: 'bangleSize', label: 'Bangle Size', placeholder: 'e.g., 2.6' },
    {
      key: 'closureType',
      label: 'Closure Type',
      placeholder: 'Select closure type',
      type: 'select',
      options: ['Slip-on', 'Screw', 'Hinged', 'Openable', 'Adjustable', 'Other'],
    },
  ],
  earrings: [
    GOLD_PURITY_FIELD,
    SILVER_PURITY_FIELD,
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 28.4 grams' },
    { key: 'dimensions', label: 'Dimensions', placeholder: 'e.g., 6.5 cm drop' },
    {
      key: 'backingClosureType',
      label: 'Backing / Closure Type',
      placeholder: 'Select backing / closure type',
      type: 'select',
      options: ['Push Back', 'Screw Back', 'Hoop / Click Closure', 'Fish Hook', 'Lever Back', 'Other'],
    },
  ],
  necklaces: [
    GOLD_PURITY_FIELD,
    SILVER_PURITY_FIELD,
    { key: 'weight', label: 'Weight', placeholder: 'e.g., 15.0 grams' },
    { key: 'necklaceLength', label: 'Necklace Length', placeholder: 'e.g., 18 inches' },
    CLASP_TYPE_FIELD,
  ],
  bracelets: DEFAULT_SPEC_FIELDS,
};

export const MATERIALS: ProductMaterial[] = ['Gold', 'Silver'];

