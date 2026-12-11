import { useTranslation } from "react-i18next";
import Title from "../../../components/Common/Title/title";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import {
  Button,
  Checkbox,
  DatePicker,
  Input,
  Select,
  Skeleton,
  Space,
  type CheckboxProps,
} from "antd";
import type {
  APIErrorProps,
  clientFormPropsType,
} from "../../../components/Utilities/Types/types";
import dayjs from "dayjs";
import { FaMinus, FaPlus } from "react-icons/fa";
import {
  useAddNewClientMutation,
  useEditClientMutation,
  useGetCustomerByIdQuery,
} from "../../../components/APIs/ClientQuery/CLIENTS_QUERY";
import { useGetLeadByIdQuery } from "../../../components/APIs/Leads/LEADS_QUERY";
import { toast } from "react-toastify";
import utc from "dayjs/plugin/utc"; // Required for the 'Z' (UTC) output
import AddressRow from "./AddressRow/addressRow";
import { useAppSelector } from "../../../components/APIs/store";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  useGetAllWorkersListQuery,
  useGetCustomerTypesQuery,
} from "../../../components/APIs/Seeders/SEEDERS_RTK_QUERY";
import TextArea from "antd/es/input/TextArea";
import Astrisk from "../../../components/Common/Astrisk/astrisk";
import { cleanDeep } from "../../../components/Utilities/helper";
import {
  callingCode,
  countryOptions,
  DEFAULT_COUNTRY,
  fromWhatsAppNumber,
  toWhatsAppNumber,
  type CountryCode,
} from "../../../components/Utilities/phone";
import { useGetAllMembershipsQuery } from "../../../components/APIs/Membership/MEMBERSHIP_QUERY";
dayjs.extend(utc);

const ClientForm = () => {
  const { t } = useTranslation();
  const [editClient, { isLoading: isEditLoading }] = useEditClientMutation();
  const [addNewClient, { isLoading: isAddLoading }] = useAddNewClientMutation();
  const {
    data: workers,
    isLoading: isWorkersLoading,
    isFetching: isWorkersFetching,
  } = useGetAllWorkersListQuery();

  const { lang } = useAppSelector((state) => state?.lang);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id") || null;
  // Converting a lead: the form opens with what the lead already gave
  const leadId = id ? null : params.get("leadId");
  const { data: leadRes, isLoading: isLeadLoading } = useGetLeadByIdQuery(
    { id: leadId! },
    { skip: !leadId },
  );
  const lead = leadRes?.data;
  const countries = useMemo(() => countryOptions(lang ?? "ar"), [lang]);

  const {
    data: clientById,
    isLoading: isGetLoading,
    isFetching,
  } = useGetCustomerByIdQuery(
    { id: id! },
    {
      skip: !id,
    },
  );

  const [isMembership, setIsMembership] = useState(
    clientById?.data?.hasMembership ?? false,
  );

  const {
    data: memberships,
    isLoading: isMembershipLoading,
    isFetching: isMembershipFetching,
  } = useGetAllMembershipsQuery({});

  // console.log(id);

  const {
    data: customerTypes,
    isLoading: isCustomerTypesLoading,
    isFetching: isCustomerTypesFetching,
  } = useGetCustomerTypesQuery();

  const storedWhatsApp = fromWhatsAppNumber(clientById?.data?.whatsAppNumber);

  const editDefaultValues = {
    firstName: clientById?.data.firstName ?? "",
    middleName: clientById?.data.middleName ?? "",
    lastName: clientById?.data.lastName ?? "",
    email: clientById?.data.email ?? "",
    idNumber: clientById?.data.idNumber ?? "",
    hasMembership: clientById?.data.hasMembership ?? false,
    // memberShipNumber: clientById?.data.memberShipNumber ?? "",
    generalNotes: clientById?.data.generalNotes ?? "",
    membershipId: clientById?.data.membershipId ?? "",
    customerTypeId: clientById?.data.customerTypeId ?? "",
    isOld: clientById?.data?.isOld ?? false,
    whatsAppCountry: storedWhatsApp.country,
    whatsAppNumber: storedWhatsApp.number,
    entryDate: clientById?.data?.entryDate ?? undefined,
    customerAddresses: clientById?.data?.address?.map((address) => ({
      id: address?.id,
      cityId: address?.cityId ?? "",
      AreaId: address?.areaId ?? "",
      street: address?.street ?? "",
      apartment: address?.apartment ?? "",
      floor: address?.floor ?? "",
      postalCode: address?.postalCode ?? "",
      landmark: address?.landMark ?? "",
      fullDescription: address?.fullDescription ?? "",
      space: address?.space ?? "",
      BuildingTypeId: address?.buildingTypeId ?? "",
      LandTypeId: address?.landTypeId ?? "",
      numberOfWindows: address?.numberOfWindows ?? "",
      numberOfKitchens: address?.numberOfKitchens ?? "",
      numberOfBedrooms: address?.numberOfBedrooms ?? "",
      numberOfBathrooms: address?.numberOfBathrooms ?? "",
      numberOfLivingRooms: address?.numberOfLivingRooms ?? "",
      numberOfReceptionrooms: address?.numberOfReceptionrooms ?? "",
      noOfFloors: address?.noOfFloors ?? "",
      addressTypeId: address?.addressTypeId ?? "",
      hasPets: address?.hasPets ?? false,
      landLine: address?.landLine ?? "",
    })),
    phoneNumbers: clientById?.data?.phoneNumbers ?? [],
    customerFavourites: {
      favoriteList:
        clientById?.data?.customerFavourites?.favoriteList?.map((val) => {
          return {
            workerId:
              typeof val === "object"
                ? (val?.workerId as unknown as number)
                : val,
          };
        }) ?? [],
      notRecommendedWorkerList:
        clientById?.data?.customerFavourites?.notRecommendedWorkerList?.map(
          (val) => {
            return {
              workerId:
                typeof val === "object"
                  ? (val?.workerId as unknown as number)
                  : val,
            };
          },
        ) ?? [],
    },
  };

  // "first [middle] last...": with two names only, the second one is the last name
  const leadNames = lead?.fullName.trim().split(/\s+/) ?? [];

  const addDefaultValues = {
    ...(lead && {
      firstName: leadNames[0],
      middleName: leadNames.length > 2 ? leadNames[1] : "",
      lastName: leadNames.slice(leadNames.length > 2 ? 2 : 1).join(" "),
      generalNotes: lead.generalNotes ?? "",
      isOld: lead.isOldCustomer,
    }),
    whatsAppCountry: DEFAULT_COUNTRY,
    whatsAppNumber: "",
    hasMembership: false,
    customerAddresses: [
      {
        // The select options hold numbers, though the type says string
        cityId: (lead?.cityId ?? "") as string,
        AreaId: (lead?.areaId ?? "") as string,
        street: "",
        apartment: "",
        floor: "",
        // postalCode: "",
        landmark: "",
        // The layout describes the home, so it goes with the address
        fullDescription: lead?.layoutNotes ?? "",
        hasPets: false,
      },
    ],
    phoneNumbers: [
      {
        phoneNumber: lead?.phoneNumber ?? "",
      },
    ],
    customerFavourites: {
      favoriteList: [],
      notRecommendedWorkerList: [],
    },
  };

  // console.log(
  //   "fav",
  //   (data?.data?.notRecommendedWorkerList as unknown as string)
  //     ?.split("_")
  //     ?.map((val) => {
  //       return {
  //         value: val,
  //       };
  //     }),
  // );

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<clientFormPropsType>({
    defaultValues: {
      customerAddresses: [],
      customerFavourites: {
        favoriteList: [],
        notRecommendedWorkerList: [],
      },
    },
  });

  // console.log(getValues());
  // console.log(data?.data?.address?.map((address) => address));

  useEffect(() => {
    if (clientById?.data) {
      reset(editDefaultValues);
      if (clientById?.data?.hasMembership) {
        setIsMembership(true);
        setValue("membershipId", clientById?.data?.membershipId);
      } else {
        setIsMembership(false);
        setValue("membershipId", clientById?.data?.membershipId);
      }
    } else {
      reset(addDefaultValues);
    }
  }, [clientById, lead, reset, setValue]);

  const { fields, append, remove } = useFieldArray({
    name: "customerAddresses",
    control: control,
    rules: {
      required: {
        value: true,
        message: t("REQUIRED"),
      },
    },
  });

  const handleRemoveAddress = (index: number) => {
    remove(index);
  };

  const handleAddAddress = () => {
    append({
      cityId: "",
      AreaId: "",
      street: "",
      apartment: "",
      floor: "",
      // postalCode: "",
      landmark: "",
      fullDescription: "",
      space: "",
      BuildingTypeId: "",
      addressTypeId: "",
      LandTypeId: "",
      numberOfWindows: "",
      numberOfBathrooms: "",
      numberOfBedrooms: "",
      numberOfKitchens: "",
      numberOfLivingRooms: "",
      numberOfReceptionrooms: "",
      noOfFloors: "",
      hasPets: false,
      landLine: "",
    });
  };

  const {
    fields: phones,
    append: addPhone,
    remove: removePhone,
  } = useFieldArray({
    name: "phoneNumbers",
    control: control,
    rules: {
      required: {
        value: true,
        message: t("REQUIRED"),
      },
    },
  });

  const handleAddPhone = () => {
    addPhone({
      phoneNumber: "",
    });
  };

  const handleRemovePhone = (index: number) => {
    removePhone(index);
  };

  const handleFormSubmit = async ({
    whatsAppCountry,
    ...data
  }: clientFormPropsType) => {
    // const formData = new FormData();
    // await Object.entries(data).forEach(([key, value]) => {
    //   // Handle different types of values
    //   if (Array.isArray(value)) {
    //     value.forEach((v) => formData.append(key, v));
    //   } else if (value !== undefined && value !== null) {
    //     formData.append(key, String(value));
    //   }
    // });

    // console.log(data);
    // console.log(data);

    const customerFavourites = {
      favoriteList: (data?.customerFavourites?.favoriteList
        ?.map((val) => (typeof val === "object" ? val?.workerId : val))
        ?.filter(Boolean) ?? []) as number[],
      notRecommendedWorkerList: (data?.customerFavourites
        ?.notRecommendedWorkerList?.map((val) =>
          typeof val === "object" ? val?.workerId : val,
        )
        ?.filter(Boolean) ?? []) as number[],
    };

    const formattedData = {
      ...data,
      id: id!,
      ...(leadId && { leadId: Number(leadId) }),
      // The field is validated with the same function, so it is never null here
      whatsAppNumber:
        toWhatsAppNumber(data.whatsAppNumber, whatsAppCountry) ?? undefined,
      customerAddresses: data.customerAddresses.map((address) => ({
        id: address?.id || 0,
        ...address,
      })),

      entryDate: dayjs(data?.entryDate).format("YYYY-MM-DDTHH:mm:ss"),
    };

    // cleanDeep strips empty arrays/objects, so attach customerFavourites
    // afterwards to guarantee both lists are always sent (empty when no data).
    const cleanData = { ...cleanDeep(formattedData), customerFavourites };
    // console.log("cleanData: ", cleanData);

    try {
      if (id) {
        await editClient(cleanData).unwrap();
        toast.success(t("CUSTOMER_UPDATED_SUCCESS"));
        navigate("/clients");
      } else {
        await addNewClient(cleanData).unwrap();
        toast.success(t("CUSTOMER_ADDED_SUCCESS"));
        navigate("/clients");
      }
    } catch (error) {
      const err = error as APIErrorProps;
      err?.data?.errorMessages?.forEach((message) => {
        toast.error(message);
      });
      // console.log(err?.data);
    }
  };

  const resetForm = () => {
    if (id) {
      reset(editDefaultValues);
    } else {
      reset(addDefaultValues);
    }
  };

  const membershipChange: CheckboxProps["onChange"] = (e) => {
    setIsMembership(e.target.checked);
    // console.log(e.target.checked);
    if (!e.target.checked) {
      setValue("membershipId", clientById?.data?.membershipId);
    }
  };

  const oldCustomerChange: CheckboxProps["onChange"] = (e) => {
    // console.log(e.target.checked);
    if (!e.target.checked) {
      setValue("isOld", false);
    }
  };

  const searchTimeout = useRef<ReturnType<typeof setTimeout>>(0);
  const onMembershipSearch = (value: string) => {
    // console.log("search:", value);
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }
    searchTimeout.current = setTimeout(() => {
      console.log("search:", value);
    }, 800);
  };
  return (
    <>
      {isGetLoading || isFetching || isLeadLoading ? (
        <Skeleton active paragraph={{ rows: 15 }} />
      ) : (
        <div className="add-client-wrapper">
          <section className="add-client-title-wrapper">
            <Title title={id ? t("EDIT_CLIENT") : leadId ? t("CONVERT_TO_CUSTOMER") : t("ADD_CLIENT")} subTitle />
          </section>

          <section className="mt-8 form-wrapper">
            <form
              onSubmit={handleSubmit(handleFormSubmit)}
              className="flex flex-wrap flex-col gap-10 [&>section]:grid [&>section]:grid-cols-1 [&>section]:md:grid-cols-2 [&>section]:lg:grid-cols-3 [&>section]:gap-5 [&>section>div>label]:block [&>section>div>label]:mb-1 [&>section>div>label]:capitalize [&>section>div>label]:font-medium [&>section>div>input]:border-[#C4C4C4] [&>section>div>input]:py-2 [&>section>div>p]:mt-1 [&>section>div>p]:text-xs [&>section>div>p]:capitalize [&>section>div>p]:text-mainRed"
              noValidate
            >
              <section className="personal-info-section">
                <article className="personal-title capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("PERSONAL_INFO")}
                </article>

                <div>
                  <label>
                    {t("FIRST_NAME")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name="firstName"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_FIRST_NAME")}
                        className="placeholder:capitalize"
                        status={errors?.firstName ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.firstName ? (
                    <p>{errors?.firstName?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>
                    {t("MIDDLE_NAME")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name="middleName"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_MIDDLE_NAME")}
                        className="placeholder:capitalize"
                        status={errors?.middleName ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.middleName ? (
                    <p>{errors?.middleName?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>
                    {t("LAST_NAME")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name="lastName"
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_LAST_NAME")}
                        className="placeholder:capitalize"
                        status={errors?.lastName ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.lastName ? <p>{errors?.lastName?.message}</p> : null}
                </div>

                <div>
                  <label>
                    {t("ID_NUMBER")}
                    {/* <Astrisk /> */}
                  </label>
                  <Controller
                    control={control}
                    name="idNumber"
                    rules={{
                      // required: {
                      //   value: true,
                      //   message: t("REQUIRED"),
                      // },
                      pattern: {
                        value: /^[0-9]*$/,
                        message: t("ONLY_NUMBER"),
                      },
                      minLength: {
                        value: 14,
                        message: t("MIN_LENGTH", { length: 14 }),
                      },
                      maxLength: {
                        value: 14,
                        message: t("MAX_LENGTH", { length: 14 }),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_ID_NUMBER")}
                        className="placeholder:capitalize"
                        status={errors?.idNumber ? "error" : ""}
                        maxLength={14}
                        minLength={14}
                      />
                    )}
                  />

                  {errors?.idNumber ? <p>{errors?.idNumber?.message}</p> : null}
                </div>

                <div>
                  <label>
                    {t("EMAIL")}
                    {/* <Astrisk /> */}
                  </label>
                  <Controller
                    control={control}
                    name="email"
                    rules={{
                      // required: {
                      //   value: true,
                      //   message: t("REQUIRED"),
                      // },
                      pattern: {
                        value: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
                        message: "Email is not valid",
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_EMAIL")}
                        className="placeholder:capitalize"
                        status={errors?.email ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.email ? <p>{errors?.email?.message}</p> : null}
                </div>

                <div>
                  <label>
                    {t("CUSTOMER_TYPE")}
                    <Astrisk />
                  </label>
                  <Controller
                    control={control}
                    name={`customerTypeId`}
                    rules={{
                      required: { value: true, message: t("REQUIRED") },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                        placeholder={t("SELECT_CUSTOMER_TYPE")}
                        variant="filled"
                        status={errors?.CustomerTypeId ? "error" : ""}
                        loading={
                          isCustomerTypesLoading || isCustomerTypesFetching
                        }
                        options={customerTypes?.data?.map((customerType) => ({
                          value: customerType.id,
                          label:
                            lang === "ar"
                              ? customerType.arName
                              : customerType.name,
                        }))}
                      />
                    )}
                  />
                  {errors?.customerTypeId && (
                    <p>{errors?.customerTypeId?.message}</p>
                  )}
                </div>

                <div className="col-span-full grid grid-cols-1 lg:grid-cols-5 gap-5 lg:gap-10 justify-start">
                  <article className="flex item-start justify-between col-span-2 ">
                    <div className="flex flex-col w-fit">
                      <label className="cursor-pointer w-fit" htmlFor="isOld">
                        {t("OLD_CUSTOMER")}
                        {/* <Astrisk /> */}
                      </label>

                      <Controller
                        control={control}
                        name="isOld"
                        // rules={{
                        //   required: { value: true, message: t("REQUIRED") },
                        // }}
                        render={({ field }) => (
                          <Checkbox
                            id="isOld"
                            {...field}
                            className="size-fit scale-125"
                            checked={Boolean(field.value)}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              oldCustomerChange(e);
                            }}
                          />
                        )}
                      />
                      {errors?.isOld && (
                        <p className="text-red-500 text-xs mt-1 capitalize">
                          {errors?.isOld?.message}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col w-fit">
                      <label
                        className="cursor-pointer w-fit"
                        htmlFor="hasMembership"
                      >
                        {t("HAS_MEMBERSHIP")}
                        {/* <Astrisk /> */}
                      </label>

                      <Controller
                        control={control}
                        name="hasMembership"
                        // rules={{
                        //   required: { value: true, message: t("REQUIRED") },
                        // }}
                        render={({ field }) => (
                          <Checkbox
                            id="hasMembership"
                            {...field}
                            className="size-fit scale-125"
                            // status={errors?.hasMembership ? "error" : ""}
                            checked={Boolean(field.value)}
                            onChange={(e) => {
                              field.onChange(e.target.checked);
                              membershipChange(e);
                            }}
                          />
                        )}
                      />
                      {errors?.hasMembership && (
                        <p className="text-red-500 text-xs mt-1 capitalize">
                          {errors?.hasMembership?.message}
                        </p>
                      )}
                    </div>
                  </article>

                  {isMembership ? (
                    <article className="flex flex-wrap md:flex-nowrap item-start justify-between col-span-3 gap-5 [&>div]:md:basis-1/2 [&>div]:basis-full">
                      <div className="flex flex-col">
                        <label
                        // className="w-fit"
                        // htmlFor="hasMembership"
                        >
                          {t("MEMBERSHIP_ID")}
                          <Astrisk />
                        </label>

                        <Controller
                          control={control}
                          name="membershipId"
                          rules={{
                            required: {
                              value: isMembership,
                              message: t("REQUIRED"),
                            },
                          }}
                          render={({ field }) => (
                            <Select
                              {...field}
                              className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                              placeholder={t("SELECT_MEMBERSHIP")}
                              variant="filled"
                              status={errors?.membershipId ? "error" : ""}
                              showSearch={true}
                              optionFilterProp="label"
                              onSearch={onMembershipSearch}
                              loading={
                                isMembershipLoading || isMembershipFetching
                              }
                              // filterOption={(input, option) =>
                              //   (option?.label ?? "")
                              //     .toLowerCase()
                              //     .includes(input.toLowerCase())
                              // }
                              // loading={isCustomerTypesLoading || isCustomerTypesFetching}
                              options={memberships?.data?.map((membership) => ({
                                value: membership.id,
                                label: membership?.code,
                              }))}
                            />
                          )}
                        />
                        {errors?.membershipId && (
                          <p className="text-red-500 text-xs mt-1 capitalize">
                            {errors?.membershipId?.message}
                          </p>
                        )}
                      </div>

                      {/* <div>
                        <label className="capitalize">
                          {t("MEMBERSHIP_NUMBER")} <Astrisk />
                        </label>
                        <Controller
                          control={control}
                          name={`memberShipNumber`}
                          rules={{
                            required: { value: true, message: t("REQUIRED") },
                            pattern: {
                              value: /^\d+$/,
                              message: t("ONLY_NUMBER"),
                            },
                          }}
                          render={({ field }) => (
                            <Input
                              {...field}
                              variant="filled"
                              placeholder="Enter membership number"
                              className={`placeholder:capitalize border-[#C4C4C4] border rounded-md py-2 min-w-[250px]`}
                              status={errors?.memberShipNumber ? "error" : ""}
                            />
                          )}
                        />
                        {errors?.memberShipNumber && (
                          <p className="text-red-500 text-xs mt-1 capitalize">
                            {errors?.memberShipNumber?.message}
                          </p>
                        )}
                      </div> */}
                    </article>
                  ) : null}
                </div>

                <div className="col-span-full flex flex-col gap-2">
                  <div className="flex items-center gap-2 capitalize">
                    <label>{t("PHONE_NUMBER")}</label>
                    <Astrisk />
                    <Button
                      shape="circle"
                      size="small"
                      className="bg-green-600/20 text-green-600 border-none"
                      icon={<FaPlus size={12} />}
                      onClick={handleAddPhone}
                    />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    {phones?.map((phone, index) => (
                      <div key={phone?.id}>
                        <label className="block mb-2">
                          {t("PHONE")} #{index + 1}
                        </label>
                        <div className="input-wrapper">
                          <Controller
                            control={control}
                            name={`phoneNumbers.${index}.phoneNumber`}
                            rules={{
                              required: { value: true, message: t("REQUIRED") },
                              pattern: {
                                value: /^\d+$/,
                                message: t("ONLY_NUMBER"),
                              },
                              minLength: {
                                value: 11,
                                message: t("MIN_LENGTH", { length: 11 }),
                              },
                            }}
                            render={({ field }) => (
                              <Space.Compact className="items-stretch w-full">
                                <Input
                                  {...field}
                                  variant="filled"
                                  placeholder={t("ENTER_PHONE_NUMBER")}
                                  className={`placeholder:capitalize border-[#C4C4C4] border ${
                                    phones?.length > 1
                                      ? "rounded-s-md"
                                      : "rounded-md"
                                  } py-2 min-w-0`}
                                  status={
                                    errors?.phoneNumbers?.[index]?.phoneNumber
                                      ? "error"
                                      : ""
                                  }
                                />

                                <span>
                                  {phones?.length > 1 ? (
                                    <Button
                                      icon={<FaMinus className="text-sm" />}
                                      onClick={() => handleRemovePhone(index)}
                                      className="bg-red-500 text-white border-none size-full min-w-[30px] rounded-e-md"
                                      shape="default"
                                    />
                                  ) : null}
                                </span>
                              </Space.Compact>
                            )}
                          />
                          {errors?.phoneNumbers?.[index]?.phoneNumber && (
                            <p className="text-red-500 text-xs mt-1 capitalize">
                              {
                                errors?.phoneNumbers?.[index]?.phoneNumber
                                  ?.message
                              }
                            </p>
                          )}
                        </div>
                      </div>
                    ))}

                    <div className="whats-app-number-wrapper">
                      <label className="capitalize mb-2 block">
                        {t("WHATS_APP_NUMBER")} <Astrisk />
                      </label>
                      <Controller
                        control={control}
                        name={`whatsAppNumber`}
                        rules={{
                          required: { value: true, message: t("REQUIRED") },
                          validate: (value) =>
                            !!toWhatsAppNumber(
                              value,
                              getValues("whatsAppCountry"),
                            ) || t("VALID_WHATSAPP"),
                        }}
                        render={({ field }) => (
                          <Space.Compact className="w-full" dir="ltr">
                            <Controller
                              control={control}
                              name="whatsAppCountry"
                              rules={{ deps: ["whatsAppNumber"] }}
                              render={({ field: countryField }) => (
                                <Select
                                  {...countryField}
                                  className="w-24! h-auto! shrink-0"
                                  aria-label={t("COUNTRY_CODE")}
                                  options={countries}
                                  showSearch
                                  optionFilterProp="search"
                                  popupMatchSelectWidth={280}
                                  labelRender={({ value }) =>
                                    callingCode(value as CountryCode)
                                  }
                                  optionRender={({ data }) => (
                                    <span className="flex justify-between gap-3">
                                      <span className="truncate">
                                        {data.label}
                                      </span>
                                      <span dir="ltr">
                                        {callingCode(data.value)}
                                      </span>
                                    </span>
                                  )}
                                />
                              )}
                            />
                            <Input
                              {...field}
                              maxLength={20}
                              inputMode="tel"
                              variant="filled"
                              placeholder={t("ENTER_WHATSAPP_NUMBER")}
                              className={`placeholder:capitalize border-[#C4C4C4] border rounded-e-md py-2 min-w-0`}
                              status={errors?.whatsAppNumber ? "error" : ""}
                            />
                          </Space.Compact>
                        )}
                      />
                      {errors?.whatsAppNumber && (
                        <p className="text-red-500 text-xs mt-1 capitalize">
                          {errors?.whatsAppNumber?.message}
                        </p>
                      )}
                    </div>

                    <div className="joining_date">
                      <label className="capitalize mb-2 block">
                        {t("JOINING_DATE")} <Astrisk />
                      </label>
                      <Controller
                        control={control}
                        name="entryDate"
                        rules={{
                          required: {
                            value: true,
                            message: t("REQUIRED"),
                          },
                        }}
                        render={({ field }) => (
                          <DatePicker
                            className="min-h-10 w-full border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                            {...field}
                            variant="filled"
                            status={errors?.entryDate ? "error" : ""}
                            value={field.value ? dayjs(field.value) : null}
                            onChange={(e) => {
                              field.onChange(dayjs(e));
                            }}
                          />
                        )}
                      />
                      {errors?.entryDate ? (
                        <p className="text-red-500 text-xs mt-1 capitalize">
                          {errors?.entryDate?.message}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="col-span-full">
                  <label>{t("GENERAL_NOTES")}</label>
                  <Controller
                    control={control}
                    name={`generalNotes`}
                    // rules={{
                    //   required: { value: true, message: t("REQUIRED") },
                    // }}
                    render={({ field }) => (
                      <TextArea
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_GENERAL_NOTES")}
                        className="placeholder:capitalize border-[#C4C4C4] border rounded-md py-2 min-h-[70px] resize-none"
                        status={errors?.generalNotes ? "error" : ""}
                      />
                    )}
                  />
                  {errors?.generalNotes && (
                    <p>{errors?.generalNotes?.message}</p>
                  )}
                </div>
              </section>

              <div className="col-span-full">
                <article className="personal-title flex items-center gap-4 mb-4 capitalize col-span-full text-xl text-[#1D1B1B] font-semibold">
                  {t("ADDRESSES")}
                  <Button
                    icon={<FaPlus />}
                    onClick={handleAddAddress}
                    className="bg-green-600 text-white border-none"
                    shape="circle"
                  />
                </article>

                <div className="flex flex-col gap-5">
                  {fields?.map((address, index) => (
                    <div
                      key={address.id}
                      className="flex flex-wrap flex-col gap-10 [&>section]:grid [&>section]:grid-cols-1 [&>section]:md:grid-cols-2 [&>section]:lg:grid-cols-3 [&>section]:gap-5 [&>section>div>label]:block [&>section>div>label]:mb-1 [&>section>div>label]:capitalize [&>section>div>label]:font-medium [&>section>div>input]:border-[#C4C4C4] [&>section>div>input]:py-2 [&>section>div>select]:border-[#C4C4C4] [&>section>div>select]:py-2 [&>section>div>select]:w-full [&>section>div>p]:mt-1 [&>section>div>p]:text-xs [&>section>div>p]:capitalize [&>section>div>p]:text-mainRed"
                    >
                      <AddressRow
                        lang={lang}
                        index={index}
                        control={control}
                        errors={errors}
                        handleRemoveAddress={handleRemoveAddress}
                        length={fields?.length}
                        t={t}
                        setValue={setValue}
                        workers={workers?.data || []}
                        workerLoading={isWorkersLoading || isWorkersFetching}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="basis-full w-full flex items-center justify-center gap-5 [&>button]:min-w-[180px]">
                <Button
                  className="bg-lightGray text-black hover:bg-gray-300"
                  onClick={resetForm}
                  disabled={isAddLoading || isEditLoading}
                >
                  {t("RESET")}
                </Button>
                <Button
                  htmlType="submit"
                  variant="outlined"
                  loading={isEditLoading || isAddLoading}
                  className="w-fit min-w-40 py-4 capitalize border border-mainColor/20 bg-transparent text-mainColor hover:bg-mainColor hover:text-white"
                >
                  {t(id ? "UPDATE" : "SUBMIT")}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  );
};

export default ClientForm;
