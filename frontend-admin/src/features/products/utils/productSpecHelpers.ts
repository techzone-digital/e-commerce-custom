import { SpecFieldConfig } from '../config/productSpecConfig';

export function isSpecFieldVisible(
  fieldKey: string,
  isMalaiCategory: boolean,
  material: string,
  metalType = ''
): boolean {
  if (!isMalaiCategory) {
    if (fieldKey === 'goldPurity') return material === 'Gold';
    if (fieldKey === 'silverPurity') return material === 'Silver';
    return true;
  }
  if (fieldKey === 'goldPurity' || fieldKey === 'goldWeight') {
    return metalType === 'Gold' || metalType === 'Gold + Silver';
  }
  if (fieldKey === 'silverPurity' || fieldKey === 'silverWeight') {
    return metalType === 'Silver' || metalType === 'Gold + Silver';
  }
  return true;
}

export function hydrateSpecValues(
  fields: SpecFieldConfig[],
  specifications: Record<string, string>,
  material: string
): Record<string, string> {
  const nextSpecValues: Record<string, string> = {};
  for (const field of fields) {
    const val =
      specifications[field.label] ??
      (field.key === 'malaLength'
        ? specifications['Length']
        : field.key === 'metalType'
        ? specifications['Metal Component']
        : field.key === 'weight'
        ? specifications['Weight']
        : field.key === 'necklaceLength'
        ? specifications['Dimensions']
        : field.key === 'goldPurity' && material === 'Gold'
        ? specifications['Material/Purity'] ?? specifications['Purity']
        : field.key === 'silverPurity' && material === 'Silver'
        ? specifications['Material/Purity'] ?? specifications['Purity']
        : undefined);
    if (val) {
      nextSpecValues[field.key] = val;
    }
  }
  return nextSpecValues;
}

export function buildCleanedSpecifications({
  currentSpecFields,
  specValues,
  isMalaiCategory,
  material,
  existingSpecifications,
}: {
  currentSpecFields: SpecFieldConfig[];
  specValues: Record<string, string>;
  isMalaiCategory: boolean;
  material: string;
  existingSpecifications?: Record<string, string>;
}): Record<string, string> {
  const cleanedSpecs: Record<string, string> = {};
  if (existingSpecifications) {
    const handledLabels = new Set(currentSpecFields.map((f) => f.label));
    if (currentSpecFields.some((f) => f.key === 'malaLength')) {
      handledLabels.add('Length');
    }
    if (currentSpecFields.some((f) => f.key === 'metalType')) {
      handledLabels.add('Metal Component');
    }
    if (currentSpecFields.some((f) => f.key === 'weight')) {
      handledLabels.add('Weight');
    }
    if (currentSpecFields.some((f) => f.key === 'necklaceLength')) {
      handledLabels.add('Dimensions');
    }
    if (
      !isMalaiCategory &&
      currentSpecFields.some(
        (f) => f.key === 'goldPurity' || f.key === 'silverPurity'
      )
    ) {
      handledLabels.add('Material/Purity');
      handledLabels.add('Purity');
    }
    for (const [k, v] of Object.entries(existingSpecifications)) {
      if (!handledLabels.has(k) && v && v.trim()) {
        cleanedSpecs[k] = v.trim();
      }
    }
  }
  const metalType = specValues.metalType ?? '';
  for (const field of currentSpecFields) {
    if (!isSpecFieldVisible(field.key, isMalaiCategory, material, metalType)) {
      continue;
    }
    const val = (specValues[field.key] ?? '').trim();
    if (val) {
      cleanedSpecs[field.label] = val;
    }
  }
  return cleanedSpecs;
}

