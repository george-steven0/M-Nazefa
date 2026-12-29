import type { CountryCode } from "../phone";
import type { GetProp, UploadProps } from "antd";
import type { ApexOptions } from "apexcharts";
import type { TFunction } from "i18next";

export type translationType = {
  t: TFunction;
};

export type APIErrorProps = {
  data: {
    errorMessage?: string[];
    errorMessages?: string[];
    validationErrors?: string[];
    isSuccess?: boolean;
  };
};

export type APIResponse<T> = {
  data: T[];
  paginationHeader: {
    CurrentPage: number;
    totalPages: number;
    NumberOfItemsPerPage: number;
    totalItems: number;
  };
  isSuccess?: boolean;
  errorMessages?: string[];
};

export type SingleAPIResponse<T> = {
  data: T;
  isSuccess?: boolean;
  errorMessages?: string[];
};

export type APIParams = {
  page?: string | number;
  size?: string | number;
  id?: string | number;
  DescendingOrder?: string;
  search?: string;
};

export type GlobalSort = {
  field: string;
  order: "asc" | "desc";
};

export type APIError = {
  status: number;
  data?: {
    message?: string;
    errorMessages?: string[];
  };
};

export type ChartState = {
  series: ApexAxisChartSeries | ApexNonAxisChartSeries;
  options: ApexOptions;
};
export type FileType = Parameters<GetProp<UploadProps, "beforeUpload">>[0];

export type loginProps = {
  email: string;
  password: string;
};
export type loginResponseProps = {
  id?: string;
  token: string;
  email: string;
  fullName: string;
  rolesList: string[];
  userName: string;
};
export type employeeFormProps = {
  DateOfBirth: string;
  Email: string;
  Password: string;
  UserName: string;
  FirstName: string;
  Gender: string;
  LastName: string;
  PhoneNumber: string | number;
  Roles?: string[];
  Role?: string[];
  WorkId?: string;
  StartingDate: string;
  IdNumber: string | number;
  PostalCode?: string;
  Address: string;
  ImageFile: string | File;
  ImagePath: string | File;
  File: string | File;
  IsImageChanged: boolean;
};

export type deactivateEmployeeProps = {
  employeeId: string;
  isActive: boolean;
};

export type rolesProps = {
  id: string;
  name: string;
  description: string;
};
export type employeeResponseProps = {
  id: string;
  fullName: string;
  userName: string;
  roles: string[];
  imagePath: string | null;
};

export type singleEmployeeProps = {
  address: string;
  userName: string;
  dateOfBirth: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  id: string;
  idNumber: string;
  imagePath: string;
  ImageFile: string;
  phoneNumber: string;
  postalCode?: string;
  roles: string[];
  startingDate: string;
  workId: string;
};

type addressProps = {
  id?: string | number;
  cityId: string;
  AreaId: string;
  areaId?: string;
  street: string;
  apartment: string;
  floor: string | number;
  postalCode?: string;
  landmark: string;
  landMark?: string;
  fullDescription: string;
  notes?: string;
  cityName?: string;
  cityArName?: string;
  areaName?: string;
  areaArName?: string;
};
export type clientFormPropsType = {
  id?: number | string;
  /** Add only: the lead this customer was converted from */
  leadId?: number;
  firstName: string;
  name?: string;
  arName?: string;
  middleName: string;
  lastName: string;
  idNumber: string | number;
  phoneNumber?: string | number;
  customerTypeName?: string;
  noOfReservations?: string | number;
  lastReservationDate?: string;
  phoneNumbers: { id?: string | number; phoneNumber: string | number }[];
  email: string;
  /** True once the customer entered the 6-digit code sent to the email; reset when the email changes */
  isEmailVerified?: boolean;
  emailVerifiedAt?: string | null;
  generalNotes: string;
  isActive?: boolean;
  CustomeTypeId?: string | number;
  CustomerTypeId?: string | number;
  customerTypeId?: string | number;
  hasMembership?: boolean;
  isOld: boolean;
  /** Form only: the country whose code goes before the WhatsApp number */
  whatsAppCountry?: CountryCode;
  whatsAppNumber?: string | number;
  membershipId?: string | number;
  // memberShipNumber?: string;
  entryDate: string;
  hasAccount?: boolean;
  accountUserName?: string;
  customerAddresses: (addressProps & buildingProps)[];
  address?: (addressProps & buildingProps)[];
  customerFavourites: {
    favoriteList?:
      | {
          workerId: number | string | null;
          name?: string,
          arName?: string
        }[]
      | number[];
    notRecommendedWorkerList?:
      | {
          workerId: number | string | null;
          name?: string,
          arName?: string
        }[]
      | number[];
  };
  // favoriteList?:
  //   | {
  //       value: string | null;
  //     }[]
  //   | string[];
  // NotRecommendedWorkerList?:
  //   | {
  //       value: string | null;
  //     }[]
  //   | string[];
  // notRecommendedWorkerList?:
  //   | {
  //       value: string | null;
  //     }[]
  //   | string[];
};

export type customerAccountPropsType = {
  userId: string;
  customerId: number | string;
  userName: string;
  password: string;
};

export type buildingProps = {
  space: string;
  BuildingTypeId: string;
  buildingTypeId?: string;
  addressTypeId: string;
  state?: string;
  LandTypeId: string;
  landTypeId?: string;
  numberOfFloors?: string | number;
  noOfFloors?: string | number;
  numberOfWindows: string | number;
  numberOfKitchens: string | number;
  numberOfBedrooms: string | number;
  numberOfBathrooms: string | number;
  numberOfLivingRooms: string | number;
  numberOfReceptionrooms: string | number;
  hasPets: boolean;
  landLine: string;
  description?: string;
  // insects: string | boolean;
  // rodents: string | boolean;
  // tools: string;
  // materialWeight: string;
  // numberOfWorkers: string;
  // brideCleansUp: string | boolean;
  // duration?: string[];
  // visitStart: string;
  // visitEnd: string;
};

export type packageFormProps = {
  packageTypeId: string;
  Title: string;
  ArTitle: string;
  SubTitle: string;
  ArSubTitle: string;
  subTitlearSubTitle?: string;
  Description: string;
  IsPercentage: string;
  isPercentage: string;
  Discount: string;
  // WhatYouWillHaveOnIt: string;
  // WhatYouwouldntHaveOnIt: string;
  ToolIds: (string | number)[];
  SupplyIds: (string | number)[];
  MachineIds: (string | number)[];
  Rules: { value: string }[];
  Logo: string | File;
  // workingHours: string;
  NumberofRooms: string;
  NumberofWorkers: string;
  Price?: string;
  /** Offered to customers in the mobile application */
  ShowInApp?: boolean;
  /** Offered to staff in the dashboard reservation form */
  ShowInDashboard?: boolean;
  CleaningAreaDetails: {
    CleaningAreaId: string;
    ArName: string;
    Name: string;
    Description: string;
    CleaningAreaServiceIds?: (string | number)[];
  }[];
  cleaningAreaDetails?: {
    CleaningAreaId: string;
    ArName: string;
    Name: string;
    Description: string;
    CleaningAreaServiceIds?: (string | number)[];
  }[];
  ExtraServices: {
    Id?: string | number;
    ArName: string;
    Name: string;
    Price: string | number;
    numberOfWorkers: string | number;
    /** Tools / supplies / machines the extra service brings when booked */
    Tools?: extraToolLine[];
  }[];
  // TransportationFees: { Fee: string; CityId: string }[];
};

// this type for card only
export type packageCard = {
  packageTypeId: string;
  id: string | number;
  title: string;
  arTitle: string;
  subTitle: string;
  subTitlearSubTitle?: string;
  arSubTitle: string;
  description: string;
  IsPercentage: string;
  isPercentage: string;
  Discount: string;
  discount: string | number;
  packageTypeName?: string;
  packageTypeArName?: string;
  tools: packageToolItem[];
  supplies: packageToolItem[];
  machines: packageToolItem[];
  rules: string[];
  logo: string;
  isActive: boolean;
  // workingHours: string;
  numberofRooms: string;
  numberOfRooms?: string;
  numberofWorkers: string;
  numberOfWorkers?: string;
  price: string | number;
  CleaningAreaDetails: {
    CleaningAreaId: string;
    ArName: string;
    Name: string;
  }[];
  cleaningAreaDetails?: {
    id: string | number;
    cleaningAreaId: string;
    arName: string;
    name: string;
    description: string;
    cleaningAreaServices?: {
      id: string | number;
      name: string;
      arName: string;
    }[];
  }[];
  extraServices?: {
    arName: string;
    name: string;
    price: string | number;
    numberOfWorkers?: string | number;
    id?: string | number;
    tools?: extraToolLine[];
  }[];
  // transportationFees: { id?: string; fee: string; cityId: string }[];
  unitScenarios?: packageUnitScenarioProps[];
  showInApp?: boolean;
  showInDashboard?: boolean;
};

export type appointmentProps = {
  date: string;
  startTime: string;
  endTime: string;
};

export type reservationDiscountType = "None" | "Percentage" | "Fixed";

export type reservationFormProps = {
  customerId: string | number;
  customerAddressId: string | number | null;
  duration: string[];
  customerName?: string;
  insects: string | boolean;
  rodents: string | boolean;
  reservationDate: string;
  transportationFeesId: string | number | null;
  fee?: string | number | null;
  totalReservationAmount?: number;
  serviceTypeId?: string | number | null;
  /** Unit-details leaf chosen in the wizard (filters the packages) */
  unitScenarioId?: string | number | null;
  /** Tools / supplies / machines added on top of the packages */
  extraTools?: extraToolLine[];
  onSpot: boolean;
  /** Discount on the reservation total (admins only). "None" removes it. */
  discountType?: reservationDiscountType | null;
  /** 10 = 10% for Percentage, or EGP for Fixed */
  discountValue?: number | null;
  discountReason?: string | null;
  apartmentClosingPeriodId: string | number;
  generalComments: string;
  cityId?: string | null;
  areaId?: string | null;
  addReservationPackagesDtos?: {
    packageId: string | number;
    count: string | number;
    packageAmount: string | number;
    reservationPackageExtraServices?: {
      packageExtraServiceId: string | number;
    }[];
  }[];
  getTransportationFeesDetails?: {
    fee: number | string;
    cityId: string | null;
    areaId: string | null;
    id: string | number;
  };
} & clientFormPropsType &
  appointmentProps &
  buildingProps &
  extraServiceProps;

// Shape consumed by the Calendar page (react-big-calendar events).
export type calendarReservationProps = {
  id: string | number;
  customerName?: string;
  customerPhone?: string;
  customerAddress?: string;
  serviceType?: string;
  reservationDate: string; // ISO start date-time
  endDate?: string; // ISO end date-time (optional; defaults to +1h client-side)
  isConfirmed?: boolean;
  isActive?: boolean;
  /** Net paid (payments - refunds); returned to the wallet when cancelled */
  paidAmount?: number;
  /** Cancellation audit (empty for reservations cancelled before it was recorded) */
  cancelledAt?: string | null;
  cancelledByName?: string | null;
  cancelReason?: string | null;
};

export type reservationDetailsData = {
  id: number;
  reservationDate: string;
  /** Final price (after membership and reservation discount) */
  reservationAmount: number;
  discountType?: reservationDiscountType | null;
  discountValue?: number | null;
  discountAmount?: number;
  discountReason?: string | null;
  amountBeforeDiscount?: number;
  isActive?: boolean | null;
  /** Cancellation audit (empty for reservations cancelled before it was recorded) */
  cancelledAt?: string | null;
  cancelledByName?: string | null;
  cancelReason?: string | null;
  /** Set when a free reservation (amount 0) was confirmed by hand */
  manuallyConfirmedAt?: string | null;
  manuallyConfirmedByName?: string | null;
  serviceTypeId?: string | number | null;
  unitScenarioId?: number | null;
  /** Unit-details path the reservation was booked for, root first */
  unitAnswers?: unitAnswerProps[] | null;
  extraTools?: extraToolLine[];
  customerId: number;
  customerName: string;
  customerAddressId: number;
  customerAddressName: string;
  customerNationalId?: string;
  customerPhoneNumbers: {
    phoneNumber: string;
    id: number;
  }[];
  reservationWorkers: {
    workerId: number | string;
    workerName: string;
    workerArName: string;
  }[];
  // customer extra info
  firstName?: string;
  middleName?: string;
  lastName?: string;
  customerTypeName?: string;
  hasMembership?: boolean;
  // memberShipNumber?: string;
  whatsAppNumber?: string | number;
  isOld?: boolean;
  noOfReservations?: string | number;
  lastReservationDate?: string;
  generalNotes?: string;
  customerFavourites?: {
    favoriteList?: { workerId: number | string | null }[] | number[];
    notRecommendedWorkerList?:
      | { workerId: number | string | null }[]
      | number[];
  };
  idNumber?: string;
  phoneNumber?: string;
  email?: string;
  city?: string;
  area?: string;
  street?: string;
  apartment?: string;
  floor?: string;
  postalCode?: string;
  // address extra info
  landMark?: string;
  fullDescription?: string;
  notes?: string;
  numberOfKitchens?: string | number;
  numberOfBedrooms?: string | number;
  numberOfLivingRooms?: string | number;
  numberOfBathrooms?: string | number;
  numberOfReceptionrooms?: string | number;
  noOfFloors?: string | number;
  hasPets?: boolean;
  rodents: boolean;
  insects: boolean;
  generalComments: string;
  apartmentClosingPeriod: string;
  apartmentClosingPeriodId: number;
  space?: string;
  buildingType?: string;
  state?: string;
  landType?: string;
  numberOfWindows?: number;
  numberOfWorkers?: number;
  brideCleansUp?: boolean;
  visitDuration?: string;
  startTime?: string;
  endTime?: string;
  cityName?: string;
  areaName?: string;
  onSpot: boolean;
  isConfirmed : boolean;
  getPackageDtoList: {
    count: number;
    packageAmount: number;
    /** Package (after its discount) + extra services, as booked */
    totalAmount?: number | null;
    reservationPackageExtraServices: {
      id: number;
      service: string;
      arName?: string | null;
      price: number;
      numberOfWorkers?: number;
    }[];
    getPackageDto: {
      id: number;
      title: string;
      arTitle: string;
      subTitle: string;
      arSubTitle: string;
      description: string;
      tools: string;
      supplies: string;
      rules: string[] | null;
      discount: number;
      isPercentage: boolean;
      numberOfWorkers: number;
      numberOfRooms: number;
      price: number;
      packageTypeId: number;
      packageTypeName: string | null;
      packageTypeArName: string | null;
      termsAndConditions: string;
      logo: string;
      isActive: boolean;
      cleaningAreaDetails: {
        id: number;
        name: string;
        arName: string;
      }[];
      extraServices: {
        id: number;
        name: string;
        arName: string;
        price: number;
      }[];
    };
  }[];
  getTransportationFeesDetails?: {
    fee: number | string;
    cityId: string | null;
    areaId: string | null;
    id: string | number;
  };
};
export type workersFormProps = {
  id?: string;
  name: string;
  arName: string;
  phoneNumbers: string[];
  nationalId: string;
  isMale: boolean | string | undefined;
  isWorker?: boolean | string | undefined;
  /** اليومية: null/undefined means she is paid the default rate in the payroll settings */
  dailyRate?: number | null;
  /** كارت المرتب (فيزا): digits only */
  payrollCardNumber?: string | null;
};

/* ── Worker payroll (جدول القبض) ───────────────────────────────────────── */
export type payrollSettingsProps = {
  dailyRate: number;
  transportAllowancePerDay: number;
  modifiedDate?: string | null;
};

export type workerLeaveType = "Leave" | "SickLeave" | "Absence";
export type workerDutyType = "Supervision" | "OfficeCleaning";

export type workerPayrollDayProps = {
  date: string;
  dayName?: string | null;
  /** On a reservation or on duty — this is what pays */
  worked: boolean;
  reservationsCount: number;
  duty?: workerDutyType | null;
  leaveType?: workerLeaveType | null;
};

export type workerPayrollRowProps = {
  workerId: number;
  workerName?: string | null;
  /** كارت المرتب (فيزا) */
  payrollCardNumber?: string | null;
  dailyRate: number;
  hasOwnRate: boolean;
  days: workerPayrollDayProps[];
  daysWorked: number;
  totalSalary: number;
  bonus: number;
  deduction: number;
  transportAmount: number;
  hasOwnTransport: boolean;
  netSalary: number;
  notes?: string | null;
  leaveDays: number;
};

export type workerDutyDayProps = {
  date: string;
  dayName?: string | null;
  supervision: string[];
  officeCleaning: string[];
};

export type workerPayrollWeekProps = {
  weekStart: string;
  weekEnd: string;
  defaultDailyRate: number;
  transportAllowancePerDay: number;
  days: workerPayrollDayProps[];
  workers: workerPayrollRowProps[];
  duties: workerDutyDayProps[];
  workingWorkersCount: number;
  totalDaysWorked: number;
  totalSalaries: number;
  totalBonus: number;
  totalDeduction: number;
  totalTransport: number;
  totalNet: number;
  /** Workers per day, keyed by yyyy-MM-dd */
  workersPerDay: Record<string, number>;
};

export type saveWorkerWeeklyAdjustmentProps = {
  workerId: number;
  bonus: number;
  deduction: number;
  /** null lets the API work transport out from the days worked */
  transportAmount?: number | null;
  notes?: string | null;
};

export type saveWorkerPayrollWeekProps = {
  weekStart: string;
  workers: saveWorkerWeeklyAdjustmentProps[];
};

export type saveWorkerLeaveProps = {
  workerId: number;
  date: string;
  type?: workerLeaveType;
  notes?: string | null;
};

export type saveWorkerDailyDutyProps = {
  date: string;
  duty: workerDutyType;
  workerIds: number[];
  notes?: string | null;
};

export type assignWorkerFormProps = {
  workers:
    | {
        workerId: string | number;
      }[]
    | [];
};
export type holdReservationProps = {
  dateFrom: string;
  dateTo: string;
};

export type serviceFormProps = {
  /** Services list only: false = nothing to book from the dashboard */
  hasDashboardPackages?: boolean;
  id?: string | number | null;
  title?: string;
  arTitle?: string;
  description?: string;
  package?: string;
  isActive?:boolean
  isConfirmed?: boolean;
  reservationDate?: string;
  onSpot?: boolean;
  complaintsCount?: number;
  /** Net paid (payments - refunds); returned to the wallet when cancelled */
  paidAmount?: number;
  /** Cancellation audit (empty for reservations cancelled before it was recorded) */
  cancelledAt?: string | null;
  cancelledByName?: string | null;
  cancelReason?: string | null;
  extraServices?:
    | {
        extraServiceId: string | number;
      }[]
    | null;
  packages?: {
    packageId: string | number;
    packageName?: string;
    packageArName?: string;
  }[];
  reservationWorkers?: {
    workerId: string | number;
    workerName: string;
    workerArName: string;
  }[];
};

export type messagesProps = {
  title: string;
  message: string;
  customerIds: string[] | number[];
};

export type LoginProps = {
  email: string;
  password: string;
};

export type changePasswordForm = {
  employeeId: string;
  newPassword: string;
};

export type rolesFormProps = {
  id?: string;
  name: string;
  description?: string;
};
export type areaFormProps = {
  id?: string;
  cityId: string;
  name: string;
  arName: string;
};

export type seedersProps = {
  id?: string;
  name: string;
  arName: string;
};

export type leadFormProps = {
  id?: number;
  fullName: string;
  phoneNumber: string;
  cityId: number | null;
  areaId: number | null;
  generalNotes: string;
  /** التقسيمة: how the home is laid out */
  layoutNotes: string;
  isOldCustomer: boolean;
  /** true: wants to book, false: only asking */
  isReservation: boolean;
  /** YYYY-MM-DD */
  preferredDays: string[];
  /** Last level of the unit details questions (optional) */
  unitScenarioId: number | null;
  packageId: number | null;
};

export type leadProps = {
  id: number;
  fullName: string;
  phoneNumber: string;
  cityId: number;
  cityName?: string | null;
  cityArName?: string | null;
  areaId?: number | null;
  areaName?: string | null;
  areaArName?: string | null;
  generalNotes?: string | null;
  layoutNotes?: string | null;
  isOldCustomer: boolean;
  isReservation: boolean;
  preferredDays: string[];
  unitScenarioId?: number | null;
  unitAnswers?: unitAnswerProps[] | null;
  packageId?: number | null;
  packageTitle?: string | null;
  packageArTitle?: string | null;
  estimatedPrice?: number | null;
  isConverted: boolean;
  customerId?: number | null;
  convertedDate?: string | null;
  createdByName?: string | null;
  creationDate: string;
};

export type leadFilterProps = {
  page: number;
  size: number;
  search?: string;
  isConverted?: boolean;
  isOldCustomer?: boolean;
  isReservation?: boolean;
  cityId?: number;
  areaId?: number;
  unitScenarioId?: number;
  packageId?: number;
  /** User id of the employee who added the lead */
  createdBy?: string;
  /** Day the lead was added, YYYY-MM-DD */
  createdFrom?: string;
  createdTo?: string;
  /** Any of the lead's preferred days is in this range, YYYY-MM-DD */
  preferredFrom?: string;
  preferredTo?: string;
};

export type expensesItemProps = {
  id?: number | string;
  name: string;
  arName?: string | null;
  isActive?: boolean;
};

export type expenseProps = {
  id?: number | string;
  /** Day only, "YYYY-MM-DD" when sent */
  date: string;
  expensesItemId?: number;
  expensesItemName?: string | null;
  expensesItemArName?: string | null;
  description?: string | null;
  amount?: number;
  note?: string | null;
  createdBy?: string;
  createdByName?: string | null;
  responsibleBy?: string;
  responsibleByName?: string | null;
  creationDate?: string;
};

export type expenseFilterProps = {
  fromDate?: string;
  toDate?: string;
  expensesItemId?: number;
  responsibleBy?: string;
};

export type toolProps = {
  id?: number | string;
  name: string;
  arName?: string;
  type: string;
  isActive?: boolean;
};

// ── Unit details tree (category / sub category) ─────────────────────────────
export type unitScenarioProps = {
  id?: number;
  parentId?: number | null;
  serviceId?: number | null;
  serviceName?: string | null;
  serviceArName?: string | null;
  code?: string | null;
  name: string;
  arName?: string | null;
  question?: string | null;
  arQuestion?: string | null;
  sortOrder?: number;
  marksRodents?: boolean;
  marksInsects?: boolean;
  isActive?: boolean;
  isLeaf?: boolean;
  packagesCount?: number;
  path?: string;
  arPath?: string;
};

export type unitScenarioTreeNode = {
  id: number;
  serviceId?: number | null;
  code?: string | null;
  name: string;
  arName?: string | null;
  question?: string | null;
  arQuestion?: string | null;
  marksRodents?: boolean;
  marksInsects?: boolean;
  isLeaf: boolean;
  children: unitScenarioTreeNode[];
};

export type unitScenarioPackageProps = {
  packageId: number;
  title: string;
  arTitle?: string | null;
  /** Price the reservation should use (scenario price, else the package price) */
  price?: number | null;
  /** Price after the package's own discount */
  estimatedPrice?: number | null;
  isPriceCustomizable: boolean;
};

export type packageUnitScenarioProps = {
  unitScenarioId: number;
  name?: string;
  arName?: string | null;
  path?: string;
  arPath?: string;
  price?: number | null;
  isPriceCustomizable: boolean;
};

export type unitAnswerProps = {
  id: number;
  code?: string | null;
  name: string;
  arName?: string | null;
  question?: string | null;
  arQuestion?: string | null;
};

export type packageToolItem = {
  id: number | string;
  name: string;
  arName?: string;
  /** How many are needed whatever the crew size */
  quantity?: number;
  /** How many more are needed for each worker on the job */
  quantityPerWorker?: number;
};

/* ── Store requests (طلب مخزن) ─────────────────────────────────────────── */
export type storeRequestStatus = "Pending" | "Issued" | "Returned";

export type storeRequestItemProps = {
  toolId: number;
  toolName?: string | null;
  /** Tools | Supplies | Machines */
  toolType?: string | null;
  requiredQuantity: number;
  issuedQuantity: number;
  returnedQuantity: number;
  /** تلفيات */
  damagedQuantity: number;
  /** مفقودات */
  lostQuantity: number;
  notes?: string | null;
  /** The packages no longer ask for it, but it was handed out before */
  offList: boolean;
};

export type storeRequestProps = {
  reservationId: number;
  reservationDate: string;
  customerName?: string | null;
  serviceType?: string | null;
  extras?: string | null;
  workersCount: number;
  /** False means nothing has been recorded for this reservation yet */
  exists: boolean;
  receiverName?: string | null;
  status?: storeRequestStatus | null;
  customerKeepsTools: boolean;
  notes?: string | null;
  issuedAt?: string | null;
  supplies: storeRequestItemProps[];
  tools: storeRequestItemProps[];
  machines: storeRequestItemProps[];
  totalRequired: number;
  totalIssued: number;
  totalReturned: number;
  totalDamaged: number;
  totalLost: number;
};

export type storeDayRequestProps = {
  reservationId: number;
  reservationDate: string;
  time?: string | null;
  customerName?: string | null;
  serviceType?: string | null;
  extras?: string | null;
  workersCount: number;
  exists: boolean;
  status?: storeRequestStatus | null;
  receiverName?: string | null;
  customerKeepsTools: boolean;
  totalRequired: number;
  totalIssued: number;
  totalReturned: number;
  totalDamaged: number;
  totalLost: number;
  /** The booked packages carry no items, so there is nothing to hand out */
  hasNoToolsConfigured: boolean;
};

export type storeDayProps = {
  date: string;
  dayName?: string | null;
  requests: storeDayRequestProps[];
  reservationsCount: number;
  issuedCount: number;
  returnedCount: number;
  pendingCount: number;
  totalDamaged: number;
  totalLost: number;
  withoutToolsCount: number;
};

export type saveStoreRequestItemProps = {
  toolId: number;
  issuedQuantity: number;
  returnedQuantity: number;
  damagedQuantity: number;
  lostQuantity: number;
  notes?: string | null;
};

export type saveStoreRequestProps = {
  reservationId: number;
  receiverName?: string | null;
  status?: storeRequestStatus;
  customerKeepsTools: boolean;
  notes?: string | null;
  items: saveStoreRequestItemProps[];
};

export type cleaningAreaServiceProps = {
  id?: number | string;
  name: string;
  arName: string;
  active: boolean;
};

export type membershipFormProps = {
  id?: string;
  name: string;
  code: string;
  startDate: string;
  endDate: string;
  noOfVisits: string | number;
  percent: number;
};
export type transportationFeesProps = {
  id?: string | number;
  fee: string | number;
  cityId: string | number;
  areaId: string | number;
  name: string;
  arName: string;
  city?: {
    id: string | number;
    name: string;
    arName: string;
  };
  area?: {
    id: string | number;
    name: string;
    arName: string;
  };
};

export type extraServiceProps = {
  id: string;
  name: string;
  arName: string;
  price: string | number;
  numberOfWorkers?: string | number;
  tools?: extraToolLine[];
};

/**
 * A tool / supply / machine line: on a package extra service (quantity + per worker)
 * or added to a reservation while booking (quantity + price for the whole line).
 */
export type extraToolLine = {
  toolId: string | number;
  quantity: number;
  quantityPerWorker?: number;
  price?: number;
  name?: string;
  arName?: string;
  /** Tools / Supplies / Machines */
  type?: string;
};

export type customerAddressDDLProps = {
  id: string | number;
  name?: string;
  cityId?: string | number;
  areaId?: string | number;
  street?: string;
  apartment?: string;
  floor?: string | number;
  landMark?: string;
  fullDescription?: string;
  notes?: string;
  space?: string | number;
  numberOfKitchens?: string | number;
  numberOfBedrooms?: string | number;
  numberOfLivingRooms?: string | number;
  numberOfBathrooms?: string | number;
  numberOfReceptionrooms?: string | number;
  noOfFloors?: string | number;
  hasPets?: boolean;
  numberOfWindows?: string | number;
};

export type reservationCustomerDataProps = {
  id?: string | number;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  idNumber?: string | number;
  email?: string;
  phoneNumbers?: { id?: string | number; phoneNumber: string | number }[];
  generalNotes?: string;
  customerTypeName?: string;
  hasMembership?: boolean;
  memberShipNumber?: string;
  whatsAppNumber?: string | number;
  isOld?: boolean;
  noOfReservations?: string | number;
  lastReservationDate?: string;
  customerFavourites?: {
    favoriteList?: { workerId: number | string | null }[] | number[];
    notRecommendedWorkerList?:
      | { workerId: number | string | null }[]
      | number[];
  };
};

export type transportationFeesFormProps = {
  id?: string | number;
  fee: string | number;
  cityId: string | number;
  areaId: string | number;
  areaName?: string;
  areaArName?: string;
  cityName?: string;
  cityArName?: string;
};

export type mostRecentCustomersProps = {
  id: number;
  name: string;
  arName: string;
};

export type mostUsedPackage = {
  id: number;
  name: string;
  usageCount: number;
  usagePercent: number;
};

// Dashboard period filter: YYYY-MM-DD, both inclusive; omitted = all time
export type dashboardPeriodParams = {
  fromDate?: string;
  toDate?: string;
};

export type monthlyReservationsProps = {
  year: number;
  month: number; // 1-12
  reservationsCount: number;
  totalAmount: number;
};

export type topCustomerByAmountProps = {
  customerId: number;
  customerName?: string | null;
  totalAmount: number;
  reservationsCount: number;
};

// typeId null = customers without a type (shown as a note, not a slice)
export type customersByTypeProps = {
  typeId: number | null;
  name?: string | null;
  arName?: string | null;
  count: number;
};

export type dashboardSummaryProps = {
  fromDate?: string | null;
  toDate?: string | null;
  totalAmount: number;
  reservationsCount: number;
  customersCount: number;
};

export type complaintFormProps = {
  reservationId: string | number;
  comment: string;
  workerIds?: (string | number)[];
};

export type complaintWorkerProps = {
  workerId: string | number;
  workerName: string;
  workerArName: string;
};

export type complaintActionProps = {
  id: string | number;
  actionText: string;
  createdByName?: string | null;
  creationDate: string;
};

export type complaintActionFormProps = {
  complaintId: string | number;
  actionText: string;
  isResolved: boolean;
  excludedWorkerIds: number[];
};

export type complaintResponseProps = {
  id: string | number;
  reservationId: string | number;
  customerId?: string | number;
  customerName?: string;
  customerPhone?: string;
  comment: string;
  createdBy?: string;
  createdByName?: string;
  createdAt?: string;
  creationDate?: string;
  workers?: complaintWorkerProps[];
  isResolved?: boolean;
  actions?: complaintActionProps[];
};

export type feedbackFormProps = {
  reservationId: string | number;
  rate: number;
  comment: string;
};

export type feedbackResponseProps = {
  id: string | number;
  reservationId: string | number;
  customerName?: string;
  customerPhone?: string;
  rate: number;
  comment: string;
  createdBy?: string;
  createdByName?: string;
  creationDate?: string;
};

export type workerManagementFormProps = {
  startDate: string;
  endDate: string;
  workersNo: number;
  reserveWorkersNo?: number | null;
  notes?: string;
};

export type workerManagementResponseProps = {
  id: string | number;
  startDate?: string;
  endDate?: string;
  workersNo?: number;
  availableNoWorkers?: number;
  remainNoOfWorkers?: number;
  reserveNoOfWorkers?: number | null;
  remainReserveNoOfWorkers?: number | null;
  date?: string;
  notes?: string;
  creationDate?: string;
};

// Remain counts are derived by the API from the base counts minus what reservations
// already booked, so they are never sent on edit.
export type workerManagementEditProps = {
  id: string | number;
  availableNoWorkers: number;
  reserveNoOfWorkers?: number | null;
  notes?: string;
};

export type workerManagementGroupEditProps = {
  ids: (string | number)[];
  availableNoWorkers: number;
  reserveNoOfWorkers?: number | null;
  notes?: string;
};

export type workerManagementFilterParams = {
  from: string;
  to: string;
};

export type reservationPaymentsProps = {
  id?: number;
  reservationId: string | number;
  type: string;
  amount: number;
  operationDate: string;
  paymentMethod: string;
  note: string;
  /** Created automatically by the system (wallet auto-pay, refund on cancel): locked */
  isSystem?: boolean;
  modifiedByName?: string | null;
  modifiedAt?: string | null;
};

/* ── Customer wallet ─────────────────────────────────────────────────────── */
export type walletTransactionType =
  | "OpeningBalance"
  | "Deposit"
  | "ReservationPayment"
  | "Refund"
  | "CashBack"
  | "Deduct"
  | "PaymentCorrection";

export type walletTransactionProps = {
  id: number;
  customerId: number;
  reservationId?: number | null;
  reservationPaymentId?: number | null;
  type: walletTransactionType;
  amount: number;
  balanceAfter: number;
  transactionDate: string;
  description?: string | null;
  createdBy: string;
  createdByName?: string | null;
  creationDate: string;
};

export type customerWalletProps = {
  customerId: number;
  customerName?: string | null;
  balance: number;
  hasOpeningBalance: boolean;
  transactions: walletTransactionProps[];
};

/** Form for both "opening balance" and manual transactions (type is ignored for opening balance) */
export type walletTransactionFormProps = {
  customerId: string | number;
  type?: "Deposit" | "CashBack" | "Deduct";
  // Always entered positive; the backend stores Deduct as negative
  amount: number | null;
  transactionDate: string;
  description?: string;
};

/* ── Daily reservation report ─────────────────────────────────────────────
   The API returns section `items` and `reservations` as free-form rows, so
   every field is optional and unknown keys are tolerated: the report UI
   renders whichever fields are actually present. */
export type dailyReportItemProps = {
  id?: string | number;
  reservationId?: string | number;
  customerName?: string;
  customerPhoneNumber?: string;
  phoneNumber?: string;
  reservationDate?: string;
  time?: string;
  cityName?: string;
  areaName?: string;
  address?: string;
  packageName?: string;
  numberOfWorkers?: number;
  workers?: string;
  amount?: number;
  totalAmount?: number;
  paidAmount?: number;
  remainingAmount?: number;
  status?: string;
  isConfirmed?: boolean;
  onSpot?: boolean;
  notes?: string;
  [key: string]: unknown;
};

export type dailyReportSectionProps = {
  key: string;
  title: string;
  items: dailyReportItemProps[];
};

export type dailyReservationReportProps = {
  reportDate: string;
  dayName: string;
  generatedAt: string;
  totalReservations: number;
  contractCount: number;
  confirmedCount: number;
  onSpotCount: number;
  confirmedOnSpotCount?: number;
  totalWorkers: number;
  totalAmount: number;
  totalPaid: number;
  totalRemaining: number;
  totalDiscount?: number;
  sections: dailyReportSectionProps[];
  reservations: dailyReportItemProps[];
};

export type dailyReportFilterParams = {
  dateFilter?: string;
  searchKey?: string;
  status?: string;
  area?: string;
};

/* ── Daily collections report (تقرير التحصيلات) ───────────────────────── */
export type collectionStatus = "Paid" | "Partial" | "Unpaid" | "Free";

export type dailyCollectionPaymentProps = {
  id: number;
  type: "Pay" | "Refund";
  /** Signed: refunds are negative */
  amount: number;
  paymentMethod?: string | null;
  operationDate: string;
  note?: string | null;
  createdByName?: string | null;
};

export type dailyCollectionItemProps = {
  reservationId: number;
  reservationDate: string;
  customerId: number;
  customerName?: string | null;
  customerPhone?: string | null;
  onSpot?: boolean | null;
  isConfirmed?: boolean | null;
  totalAmount: number;
  /** Payments minus refunds */
  paidAmount: number;
  remainingAmount: number;
  paymentStatus: collectionStatus;
  payments: dailyCollectionPaymentProps[];
};

export type dailyCollectionsReportProps = {
  reportDate: string;
  dayName?: string | null;
  reservationsCount: number;
  totalAmount: number;
  totalPaid: number;
  totalRemaining: number;
  /** Whole day per status (before the status filter) */
  statusCounts: Partial<Record<collectionStatus, number>>;
  reservations: dailyCollectionItemProps[];
};

export type dailyCollectionsFilterParams = {
  dateFilter?: string;
  status?: collectionStatus;
  searchKey?: string;
};

/* ── Revenue report (تقرير الإيرادات) ─────────────────────────────────── */
export type revenueReservationProps = {
  /** الكود */
  reservationId: number;
  reservationDate: string;
  /** الساعة */
  time?: string | null;
  customerId: number;
  customerName?: string | null;
  /** نوع الخدمة */
  serviceType?: string | null;
  discountAmount: number;
  /** How the discount was entered: "3%" or "150"; null when there is none */
  discountLabel?: string | null;
  /** رسوم الخدمه */
  serviceFee: number;
  /** اضافه: extras other than dry clean */
  extras?: string | null;
  /** دراي كلين */
  dryClean?: string | null;
  /** عدد الوحدات */
  units: number;
  workers: string[];
  /** التحصيلات: paid in cash */
  collected: number;
  /** التحويلات: paid by bank or wallet */
  transferred: number;
  paid: number;
  remaining: number;
  notes?: string | null;
  /** عملاء التثبيت */
  isContract: boolean;
  /** Whoever registered the payments */
  collectors: string[];
};

export type revenueDayProps = {
  date: string;
  dayName?: string | null;
  regular: revenueReservationProps[];
  contract: revenueReservationProps[];
  reservationsCount: number;
  serviceFees: number;
  collected: number;
  transferred: number;
  paid: number;
  discount: number;
  remaining: number;
  collectors: string[];
};

export type revenueReportProps = {
  fromDate: string;
  toDate: string;
  /** Days in the range that actually have reservations */
  daysCount: number;
  reservationsCount: number;
  totalServiceFees: number;
  totalCollected: number;
  totalTransferred: number;
  totalPaid: number;
  totalDiscount: number;
  totalRemaining: number;
  days: revenueDayProps[];
};

export type revenueFilterParams = {
  fromDate?: string;
  toDate?: string;
  searchKey?: string;
};
