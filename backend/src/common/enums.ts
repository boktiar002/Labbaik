export { Role } from './enums/role.enum';

export enum PackageType {
  HAJJ = 'HAJJ',
  UMRAH = 'UMRAH',
}

export enum VisaStatus {
  NOT_APPLIED = 'NOT_APPLIED',
  APPLIED = 'APPLIED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum BookingStatus {
  ACTIVE = 'ACTIVE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentMethod {
  CASH = 'CASH',
  BANK = 'BANK',
  MOBILE_BANKING = 'MOBILE_BANKING',
}