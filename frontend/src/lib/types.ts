export type Role = 'ADMIN' | 'LEADER' | 'PILGRIM';

export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
};

export type Paged<T> = {
  data: T[];
  meta: PaginationMeta;
};

export type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  gender?: string | null;
  dateOfBirth?: string | null;
  passportNo: string | null;
  createdAt?: string;
};

export type Service = {
  id: number;
  name: string;
  description: string | null;
};

export type Package = {
  id: number;
  code: string;
  name: string;
  type: 'HAJJ' | 'UMRAH';
  price: number;
  departureDate: string;
  returnDate: string;
  totalSeats: number;
  isActive: boolean;
  leaderId: number | null;
  leader: Pick<User, 'id' | 'name'> | null;
  services?: Service[];
  bookedSeats: number;
  seatsLeft: number;
};

export type Payment = {
  id: number;
  receiptNo: string;
  bookingId: number;
  amount: number;
  method: 'CASH' | 'BANK' | 'MOBILE_BANKING';
  reference: string | null;
  paidAt: string;
};

export type Booking = {
  id: number;
  bookingNo: string;
  pilgrimId: number;
  packageId: number;
  discount: number;
  totalAmount: number;
  visaStatus:
    | 'NOT_APPLIED'
    | 'APPLIED'
    | 'APPROVED'
    | 'REJECTED';
  status: 'ACTIVE' | 'CANCELLED';
  createdAt: string;
  pilgrim: User;
  package: Package;
  payments: Payment[];
  paidAmount: number;
  dueAmount: number;
};

export type SessionUser = Pick<
  User,
  'id' | 'name' | 'email' | 'role'
>;

export type LoginInput = {
  email: string;
  password: string;
};

export type RegisterInput = LoginInput & {
  name: string;
  phone: string;
  gender?: 'MALE' | 'FEMALE';
  dateOfBirth?: string;
  passportNo?: string;
};

export type UserInput = RegisterInput & {
  role: 'LEADER' | 'PILGRIM';
};

export type UserUpdate = Partial<
  Pick<
    User,
    'name' | 'email' | 'phone' |
    'gender' | 'dateOfBirth' | 'passportNo'
  >
>;

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
};

export type ServiceInput = {
  name: string;
  description?: string;
};

export type ServiceUpdate = Partial<ServiceInput>;

export type PackageInput = {
  code: string;
  name: string;
  type: Package['type'];
  price: number;
  departureDate: string;
  returnDate: string;
  totalSeats: number;
  serviceIds: number[];
  leaderId?: number | null;
  isActive?: boolean;
};

export type PackageUpdate = Partial<PackageInput>;

export type BookingInput = {
  pilgrimId: number;
  packageId: number;
  discount?: number;
  advance?: number;
  method?: Payment['method'];
  reference?: string;
};

export type BookingUpdate = Partial<
  Pick<Booking, 'discount' | 'visaStatus' | 'status'>
>;

export type PaymentInput = {
  bookingId: number;
  amount: number;
  method: Payment['method'];
  reference?: string;
};

export type PaymentUpdate = Partial<
  Omit<PaymentInput, 'bookingId'>
>;

export type ItineraryItem = {
  id: number;
  packageId: number;
  dayNo: number;
  date: string;
  time: string;
  title: string;
  location: string;
  notes: string | null;
};

export type ItineraryInput = Omit<
  ItineraryItem,
  'id' | 'notes'
> & {
  notes?: string;
};

export type ItineraryUpdate = Partial<
  Omit<ItineraryInput, 'packageId'>
>;

export type Announcement = {
  id: number;
  packageId: number;
  authorId: number;
  title: string;
  message: string;
  createdAt: string;
  author?: Pick<User, 'id' | 'name'> | null;
};

export type AnnouncementInput = Pick<
  Announcement,
  'packageId' | 'title' | 'message'
>;

export type AnnouncementUpdate = Partial<
  Omit<AnnouncementInput, 'packageId'>
>;

export type AdminStats = {
  activeBookings: number;
  seatsLeft: number;
  collectedThisMonth: number;
  totalDue: number;
};

export type LeaderStats = {
  myGroups: number;
  pilgrims: number;
  visasApproved: number;
};
