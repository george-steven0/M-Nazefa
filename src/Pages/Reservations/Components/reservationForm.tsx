// import { useLocation } from "react-router-dom";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import Title from "../../../components/Common/Title/title";
import { useTranslation } from "react-i18next";
import type {
  APIErrorProps,
  reservationCustomerDataProps,
  reservationFormProps,
  unitScenarioTreeNode,
} from "../../../components/Utilities/Types/types";
import UnitScenarioWizard from "./unitScenarioWizard";
import { isReservationClosed } from "../../../components/Utilities/helper";
import { useGetUnitScenarioPackagesQuery } from "../../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import {
  Button,
  Checkbox,
  Collapse,
  DatePicker,
  Input,
  InputNumber,
  Select,
  Skeleton,
} from "antd";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";
import {
  useGetAllCustomerAddressesQuery,
  useGetAllCustomersDDLQuery,
  useGetAllPackagesListQuery,
  useGetAllTransportationFeesQuery,
  useGetApartmentClosingPeriodQuery,
  useGetAreasQuery,
  useGetCitiesQuery,
} from "../../../components/APIs/Seeders/SEEDERS_RTK_QUERY";
import { useGetCustomerByIdQuery } from "../../../components/APIs/ClientQuery/CLIENTS_QUERY";
import { useGetAllServicesQuery } from "../../../components/APIs/Services/SERVICES_QUERY";
import { skipToken } from "@reduxjs/toolkit/query";
import { useAppSelector } from "../../../components/APIs/store";
import { FaMinus, FaPlus } from "react-icons/fa";
import ExtraPackage from "./packageComponent";
import ExtraToolsPicker from "../../../components/Common/ExtraToolsPicker/extraToolsPicker";
import ReservationSummary from "./reservationSummary";
import TextArea from "antd/es/input/TextArea";
import {
  useAddReservationMutation,
  useGetHoldReservationQuery,
  useGetReservationByIdQuery,
  useUpdateReservationMutation,
} from "../../../components/APIs/Reservations/RESERVATION_QUERY";
import { toast } from "react-toastify";
import Astrisk from "../../../components/Common/Astrisk/astrisk";
import { useNavigate, useSearchParams } from "react-router-dom";
import { isAdmin, isSuperAdmin } from "../../../Utilities/utilities";

// const extraOptions = [
//   "EXTRA_BATHROOM",
//   "CLEAN_KITCHEN",
//   "BUYING_TOOLS",
//   "EXTRA_MATERIAL",
//   "EXTRA_WORKERS",
// ];

const ReservationForm = () => {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const reservatinId = searchParams.get("id") || null;
  const isEditMode = !!reservatinId;
  // Date passed from the calendar's "add new reservation" prompt
  const dateParam = searchParams.get("date");

  const [customerSearch,setCustomerSearch] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Grand total computed by the summary (packages + workers × transport fee)
  const [reservationTotal, setReservationTotal] = useState(0);

  // Only admins can give/change a discount (the API enforces it too)
  const canManageDiscount = isAdmin() || isSuperAdmin();

  const handleCustomerSearch = (value: string) => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
    debounceRef.current = setTimeout(() => {
      setCustomerSearch(value);
    }, 500);
  };

  // console.log(customerSearch);
  

  const {
    data: reservationDetails,
    isFetching: reservationDetailsIsFetching,
    isLoading: reservationDetailsLoading,
  } = useGetReservationByIdQuery(
    reservatinId ? { id: reservatinId } : skipToken,
  );

  // console.log(reservationDetails);

  const [addReservation, { isLoading: isAddReservationLoading }] =
    useAddReservationMutation();

  const [updateReservation, { isLoading: isEditReservationLoading }] =
    useUpdateReservationMutation();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<reservationFormProps>({
    defaultValues: {
      onSpot: false,
      discountType: "None",
      discountValue: null,
      discountReason: "",
      addReservationPackagesDtos: [
        {
          packageId: "",
          count: 1,
          packageAmount: "",
          reservationPackageExtraServices: [],
        },
      ],
    },
  });

  const customerId = watch("customerId");
  const discountType = watch("discountType");
  const hasDiscount = !!discountType && discountType !== "None";

  // all customers
  const {
    data: customers,
    isLoading: customersLoading,
    isFetching: customersIsFetching,
  } = useGetAllCustomersDDLQuery({SearchTerm:encodeURIComponent(customerSearch || '')});

  // all addresses of customer
  const {
    data: addresses,
    isLoading: addressesLoading,
    isFetching: addressesIsFetching,
  } = useGetAllCustomerAddressesQuery(
    customerId ? { id: customerId.toString() } : skipToken,
  );

  // customer by id
  const {
    data: customer,
    isLoading: customerLoading,
    isFetching: customerIsFetching,
  } = useGetCustomerByIdQuery(
    customerId ? { id: customerId.toString() } : skipToken,
  );

  // cities
  const {
    data: cities,
    isFetching: isCitiesFetching,
    isLoading: isCitiesLoading,
  } = useGetCitiesQuery({ filter: "true" });

  const cityId = watch("cityId");
  const areaId = watch("areaId");
  const customerAddressId = watch("customerAddressId");

  // const selectedAddress = addresses?.data?.find(
  //   (a) => a.id === customerAddressId,
  // );

  const selectedAddress = customer?.data?.address?.find(
    (a) => a.id === customerAddressId,
  );

  // console.log(selectedAddress);

  const customerData: reservationCustomerDataProps | undefined = customer?.data;

  const {
    // data: areas,
    currentData:newAreas,
    isFetching: isAreasFetching,
    isLoading: isAreasLoading,
  } = useGetAreasQuery(cityId ? { cityId, filter: "true" } : skipToken);

  
  // transportation fees
  const {
    data: transportationFees,
    isLoading: transportationFeesLoading,
    isFetching: transportationFeesIsFetching,
  } = useGetAllTransportationFeesQuery();

  // apartment closing period
  const {
    data: apartmentClosingPeriod,
    isLoading: apartmentClosingPeriodLoading,
    isFetching: apartmentClosingPeriodIsFetching,
  } = useGetApartmentClosingPeriodQuery();

  // global service filter for packages
  const [serviceTypeId, setServiceTypeId] = useState<
    string | number | null
  >(null);

  // all services (used as a global filter for packages)
  const {
    data: services,
    isLoading: servicesLoading,
    isFetching: servicesIsFetching,
  } = useGetAllServicesQuery();

  // Services with nothing to book are left out, except the selected one (editing an old reservation)
  const bookableServices = services?.data?.filter(
    (service) =>
      service.hasDashboardPackages !== false ||
      String(service.id) === String(serviceTypeId),
  );

  // all packages (filtered by the selected service when present)
  const {
    data: packages,
    isLoading: allPackagesLoading,
    isFetching: allPackagesIsFetching,
  } = useGetAllPackagesListQuery(
    serviceTypeId != null ? { serviceTypeId } : undefined,
  );

  // Unit details (wizard): the chosen leaf narrows the packages and sets their price rule
  const [unitScenario, setUnitScenario] = useState<unitScenarioTreeNode | null>(
    null,
  );
  const {
    data: scenarioPackages,
    isLoading: scenarioPackagesLoading,
    isFetching: scenarioPackagesIsFetching,
  } = useGetUnitScenarioPackagesQuery(
    unitScenario
      ? { unitScenarioId: unitScenario.id, serviceId: serviceTypeId }
      : skipToken,
  );
  const packagesLoading =
    allPackagesLoading || (!!unitScenario && scenarioPackagesLoading);
  const packagesIsFetching =
    allPackagesIsFetching || (!!unitScenario && scenarioPackagesIsFetching);

  const packageOptions: { value: string | number; label: string }[] = unitScenario
    ? (scenarioPackages?.data ?? []).map((pkg) => ({
        value: pkg.packageId,
        label: (lang === "en" ? pkg.title : pkg.arTitle || pkg.title) ?? "",
      }))
    : (packages?.data ?? []).map((pkg) => ({
        value: pkg.id ?? "",
        label: lang === "en" ? pkg.name : pkg.arName,
      }));

  const scenarioPackageOf = (packageId: string | number | undefined) =>
    unitScenario
      ? scenarioPackages?.data?.find(
          (pkg) => String(pkg.packageId) === String(packageId),
        )
      : undefined;

  // console.log(serviceTypeId);
  

  // Get availiable Reservation appointemtns

  const {
    data: holdReservation,
    isLoading: holdReservationLoading,
    isFetching: holdReservationIsFetching,
  } = useGetHoldReservationQuery();

  // console.log(holdReservation?.data[0]);

  const {
    fields: packagesFields,
    append: packagesAppend,
    remove: packagesRemove,
  } = useFieldArray({
    name: "addReservationPackagesDtos",
    control,
    rules: {
      required: {
        value: true,
        message: t("REQUIRED"),
      },
    },
  });

  const handlePackageAppend = () => {
    packagesAppend({
      packageId: "",
      count: "",
      packageAmount: "",
      reservationPackageExtraServices: [],
    });
  };

  const handlePackageRemove = (index: number) => {
    packagesRemove(index);
  };

  // A row's extra services and amount belong to the package that was selected
  // when they were filled in. Wipe them when the package changes, otherwise the
  // old package's extras stay in the form state and are submitted next to the
  // new package's own.
  const handlePackageChange = (index: number) => {
    setValue(
      `addReservationPackagesDtos.${index}.reservationPackageExtraServices`,
      [],
    );
    setValue(`addReservationPackagesDtos.${index}.packageAmount`, "");
  };

  // The package list is filtered by the unit type, so once it changes the
  // selected packages (and everything attached to them) no longer apply.
  const handleServiceTypeChange = (value?: string | number | null) => {
    setServiceTypeId(value ?? null);
    clearSelectedPackages();
  };

  const clearSelectedPackages = () => {
    packagesFields.forEach((_, index) => {
      setValue(`addReservationPackagesDtos.${index}.packageId`, "");
      handlePackageChange(index);
    });
  };

  // Answers changed: the packages (and prices) picked for the old answers no longer apply.
  // The first call in edit mode just restores the stored answers, so the booked packages stay.
  const unitRestored = useRef(false);
  const handleUnitScenarioChange = (leaf: unitScenarioTreeNode | null) => {
    const isRestore =
      isEditMode &&
      !unitRestored.current &&
      leaf?.id === reservationDetails?.data?.unitScenarioId;
    if (leaf) unitRestored.current = true;
    if (leaf?.id === unitScenario?.id) return;
    setUnitScenario(leaf);
    if (!isRestore) clearSelectedPackages();
    if (leaf?.marksRodents) setValue("rodents", "true");
    if (leaf?.marksInsects) setValue("insects", "true");
  };
  // console.log(packages);

  // const [selectedRadio, setSelectedRadio] = useState(0);

  // Populate personal info from customer lookup (add mode & when customer changes)
  useEffect(() => {
    if (customer) {
      // console.log(customer);

      setValue("firstName", customer.data?.firstName || t("NA"));
      setValue("middleName", customer.data?.middleName || t("NA"));
      setValue("lastName", customer.data?.lastName || t("NA"));
      setValue("idNumber", customer.data?.idNumber || t("NA"));
      setValue(
        "phoneNumber",
        customer.data?.phoneNumbers[0]?.phoneNumber || t("NA"),
      );
      setValue("email", customer.data?.email || t("NA"));
    }
  }, [customer, setValue, t]);

  // Populate form with existing reservation data in edit mode
  useEffect(() => {
    if (isEditMode && reservationDetails?.data) {
      const d = reservationDetails.data;

      reset({
        customerId: d.customerId,
        customerAddressId: d.customerAddressId,
        // Read the stored value as local wall-clock (ignore the trailing "Z")
        // so the picked date/time round-trips without a UTC shift.
        reservationDate: d.reservationDate
          ? dayjs(d.reservationDate.replace("Z", ""))
          : "",
        insects: d.insects ? "true" : "false",
        rodents: d.rodents ? "true" : "false",
        apartmentClosingPeriodId: d.apartmentClosingPeriodId,
        generalComments: d.generalComments || "",
        onSpot: d.onSpot ?? true,
        addReservationPackagesDtos: d.getPackageDtoList?.map((pkg) => ({
          packageId: pkg.getPackageDto?.id,
          count: pkg.count || 1,
          packageAmount: pkg.packageAmount || pkg.getPackageDto?.price || "",
          reservationPackageExtraServices:
            pkg.reservationPackageExtraServices?.map((es) => ({
              packageExtraServiceId: es.id,
            })) || [],
        })) || [
          {
            packageId: "",
            count: 1,
            packageAmount: "",
            reservationPackageExtraServices: [],
          },
        ],
        areaId: d?.getTransportationFeesDetails?.areaId || "",
        cityId: d?.getTransportationFeesDetails?.cityId || "",
        fee: d?.getTransportationFeesDetails?.fee || "",
        transportationFeesId: d?.getTransportationFeesDetails?.id || "",
        discountType: d.discountType ?? "None",
        discountValue: d.discountValue ?? null,
        discountReason: d.discountReason ?? "",
        extraTools: d.extraTools ?? [],
      } as unknown as reservationFormProps);

      // Pre-select the service unit type so it displays (and filters the
      // packages correctly) in edit mode.
      setServiceTypeId(
        d.serviceTypeId ??
          d.getPackageDtoList?.[0]?.getPackageDto?.packageTypeId ??
          null,
      );
    }
  }, [isEditMode, reservationDetails, reset, setServiceTypeId]);

  // Prefill the reservation date when arriving from the calendar (add mode)
  useEffect(() => {
    if (!isEditMode && dateParam) {
      setValue(
        "reservationDate",
        dayjs(dateParam) as unknown as reservationFormProps["reservationDate"],
      );
    }
  }, [isEditMode, dateParam, setValue]);

  // The area the reservation was booked with keeps its booked fee (the API does the same)
  const bookedFee = reservationDetails?.data?.getTransportationFeesDetails;
  const bookedOrCurrentFee = (fee: {
    id?: string | number;
    fee: string | number;
  }) =>
    isEditMode && bookedFee && String(bookedFee.id) === String(fee.id)
      ? bookedFee.fee
      : fee.fee;

  const handleSubmitForm = async (data: reservationFormProps) => {
    const formattedData = {
      ...data,
      reservationDate: dayjs(data?.reservationDate).format(
        "YYYY-MM-DDTHH:mm:ss[Z]",
      ),
      addReservationPackagesDtos: data?.addReservationPackagesDtos?.map(
        (item) => ({
          ...item,
          count: 1,
          reservationPackageExtraServices:
            item?.reservationPackageExtraServices?.filter(
              (extraService) => extraService?.packageExtraServiceId,
            ),
        }),
      ),
      insects: data?.insects === "true",
      rodents: data?.rodents === "true",
      totalReservationAmount: reservationTotal,
      serviceTypeId: serviceTypeId,
      unitScenarioId: unitScenario?.id ?? null,
      // Always sent: on edit the list replaces what the reservation had (empty = none)
      extraTools: (data.extraTools ?? []).map((line) => ({
        toolId: line.toolId,
        quantity: line.quantity || 1,
        price: line.price ?? 0,
      })),
      // Admins send the discount ("None" removes it); others send nothing so the
      // backend keeps whatever discount the reservation already has.
      discountType: canManageDiscount ? (data.discountType ?? "None") : null,
      discountValue:
        canManageDiscount && hasDiscount ? Number(data.discountValue) : null,
      discountReason:
        canManageDiscount && hasDiscount ? data.discountReason || null : null,
    };

    // console.log(formattedData);

    try {
      if (isEditMode) {
        await updateReservation({
          ...formattedData,
          id: reservatinId!,
        } as reservationFormProps).unwrap();
        toast.success(t("RESERVATION_UPDATED_SUCCESS"));
      } else {
        await addReservation(formattedData).unwrap();
        toast.success(t("RESERVATION_ADDED_SUCCESS"));
      }
      navigate("/reservations");
      reset();
    } catch (error) {
      const err = error as APIErrorProps;
      err?.data?.errorMessages?.forEach((message) => {
        toast.error(message);
      });
    }
  };

  // const ex = useWatch({name: 'addReservationPackagesDtos',control:control})

  // console.log(ex)

  return (
    <main className="px-6">
      <header className="mb-4">
        <Title
          title={isEditMode ? t("EDIT_RESERVATION") : t("ADD_RESERVATION")}
          subTitle
        />
      </header>

      {reservationDetailsIsFetching || reservationDetailsLoading ? (
        <Skeleton active paragraph={{ rows: 16 }} />
      ) : isEditMode && isReservationClosed(reservationDetails?.data) ? (
        // Reached by a link: the edit buttons are disabled for it
        <p className="mt-4 text-lg text-mainRed">{t("DONE_CANNOT_EDIT")}</p>
      ) : (
        <section className="mt-4 form-container">
          <form onSubmit={handleSubmit(handleSubmitForm)} noValidate>
            <div className="flex flex-col gap-15 [&>section]:grid [&>section]:grid-cols-1 [&>section]:md:grid-cols-2 [&>section]:lg:grid-cols-3 [&>section]:gap-5 [&>section>div>label]:block [&>section>div>label]:mb-1 [&>section>div>label]:capitalize [&>section>div>label]:font-medium [&>section>div>input]:border-[#C4C4C4] [&>section>div>select]:border-[#C4C4C4] [&>section>div>input]:py-2 [&>section>div>select]:py-2 [&>section>div>p]:mt-1 [&>section>div>p]:text-xs [&>section>div>p]:text-mainRed">
              <section className="customer-selection-wrapper ">
                <div className="col-span-2 lg:col-span-1 text-xl text-[#1D1B1B]">
                  <label className="font-semibold">
                    {t("SELECT_CUSTOMER")}
                    <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name="customerId"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        loading={customersLoading || customersIsFetching}
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        status={errors?.customerId ? "error" : ""}
                        // defaultValue="male"
                        placeholder="Select Customer"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e);
                          setValue("customerAddressId", null);
                          setCustomerSearch('')
                          //   handleChange(e);
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={false}
                        onSearch={handleCustomerSearch}
                        options={customers?.data?.map((customer) => ({
                          value: customer.id,
                          label: customer.name,
                        }))}
                      />
                    )}
                  />

                  {errors?.customerId ? (
                    <p className="font-light">{errors?.customerId?.message}</p>
                  ) : null}
                </div>

                <div className="col-span-2 lg:col-span-1 text-xl text-[#1D1B1B]">
                  <label className="font-semibold">
                    {t("SELECT_ADDRESS")}
                    <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name="customerAddressId"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        disabled={
                          !customerId ||
                          customerLoading ||
                          customerIsFetching ||
                          addressesLoading ||
                          addressesIsFetching
                        }
                        loading={addressesLoading || addressesIsFetching}
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        status={errors?.customerAddressId ? "error" : ""}
                        // defaultValue="male"
                        placeholder="Select Address"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e);
                          //   handleChange(e);
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={addresses?.data?.map((address) => ({
                          value: address.id,
                          label: address.name || "---",
                        }))}
                      />
                    )}
                  />

                  {errors?.customerAddressId ? (
                    <p className="font-light">
                      {errors?.customerAddressId?.message}
                    </p>
                  ) : null}
                </div>

                <div className="onSpot-flag">
                  <div className="flex flex-col w-fit items-start gap-2 capitalize">
                    <label className="cursor-pointer w-fit" htmlFor="onSpot">
                      {t("ON_SPOT")}
                    </label>

                    <Controller
                      control={control}
                      name={`onSpot`}
                      render={({ field }) => (
                        <Checkbox
                          id="onSpot"
                          checked={!!field?.value}
                          {...field}
                          className="h-auto scale-150"
                          defaultChecked={true}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      )}
                    />
                  </div>
                </div>
              </section>

              <section className="personal-info-section ">
                <div className="personal-title capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("PERSONAL_INFO")}
                </div>

                <div>
                  <label>{t("FIRST_NAME")}</label>
                  <Controller
                    control={control}
                    name="firstName"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter first name"
                        className="placeholder:capitalize"
                        status={errors?.firstName ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.firstName ? (
                    <p>{errors?.firstName?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>{t("MIDDLE_NAME")}</label>
                  <Controller
                    control={control}
                    name="middleName"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter middle name"
                        className="placeholder:capitalize"
                        status={errors?.middleName ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.middleName ? (
                    <p>{errors?.middleName?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>{t("LAST_NAME")}</label>
                  <Controller
                    control={control}
                    name="lastName"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter last name"
                        className="placeholder:capitalize"
                        status={errors?.lastName ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.lastName ? <p>{errors?.lastName?.message}</p> : null}
                </div>

                <div>
                  <label>{t("ID_NUMBER")}</label>
                  <Controller
                    control={control}
                    name="idNumber"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter id number"
                        className="placeholder:capitalize"
                        status={errors?.idNumber ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.idNumber ? <p>{errors?.idNumber?.message}</p> : null}
                </div>

                <div>
                  <label>{t("PHONE_NUMBER")}</label>
                  <Controller
                    control={control}
                    name="phoneNumber"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter phone number"
                        className="placeholder:capitalize"
                        status={errors?.phoneNumber ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.phoneNumber ? (
                    <p>{errors?.phoneNumber?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>{t("EMAIL")}</label>
                  <Controller
                    control={control}
                    name="email"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder="Enter email"
                        className="placeholder:capitalize"
                        status={errors?.email ? "error" : ""}
                        readOnly
                        disabled={
                          !customerId || customerLoading || customerIsFetching
                        }
                      />
                    )}
                  />

                  {errors?.email ? <p>{errors?.email?.message}</p> : null}
                </div>

                <div>
                  <label>{t("GENERAL_NOTES")}</label>
                  <Input.TextArea
                    autoSize={{ minRows: 1, maxRows: 6 }}
                    variant="filled"
                    value={customerData?.generalNotes || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("CUSTOMER_TYPE")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.customerTypeName || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("HAS_MEMBERSHIP")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.hasMembership ? t("YES") : t("NO")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                {/* <div>
                <label>{t("MEMBERSHIP")}</label>
                <Input
                  variant="filled"
                  value={
                    customerData?.membership
                      ? JSON.stringify(customerData.membership)
                      : t("NA")
                  }
                  readOnly
                  disabled={
                    !customerId ||
                    customerLoading ||
                    customerIsFetching ||
                    !selectedAddress ||
                    !selectedAddress
                  }
                  className="placeholder:capitalize"
                />
              </div> */}
                {/* <div>
                  <label>{t("MEMBERSHIP_NUMBER")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.memberShipNumber || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div> */}
                <div>
                  <label>{t("WHATS_APP_NUMBER")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.whatsAppNumber || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("OLD_CUSTOMER")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.isOld ? t("YES") : t("NO")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_RESERVATIONS")}</label>
                  <Input
                    variant="filled"
                    value={customerData?.noOfReservations?.toString() || "0"}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("LAST_RESERVATION_DATE")}</label>
                  <Input
                    variant="filled"
                    value={
                      customerData?.lastReservationDate
                        ? dayjs(customerData?.lastReservationDate).format(
                            "DD/MM/YYYY",
                          )
                        : t("NA")
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                {/* <div>
                <label>{t("CUSTOMER_FAVOURITES")}</label>
                <Input
                  variant="filled"
                  value={`${customerData?.customerFavourites?.favoriteList?.length || 0} Fav / ${customerData?.customerFavourites?.notRecommendedWorkerList?.length || 0} Not Rec`}
                  readOnly
                  disabled={
                    !customerId ||
                    customerLoading ||
                    customerIsFetching ||
                    !selectedAddress ||
                    !selectedAddress
                  }
                  className="placeholder:capitalize"
                />
              </div>

              <div>
                <label>{t("CUSTOMER_FAVOURITES")}</label>
                <Input
                  variant="filled"
                  value={`${customerData?.customerFavourites?.favoriteList?.length || 0} Fav / ${customerData?.customerFavourites?.notRecommendedWorkerList?.length || 0} Not Rec`}
                  readOnly
                  disabled={
                    !customerId ||
                    customerLoading ||
                    customerIsFetching ||
                    !selectedAddress ||
                    !selectedAddress
                  }
                  className="placeholder:capitalize"
                />
              </div> */}
              </section>

              <section className="address-details-section">
                <div className="address-details-title capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("SELECTED_ADDRESS_DETAILS")}
                </div>
                <div>
                  <label>{t("CITY")}</label>
                  <Input
                    variant="filled"
                    value={
                      lang === "en"
                        ? selectedAddress?.cityName?.toString()
                        : selectedAddress?.cityArName || t("NA")
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("AREA")}</label>
                  <Input
                    variant="filled"
                    value={
                      lang === "en"
                        ? selectedAddress?.areaName?.toString()
                        : selectedAddress?.areaArName || t("NA")
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("STREET")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.street || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("APARTMENT")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.apartment || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("FLOOR")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.floor?.toString() || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("LANDMARK")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.landMark || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("DESCRIPTION")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.fullDescription || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NOTES")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.notes || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("SPACE")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.space || t("NA")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_KITCHENS")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.numberOfKitchens?.toString() || "0"}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_BEDROOMS")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.numberOfBedrooms?.toString() || "0"}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_LIVINGROOMS")}</label>
                  <Input
                    variant="filled"
                    value={
                      selectedAddress?.numberOfLivingRooms?.toString() || "0"
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_BATHROOMS")}</label>
                  <Input
                    variant="filled"
                    value={
                      selectedAddress?.numberOfBathrooms?.toString() || "0"
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_RECIPTIONROOMS")}</label>
                  <Input
                    variant="filled"
                    value={
                      selectedAddress?.numberOfReceptionrooms?.toString() || "0"
                    }
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_FLOORS")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.noOfFloors?.toString() || "0"}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("NUMBER_OF_WINDOWS")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.numberOfWindows?.toString() || "0"}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
                <div>
                  <label>{t("PETS")}</label>
                  <Input
                    variant="filled"
                    value={selectedAddress?.hasPets ? t("YES") : t("NO")}
                    readOnly
                    disabled={
                      !customerId ||
                      customerLoading ||
                      customerIsFetching ||
                      !selectedAddress ||
                      !selectedAddress
                    }
                    className="placeholder:capitalize"
                  />
                </div>
              </section>

              <section className="reservation-details-wrapper">
                <div className="reservation-details-title capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("CUSTOMER_RESERVATION_DETAILS")}
                </div>

                {/* Reservation Date */}
                <div>
                  <label>
                    {t("RESERVATION_DATE")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name="reservationDate"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <DatePicker
                        {...field}
                        className="w-full p-2 border-[#C4C4C4] border rounded-md"
                        variant="filled"
                        placeholder="Select reservation date"
                        status={errors?.reservationDate ? "error" : ""}
                        showTime
                        disabled={
                          holdReservationLoading || holdReservationIsFetching
                        }
                        disabledDate={(current) => {
                          const allowedStartDate =
                            holdReservation?.data[0]?.dateFrom;
                          const allowedEndDate =
                            holdReservation?.data[0]?.dateTo;
                          return (
                            (current &&
                              current.isBefore(
                                dayjs(allowedStartDate).startOf("day"),
                              )) ||
                            (current &&
                              current.isAfter(
                                dayjs(allowedEndDate).endOf("day"),
                              ))
                          );
                        }}
                      />
                    )}
                  />

                  {errors?.reservationDate ? (
                    <p>{errors?.reservationDate?.message}</p>
                  ) : null}
                </div>

                {/* INSECTS */}
                <div>
                  <label>
                    {t("INSECTS")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name={`insects`}
                    rules={{
                      required: { value: true, message: t("REQUIRED") },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                        placeholder="Insects?"
                        variant="filled"
                        status={errors?.insects ? "error" : ""}
                        options={[
                          { value: "true", label: "Yes" },
                          { value: "false", label: "No" },
                        ]}
                      />
                    )}
                  />
                  {errors?.insects && <p>{errors.insects.message}</p>}
                </div>

                {/* RODENTS */}
                <div>
                  <label>
                    {t("RODENTS")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name={`rodents`}
                    rules={{
                      required: { value: true, message: t("REQUIRED") },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                        placeholder="Rodents?"
                        variant="filled"
                        status={errors?.rodents ? "error" : ""}
                        options={[
                          { value: "true", label: "Yes" },
                          { value: "false", label: "No" },
                        ]}
                      />
                    )}
                  />
                  {errors?.rodents && <p>{errors.rodents.message}</p>}
                </div>

                {/* APARTMENT CLOSING PERIOD */}
                <div>
                  <label className="font-semibold">
                    {t("APARTMENT_CLOSING_PERIOD")}
                    {/* <Astrisk /> */}
                  </label>

                  <Controller
                    control={control}
                    name="apartmentClosingPeriodId"
                    // rules={{
                    //   required: {
                    //     value: true,
                    //     message: t("REQUIRED"),
                    //   },
                    // }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        loading={
                          apartmentClosingPeriodLoading ||
                          apartmentClosingPeriodIsFetching
                        }
                        disabled={
                          apartmentClosingPeriodLoading ||
                          apartmentClosingPeriodIsFetching
                        }
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        allowClear
                        status={errors?.apartmentClosingPeriodId ? "error" : ""}
                        // defaultValue="male"
                        placeholder="Select apartment closing period"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e ?? null);
                          //   handleChange(e);
                        }}
                        options={apartmentClosingPeriod?.data?.map(
                          (period) => ({
                            value: period?.id,
                            label:
                              lang === "en" ? period?.name : period?.arName,
                          }),
                        )}
                      />
                    )}
                  />

                  {errors?.apartmentClosingPeriodId ? (
                    <p className="font-light">
                      {errors?.apartmentClosingPeriodId?.message}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="transportation-fees-wrapper">
                <div className="transportation-fees-title capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("TRANSPORTATION_FEES_DETAILS")}
                </div>

                {/* CITY */}
                <div>
                  <label className="font-semibold">
                    {t("CITY")}
                    <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name="cityId"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        loading={isCitiesLoading || isCitiesFetching}
                        disabled={isCitiesLoading || isCitiesFetching}
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        status={errors?.cityId ? "error" : ""}
                        // defaultValue="male"
                        placeholder="Select city"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e);
                          setValue("areaId", null);
                          setValue("transportationFeesId", null);
                          setValue("fee", "");
                          //   handleChange(e);
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={cities?.data?.map((city) => ({
                          value: city?.id,
                          label: lang === "en" ? city?.name : city?.arName,
                        }))}
                      />
                    )}
                  />

                  {errors?.cityId ? (
                    <p className="font-light">{errors?.cityId?.message}</p>
                  ) : null}
                </div>

                {/* AREA */}
                <div>
                  <label className="font-semibold">
                    {t("AREA")}
                    <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name="areaId"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        loading={isAreasLoading || isAreasFetching}
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        status={errors?.areaId ? "error" : ""}
                        disabled={!cityId || isAreasLoading || isAreasFetching}
                        placeholder="Select area"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e);
                          setValue("transportationFeesId", null);
                          setValue("fee", "");
                          //   handleChange(e);
                        }}
                        showSearch
                        optionFilterProp="label"
                        filterOption={(input, option) =>
                          (option?.label ?? "")
                            .toLowerCase()
                            .includes(input.toLowerCase())
                        }
                        options={newAreas?.data?.map((area) => ({
                          value: area?.id,
                          label: lang === "en" ? area?.name : area?.arName,
                        }))}
                      />
                    )}
                  />

                  {errors?.areaId ? (
                    <p className="font-light">{errors?.areaId?.message}</p>
                  ) : null}
                </div>

                {/* TRANSPORTATION FEES */}
                <div>
                  <label className="font-semibold">
                    {t("TRANSPORTATION_FEES")}
                    <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name="transportationFeesId"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        loading={
                          transportationFeesLoading ||
                          transportationFeesIsFetching
                        }
                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                        variant="filled"
                        status={errors?.transportationFeesId ? "error" : ""}
                        disabled={
                          !cityId ||
                          !areaId ||
                          transportationFeesLoading ||
                          transportationFeesIsFetching
                        }
                        placeholder="Select transportation fees"
                        style={{ width: "100%" }}
                        onChange={(e) => {
                          field.onChange(e);
                          const selectedFee = transportationFees?.data?.find(
                            (fee) => String(fee.id) === String(e),
                          );
                          setValue(
                            "fee",
                            selectedFee ? bookedOrCurrentFee(selectedFee) : "",
                          );
                        }}
                        options={transportationFees?.data
                          ?.filter(
                            (fee) =>
                              fee.cityId === cityId && fee.areaId === areaId,
                          )
                          ?.map((fee) => ({
                            value: fee.id,
                            label: bookedOrCurrentFee(fee) || "---",
                          }))}
                      />
                    )}
                  />

                  {errors?.transportationFeesId ? (
                    <p className="font-light">
                      {errors?.transportationFeesId?.message}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="packages-wrapper">
                <div className="packages-title flex items-center gap-3 capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  <span>{t("SERVICE_AND_PACKAGES_DETAILS")}</span>

                  <Button
                    onClick={handlePackageAppend}
                    className="text-sm cursor-pointer bg-green-600 text-white"
                    icon={<FaPlus />}
                    shape="circle"
                  />
                </div>

                <div className="service-filter-wrapper col-span-full">
                  <label className="block mb-1 capitalize font-medium">
                    {t("SERVICE")}
                  </label>
                  <Select
                    loading={servicesLoading || servicesIsFetching}
                    disabled={servicesLoading || servicesIsFetching}
                    className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize w-full"
                    variant="filled"
                    allowClear
                    placeholder={t("SELECT_SERVICE")}
                    value={serviceTypeId}
                    onChange={handleServiceTypeChange}
                    showSearch
                    optionFilterProp="label"
                    filterOption={(input, option) =>
                      (option?.label ?? "")
                        .toLowerCase()
                        .includes(input.toLowerCase())
                    }
                    options={bookableServices?.map((service) => ({
                      value: service.id,
                      label: lang === "en" ? service.title : service.arTitle,
                    }))}
                  />
                </div>

                <UnitScenarioWizard
                  t={t}
                  lang={lang}
                  serviceTypeId={serviceTypeId}
                  initialAnswers={reservationDetails?.data?.unitAnswers}
                  onChange={handleUnitScenarioChange}
                />
                {unitScenario &&
                  !packagesLoading &&
                  !packagesIsFetching &&
                  packageOptions.length === 0 && (
                    <p className="col-span-full text-sm text-mainRed">
                      {t("UNIT_SCENARIO_NO_PACKAGES")}
                    </p>
                  )}

                <div className="package-dropdown-wrapper flex flex-col gap-5 w-full col-span-full">
                  {packagesFields.map((field, index) => (
                    <section
                      key={field.id}
                      className="w-full flex flex-wrap items-center gap-3"
                    >                      

                      <Collapse
                        className="grow [&_.ant-collapse-header]:items-center"
                        accordion
                        destroyOnHidden={false}
                        items={[
                          {
                            key: "1",
                            forceRender: true,
                            label: (
                              <div
                                className="flex items-center justify-between gap-3"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <div className="w-full flex flex-col gap-2">
                                  <Controller
                                    control={control}
                                    name={`addReservationPackagesDtos.${index}.packageId`}
                                    rules={{
                                      required: {
                                        value: true,
                                        message: t("REQUIRED"),
                                      },
                                    }}
                                    render={({ field }) => (
                                      <Select
                                        {...field}
                                        loading={
                                          packagesLoading || packagesIsFetching
                                        }
                                        disabled={
                                          packagesLoading || packagesIsFetching
                                        }
                                        value={field?.value || null}
                                        className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                                        variant="filled"
                                        status={
                                          errors?.addReservationPackagesDtos?.[
                                            index
                                          ]?.packageId
                                            ? "error"
                                            : ""
                                        }
                                        placeholder="Select package"
                                        style={{ width: "100%" }}
                                        onChange={(e) => {
                                          field.onChange(e);
                                          handlePackageChange(index);
                                          //   handleChange(e);
                                        }}
                                        showSearch
                                        optionFilterProp="label"
                                        filterOption={(input, option) =>
                                          (option?.label ?? "")
                                            .toLowerCase()
                                            .includes(input.toLowerCase())
                                        }
                                        options={packageOptions}
                                      />
                                    )}
                                  />
                                </div>
                              </div>
                            ),
                            children: (
                              <ExtraPackage
                                index={index}
                                control={control}
                                errors={errors}
                                watch={watch}
                                setValue={setValue}
                                bookedPackages={
                                  reservationDetails?.data?.getPackageDtoList
                                }
                                unitDetailsChanged={
                                  !!unitScenario &&
                                  unitScenario.id !==
                                    reservationDetails?.data?.unitScenarioId
                                }
                                scenarioPackage={scenarioPackageOf(
                                  watch(
                                    `addReservationPackagesDtos.${index}.packageId`,
                                  ),
                                )}
                              />
                            ),
                          },
                        ]}
                      />

                      <Button
                        onClick={() => handlePackageRemove(index)}
                        className="text-lg cursor-pointer bg-red-600 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
                        icon={<FaMinus />}
                        shape="circle"
                        disabled={packagesFields?.length === 1}
                      />

                      <p className="basis-full text-xs text-red-500 capitalize">
                        {
                          errors?.addReservationPackagesDtos?.[index]?.packageId
                            ?.message
                        }
                      </p>
                    </section>
                  ))}
                </div>
              </section>

              {/* ── Tools / supplies / machines added on top of the packages ── */}
              <section className="extra-tools-wrapper">
                <h2 className="text-lg font-semibold text-[#1D1B1B] capitalize mb-1">
                  {t("RESERVATION_EXTRA_TOOLS")}
                </h2>
                <p className="text-xs text-gray-400 mb-2">
                  {t("RESERVATION_EXTRA_TOOLS_HINT")}
                </p>
                <Controller
                  control={control}
                  name="extraTools"
                  render={({ field }) => (
                    <ExtraToolsPicker
                      value={field.value ?? []}
                      onChange={field.onChange}
                      lang={lang}
                      showPrice
                    />
                  )}
                />
              </section>

              {/* ── Discount on the reservation total (admins only) ───────── */}
              <section>
                <div>
                  <label>{t("DISCOUNT_TYPE")}</label>
                  <Controller
                    control={control}
                    name="discountType"
                    render={({ field }) => (
                      <Select
                        {...field}
                        value={field.value ?? "None"}
                        disabled={!canManageDiscount}
                        className="w-full min-h-10"
                        options={[
                          { value: "None", label: t("NO_DISCOUNT") },
                          { value: "Percentage", label: t("DISCOUNT_PERCENTAGE") },
                          { value: "Fixed", label: t("DISCOUNT_FIXED") },
                        ]}
                        onChange={(value) => {
                          field.onChange(value);
                          if (value === "None") {
                            setValue("discountValue", null);
                            setValue("discountReason", "");
                          }
                        }}
                      />
                    )}
                  />
                  {!canManageDiscount && (
                    <p className="text-xs text-gray-400">
                      {t("DISCOUNT_ADMIN_ONLY")}
                    </p>
                  )}
                </div>

                <div>
                  <label>{t("DISCOUNT_VALUE")}</label>
                  <Controller
                    control={control}
                    name="discountValue"
                    rules={{
                      validate: (value, values) => {
                        const type = values.discountType;
                        if (!type || type === "None") return true;
                        const amount = Number(value);
                        if (!amount || amount <= 0)
                          return t("DISCOUNT_VALUE_REQUIRED");
                        if (type === "Percentage" && amount > 100)
                          return t("DISCOUNT_PERCENT_MAX");
                        if (type === "Fixed" && amount > reservationTotal)
                          return t("DISCOUNT_FIXED_MAX");
                        return true;
                      },
                    }}
                    render={({ field }) => (
                      <InputNumber
                        {...field}
                        min={0}
                        max={discountType === "Percentage" ? 100 : undefined}
                        disabled={!canManageDiscount || !hasDiscount}
                        variant="filled"
                        placeholder={t("DISCOUNT_VALUE")}
                        addonAfter={discountType === "Percentage" ? "%" : t("EGP")}
                        className="w-full"
                        status={errors?.discountValue ? "error" : ""}
                      />
                    )}
                  />
                  {errors?.discountValue && (
                    <p>{errors?.discountValue?.message}</p>
                  )}
                </div>

                <div>
                  <label>{t("DISCOUNT_REASON")}</label>
                  <Controller
                    control={control}
                    name="discountReason"
                    render={({ field }) => (
                      <Input
                        {...field}
                        value={field.value ?? ""}
                        maxLength={500}
                        disabled={!canManageDiscount || !hasDiscount}
                        variant="filled"
                        placeholder={t("DISCOUNT_REASON")}
                        className="py-2"
                      />
                    )}
                  />
                </div>
              </section>

              {/* ── Reservation Amount Summary ─────────────────────────────── */}
              <ReservationSummary
                control={control}
                onTotalChange={setReservationTotal}
                hasMembership={!!customerData?.hasMembership}
                bookedPackages={reservationDetails?.data?.getPackageDtoList}
              />

              <div className="md:col-span-full">
                <label className="font-semibold mb-1 block">
                  {t("GENERAL_NOTES")}
                  <Astrisk />
                </label>
                <Controller
                  control={control}
                  name={`generalComments`}
                  rules={{
                    required: { value: true, message: t("REQUIRED") },
                  }}
                  render={({ field }) => (
                    <TextArea
                      {...field}
                      variant="filled"
                      placeholder="Enter general comments"
                      className="placeholder:capitalize border-[#C4C4C4] border rounded-md py-2 min-h-[70px] resize-none"
                      status={errors?.generalComments ? "error" : ""}
                    />
                  )}
                />
                {errors?.generalComments && (
                  <p className="text-xs text-red-500 mt-1">
                    {errors?.generalComments?.message}
                  </p>
                )}
              </div>
            </div>

            <section className="btn-wrapper mt-8 flex items-center justify-center gap-4 [&>div>button]:capitalize [&>div>button]:min-w-[120px] [&>div>button]:py-5 ">
              {/* <div>
              <Button
                variant="outlined"
                className="bg-transparent text-mainColor border-mainColor hover:bg-gray-600/80 hover:border-gray-600/80 hover:text-white transition-colors duration-500"
              >
                {t("BACK")}
              </Button>
            </div> */}
              <div>
                <Button
                  htmlType="submit"
                  variant="filled"
                  className="bg-mainColor text-white"
                  disabled={isAddReservationLoading || isEditReservationLoading}
                  loading={isAddReservationLoading || isEditReservationLoading}
                >
                  {isEditMode ? t("UPDATE") : t("SUBMIT")}
                </Button>
              </div>
            </section>
          </form>
        </section>
      )}
    </main>
  );
};

export default ReservationForm;
