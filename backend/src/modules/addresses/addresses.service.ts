import { AppError } from '../../utils/appError.js';
import { Address } from './addresses.model.js';
import {
  CreateAddressInput,
  IAddressDocument,
  UpdateAddressInput,
} from './addresses.types.js';

export const getUserAddresses = async (
  userId: string
): Promise<IAddressDocument[]> => {
  return Address.find({ userId }).sort({ isDefault: -1, createdAt: -1 });
};

export const getAddressById = async (
  userId: string,
  addressId: string
): Promise<IAddressDocument> => {
  const address = await Address.findOne({ _id: addressId, userId });
  if (!address) {
    throw new AppError('Address not found.', 404);
  }
  return address;
};

export const createAddress = async (
  userId: string,
  input: CreateAddressInput
): Promise<IAddressDocument> => {
  const existingCount = await Address.countDocuments({ userId });
  const shouldBeDefault = existingCount === 0 ? true : Boolean(input.isDefault);

  if (shouldBeDefault && existingCount > 0) {
    await Address.updateMany(
      { userId, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  const address = await Address.create({
    ...input,
    userId,
    isDefault: shouldBeDefault,
  });

  return address;
};

export const updateAddress = async (
  userId: string,
  addressId: string,
  input: UpdateAddressInput
): Promise<IAddressDocument> => {
  const existing = await Address.findOne({ _id: addressId, userId });
  if (!existing) {
    throw new AppError('Address not found.', 404);
  }

  if (input.isDefault === true && !existing.isDefault) {
    await Address.updateMany(
      { userId, _id: { $ne: addressId }, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  const { ...safeInput } = input;
  Object.assign(existing, safeInput);
  await existing.save();

  return existing;
};

export const deleteAddress = async (
  userId: string,
  addressId: string
): Promise<{ deletedId: string }> => {
  const deleted = await Address.findOneAndDelete({ _id: addressId, userId });
  if (!deleted) {
    throw new AppError('Address not found.', 404);
  }

  if (deleted.isDefault) {
    const nextDefault = await Address.findOne({ userId }).sort({
      updatedAt: -1,
    });
    if (nextDefault) {
      nextDefault.isDefault = true;
      await nextDefault.save();
    }
  }

  return { deletedId: addressId };
};

export const setDefaultAddress = async (
  userId: string,
  addressId: string
): Promise<IAddressDocument> => {
  const address = await Address.findOne({ _id: addressId, userId });
  if (!address) {
    throw new AppError('Address not found.', 404);
  }

  if (!address.isDefault) {
    await Address.updateMany(
      { userId, _id: { $ne: addressId }, isDefault: true },
      { $set: { isDefault: false } }
    );
    address.isDefault = true;
    await address.save();
  }

  return address;
};
