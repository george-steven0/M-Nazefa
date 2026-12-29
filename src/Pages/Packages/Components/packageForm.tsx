import { BiPlus, BiTrash } from "react-icons/bi";
import { useTranslation } from "react-i18next";
import Title from "../../../components/Common/Title/title";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import ImgCrop from "antd-img-crop";
import {
  Button,
  Checkbox,
  Image,
  Input,
  InputNumber,
  Select,
  Skeleton,
  Upload,
  type UploadFile,
} from "antd";
import { useEffect, useState } from "react";
import type {
  APIErrorProps,
  FileType,
  packageFormProps,
  packageUnitScenarioProps,
} from "../../../components/Utilities/Types/types";
import PackageUnitScenarios from "./packageUnitScenarios";
import ExtraToolsPicker from "../../../components/Common/ExtraToolsPicker/extraToolsPicker";
import { getBase64 } from "../../../components/Utilities/helper";
import {
  useAddPackageMutation,
  useEditPackageMutation,
  useGetPackageByIdQuery,
} from "../../../components/APIs/Packages/PACKAGES_QUERY";
import { toast } from "react-toastify";
import { useNavigate, useSearchParams } from "react-router-dom";
import { skipToken } from "@reduxjs/toolkit/query";
import { useGetAllServicesQuery } from "../../../components/APIs/Services/SERVICES_QUERY";
import { useAppSelector } from "../../../components/APIs/store";
import { useGetCleaningAreasQuery } from "../../../components/APIs/CleaningArea/CLEANING_AREA_QUERY";
import { useGetAllCleaningAreaServicesQuery } from "../../../components/APIs/CleaningAreaService/CLEANING_AREA_SERVICE_QUERY";
import { useGetToolsDDLQuery } from "../../../components/APIs/Tools/TOOLS_QUERY";
import Astrisk from "../../../components/Common/Astrisk/astrisk";

export default function PackageForm() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { lang } = useAppSelector((state) => state?.lang);

  const {
    data: services,
    isLoading: isServicesLoading,
    isFetching: isServicesFetching,
  } = useGetAllServicesQuery();

  const {
    data: cleaningAreas,
    isLoading: isCleaningAreasLoading,
    isFetching: isCleaningAreasFetching,
  } = useGetCleaningAreasQuery();

  const {
    data: cleaningAreaServices,
    isLoading: isCleaningAreaServicesLoading,
    isFetching: isCleaningAreaServicesFetching,
  } = useGetAllCleaningAreaServicesQuery({ page: 1, size: 1000 });

  const {
    data: toolsDDL,
    isLoading: isToolsDDLLoading,
    isFetching: isToolsDDLFetching,
  } = useGetToolsDDLQuery({ type: "Tools" });

  const {
    data: suppliesDDL,
    isLoading: isSuppliesDDLLoading,
    isFetching: isSuppliesDDLFetching,
  } = useGetToolsDDLQuery({ type: "Supplies" });

  const {
    data: machinesDDL,
    isLoading: isMachinesDDLLoading,
    isFetching: isMachinesDDLFetching,
  } = useGetToolsDDLQuery({ type: "Machines" });

  // const {
  //   data: extraServices,
  //   isLoading: isExtraServicesLoading,
  //   isFetching: isExtraServicesFetching,
  // } = useGetExtraServiceQuery();

  const [addPackage, { isLoading: isAddPackageLoading }] =
    useAddPackageMutation();

  const [editPackage, { isLoading: isEditPackageLoading }] =
    useEditPackageMutation();

  const [params] = useSearchParams();
  const id = params.get("id");

  const {
    data: packageById,
    isLoading,
    isFetching,
  } = useGetPackageByIdQuery(id ? { id } : skipToken);

  // console.log(packageById?.data);

  const defaultValues = {
    packageTypeId: packageById?.data?.packageTypeId,
    Title: packageById?.data?.title,
    ArTitle: packageById?.data?.arTitle,
    ArSubTitle: packageById?.data?.arSubTitle,
    SubTitle: packageById?.data?.subTitle,
    Description: packageById?.data?.description,
    // Only pre-select a discount type & value when the package actually has a
    // discount. Otherwise leave them empty so edit mode doesn't show "null" and
    // force the user to pick a type / value where none exists.
    IsPercentage:
      Number(packageById?.data?.discount) > 0
        ? String(packageById?.data?.isPercentage)
        : undefined,
    Discount:
      Number(packageById?.data?.discount) > 0
        ? packageById?.data?.discount
        : undefined,
    Logo: packageById?.data?.logo,
    Rules: packageById?.data?.rules?.map((rule) => ({ value: rule })),
    ToolIds: packageById?.data?.tools?.map((tool) => tool.id) ?? [],
    SupplyIds: packageById?.data?.supplies?.map((supply) => supply.id) ?? [],
    MachineIds: packageById?.data?.machines?.map((machine) => machine.id) ?? [],
    NumberofRooms: packageById?.data?.numberOfRooms,
    NumberofWorkers: packageById?.data?.numberOfWorkers,
    Price: packageById?.data?.price,
    ShowInApp: packageById?.data?.showInApp ?? true,
    ShowInDashboard: packageById?.data?.showInDashboard ?? true,
    CleaningAreaDetails: packageById?.data?.cleaningAreaDetails?.map(
      (cleaningArea) => ({
        CleaningAreaId: cleaningArea?.cleaningAreaId,
        ArName: cleaningArea?.arName,
        Name: cleaningArea?.name,
        Description: cleaningArea?.description,
        CleaningAreaServiceIds:
          cleaningArea?.cleaningAreaServices?.map((service) => service.id) ??
          [],
      }),
    ),
    ExtraServices: packageById?.data?.extraServices?.map((extraService) => ({
      ArName: extraService.arName,
      Name: extraService.name,
      Price: extraService.price,
      numberOfWorkers: extraService.numberOfWorkers,
      Tools: extraService.tools ?? [],
    })),
    // TransportationFees: packageById?.data?.transportationFees?.map((trans) => ({
    //   Fee: trans.fee,
    //   CityId: trans.cityId,
    // })),
  } as unknown as packageFormProps;
  const {
    control,
    handleSubmit,
    reset,
    watch,
    trigger,

    formState: { errors },
  } = useForm<packageFormProps>({
    defaultValues: id
      ? defaultValues
      : {
          packageTypeId: "",
          Title: "",
          ArTitle: "",
          ArSubTitle: "",
          SubTitle: "",
          Description: "",
          Logo: "",
          Rules: [],
          ToolIds: [],
          SupplyIds: [],
          MachineIds: [],
          NumberofRooms: "",
          NumberofWorkers: "",
          Price: "",
          ShowInApp: true,
          ShowInDashboard: true,
          CleaningAreaDetails: [],
          ExtraServices: [],
          // TransportationFees: [
          //   {
          //     Fee: "",
          //     CityId: "",
          //   },
          // ],
        },
  });

  // console.log(errors);

  useEffect(() => {
    if (id && packageById?.isSuccess && packageById?.data) {
      reset(defaultValues);
      setFileList([
        {
          uid: "-1", // unique id
          name: "logo.png",
          status: "done",
          url: packageById?.data?.logo, // This shows the image in the UI
        },
      ]);
    }
  }, [reset, id, packageById?.isSuccess, packageById?.data]);

  /* File Input */
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [previewImage, setPreviewImage] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);

  const handlePreview = async (file: UploadFile) => {
    if (!file.url && !file.preview) {
      file.preview = await getBase64(file.originFileObj as FileType);
    }

    setPreviewImage(file.url || (file.preview as string));
    setPreviewOpen(true);
  };
  /* File Input */

  //   const {
  //     fields: transportaionFields,
  //     append: transportaionAppend,
  //     remove: transportaionRemove,
  //   } = useFieldArray({
  //     name: "TransportationFees",
  //     control,
  //     rules: {
  //       required: {
  //         value: true,
  //         message: t("REQUIRED"),
  //       },
  //     },
  //   });

  //   const addMoreTransportation = () => {
  //     transportaionAppend({
  //       Fee: "",
  //       CityId: "",
  //     });
  //   };

  //   const removeTransportation = (index: number) => {
  //     transportaionRemove(index);
  //   };

  // Cleaning Area Array
  const {
    fields: cleaningAreaFields,
    append: cleaningAreaAppend,
    remove: cleaningAreaRemove,
  } = useFieldArray({
    name: "CleaningAreaDetails",
    control,
  });

  const addMoreCleaningArea = () => {
    cleaningAreaAppend({
      CleaningAreaId: "",
      ArName: "",
      Name: "",
      Description: "",
      CleaningAreaServiceIds: [],
    });
  };

  const removeCleaningArea = (index: number) => {
    cleaningAreaRemove(index);
  };

  //Extra Services

  const {
    fields: extraServicesFields,
    append: extraServicesAppend,
    remove: extraServicesRemove,
  } = useFieldArray({
    name: "ExtraServices",
    control,
  });

  const addMoreExtraServices = () => {
    extraServicesAppend({
      ArName: "",
      Name: "",
      Price: 0,
      numberOfWorkers: "",
      Tools: [],
    });
  };

  const removeExtraServices = (index: number) => {
    extraServicesRemove(index);
  };

  // Rules
  const {
    fields: rulesFields,
    append: rulesAppend,
    remove: rulesRemove,
  } = useFieldArray({
    name: "Rules",
    control,
  });

  // ── Item quantities (كميات الأدوات) ──────────────────────────────────────
  // The three selects say which items the package carries; these say how many of each.
  const selectedToolIds = useWatch({ control, name: "ToolIds" }) ?? [];
  const selectedSupplyIds = useWatch({ control, name: "SupplyIds" }) ?? [];
  const selectedMachineIds = useWatch({ control, name: "MachineIds" }) ?? [];

  const [toolQuantities, setToolQuantities] = useState<
    Record<string, { quantity: number; quantityPerWorker: number }>
  >({});

  // Seed from the package being edited; an item with nothing stored counts as one
  useEffect(() => {
    const stored = [
      ...(packageById?.data?.tools ?? []),
      ...(packageById?.data?.supplies ?? []),
      ...(packageById?.data?.machines ?? []),
    ];
    if (stored.length === 0) return;
    setToolQuantities(
      Object.fromEntries(
        stored.map((item) => [
          String(item.id),
          {
            quantity: item.quantity ?? 1,
            quantityPerWorker: item.quantityPerWorker ?? 0,
          },
        ]),
      ),
    );
  }, [packageById?.data?.id]);

  // ── Unit scenarios the package is offered for (each with its price rule) ──
  const [unitScenarios, setUnitScenarios] = useState<packageUnitScenarioProps[]>([]);
  useEffect(() => {
    setUnitScenarios(packageById?.data?.unitScenarios ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [packageById?.data?.id]);

  const quantityOf = (toolId: string | number) =>
    toolQuantities[String(toolId)] ?? { quantity: 1, quantityPerWorker: 0 };

  const setQuantityOf = (
    toolId: string | number,
    patch: Partial<{ quantity: number; quantityPerWorker: number }>,
  ) =>
    setToolQuantities((current) => ({
      ...current,
      [String(toolId)]: { ...quantityOf(toolId), ...patch },
    }));

  /** Every selected item with its label, so the quantity rows can be rendered. */
  const selectedItems = [
    ...selectedToolIds.map((id) => ({
      id,
      label: toolsDDL?.data?.find((tool) => String(tool.id) === String(id)),
      group: t("TOOLS"),
    })),
    ...selectedSupplyIds.map((id) => ({
      id,
      label: suppliesDDL?.data?.find((tool) => String(tool.id) === String(id)),
      group: t("SUPPLIES"),
    })),
    ...selectedMachineIds.map((id) => ({
      id,
      label: machinesDDL?.data?.find((tool) => String(tool.id) === String(id)),
      group: t("MACHINES"),
    })),
  ];

  const addMoreRules = () => {
    rulesAppend({ value: "" });
  };

  const removeRules = (index: number) => {
    rulesRemove(index);
  };

  const handleSubmitForm = async (data: packageFormProps) => {
    // console.log(data);
    const formattedData = new FormData();
    if (id) {
      formattedData.append("id", id as string);
    }

    // Convert Rules from [{ value }] to flat array of strings
    const payload = {
      ...data,
      Rules: data.Rules?.map((item) => item.value),
      // Each extra service sends its items; the flag makes an empty list mean "none"
      ReplaceExtraServiceTools: true,
      ExtraServices: data.ExtraServices?.map((extraService) => ({
        ...extraService,
        Tools: (extraService.Tools ?? []).map((line) => ({
          ToolId: line.toolId,
          Quantity: line.quantity ?? 0,
          QuantityPerWorker: line.quantityPerWorker ?? 0,
        })),
      })),
      // Quantities of the items the package carries; the API treats a missing one as 1
      ToolQuantities: selectedItems.map((item) => ({
        ToolId: item.id,
        Quantity: quantityOf(item.id).quantity,
        QuantityPerWorker: quantityOf(item.id).quantityPerWorker,
      })),
      // Always replace: form data can't carry an empty list, so this is how "none" is sent
      ReplaceUnitScenarios: true,
      UnitScenarios: unitScenarios.map((item) => ({
        UnitScenarioId: item.unitScenarioId,
        IsPriceCustomizable: item.isPriceCustomizable,
        // left out when empty: the scenario then uses the package price
        ...(item.price != null ? { Price: item.price } : {}),
      })),
    };

    Object.entries(payload).forEach(([key, value]) => {
      if (value === null || value === undefined) return;

      if (Array.isArray(value)) {
        // Handle Arrays (PackageDetails, TransportationFees)
        value.forEach((item, index) => {
          if (typeof item === "object" && !(item instanceof File)) {
            // Loop through the sub-keys of the object
            // Result: key[index].subKey -> PackageDetails[0].NumberofRooms
            Object.entries(item).forEach(([subKey, subValue]) => {
              if (Array.isArray(subValue)) {
                // Nested arrays (e.g. CleaningAreaServiceIds) ->
                // key[index].subKey[subIndex]; objects (extra service Tools) ->
                // key[index].subKey[subIndex].field
                subValue.forEach((sub, subIndex) => {
                  if (sub !== null && typeof sub === "object") {
                    Object.entries(sub).forEach(([field, fieldValue]) => {
                      if (fieldValue === null || fieldValue === undefined) return;
                      formattedData.append(
                        `${key}[${index}].${subKey}[${subIndex}].${field}`,
                        String(fieldValue),
                      );
                    });
                    return;
                  }
                  formattedData.append(
                    `${key}[${index}].${subKey}[${subIndex}]`,
                    String(sub),
                  );
                });
              } else {
                formattedData.append(
                  `${key}[${index}].${subKey}`,
                  String(subValue),
                );
              }
            });
          } else {
            // Handle arrays of primitives or files
            formattedData.append(
              `${key}[${index}]`,
              item instanceof File ? item : String(item),
            );
          }
        });
      } else if (value instanceof File) {
        formattedData.append(key, value);
      } else if (typeof value === "object") {
        // Handle single non-file objects if any exist
        Object.entries(value).forEach(([subKey, subValue]) => {
          formattedData.append(`${key}.${subKey}`, String(subValue));
        });
      } else {
        // Handle primitives
        formattedData.append(key, String(value));
      }
    });

    // console.log(Object.fromEntries(formattedData));

    try {
      if (id) {
        await editPackage(formattedData).unwrap();
        toast.success(t("PACKAGE_UPDATED_SUCCESS"), {
          toastId: "package-updated",
        });
      } else {
        await addPackage(formattedData).unwrap();
        toast.success(t("PACKAGE_ADDED_SUCCESS"), {
          toastId: "package-added",
        });
      }
      navigate("/packages");
    } catch (error) {
      const err = error as APIErrorProps;
      err?.data?.errorMessages?.forEach((message) => {
        toast.error(message, {
          toastId: "package-error",
        });
      });
      // console.log(err?.data);
    }
  };

  const isPercentage = watch("IsPercentage");

  // useEffect(() => {
  //   if (dirtyFields.discountTypeId) {
  //     trigger("Discount");
  //   }
  // }, [discountTypeId, trigger, dirtyFields]);

  return (
    <>
      {isLoading || isFetching ? (
        <Skeleton active paragraph={{ rows: 15 }} />
      ) : (
        <div className="add-package-wrapper">
          <section className="packages-title-wrapper">
            {id ? (
              <Title title={t("EDIT_PACKAGE")} subTitle />
            ) : (
              <Title title={t("ADD_PACKAGE")} subTitle />
            )}
          </section>

          <form
            noValidate
            onSubmit={handleSubmit(handleSubmitForm)}
            className="mt-12"
          >
            <section className="grid grid-cols-1 md:grid-cols-2 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed">
              <div className="image col-span-full text-center w-full flex flex-col justify-center items-center gap-1">
                <Controller
                  control={control}
                  name="Logo"
                  render={({ field }) => (
                    <>
                      <ImgCrop rotationSlider>
                        <Upload
                          {...field}
                          listType="picture-circle"
                          fileList={fileList}
                          onChange={({ file, fileList }) => {
                            setFileList(fileList); // took fielist because it must take an array of files

                            if (file) {
                              field.onChange(file);
                            }
                          }}
                          onPreview={handlePreview}
                          beforeUpload={() => false}
                          maxCount={1}
                        >
                          {fileList.length < 1 && `+ ${t("UPLOAD")}`}
                        </Upload>
                      </ImgCrop>

                      {previewImage && (
                        <Image
                          wrapperStyle={{ display: "none" }}
                          preview={{
                            visible: previewOpen,
                            onVisibleChange: (visible) =>
                              setPreviewOpen(visible),
                            afterOpenChange: (visible) =>
                              !visible && setPreviewImage(""),
                          }}
                          src={previewImage}
                        />
                      )}
                    </>
                  )}
                />

                {errors?.Logo ? <p>{errors?.Logo?.message}</p> : null}
              </div>

              <div className="col-span-full">
                <label>
                  {t("SERVICE")}
                </label>
                <Controller
                  control={control}
                  name="packageTypeId"
                  render={({ field }) => (
                    <Select
                      {...field}
                      value={field.value || null}
                      onChange={(value) => field.onChange(value ?? "")}
                      allowClear
                      variant="filled"
                      placeholder={t("SELECT_SERVICE")}
                      className="w-full border border-[#C4C4C4] rounded-md h-10"
                      loading={isServicesLoading || isServicesFetching}
                      options={services?.data?.map((item) => ({
                        label: lang === "ar" ? item.arTitle : item.title,
                        value: item.id,
                      }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  )}
                />

                {/* Not an error: the reservation form hides such a package once a service is picked */}
                {!watch("packageTypeId") && (
                  <span className="text-sm text-gray-500">
                    {t("PACKAGE_WITHOUT_SERVICE_HINT")}
                  </span>
                )}
              </div>

              <div>
                <label>
                  {t("TITLE")} <Astrisk />
                </label>
                <Controller
                  control={control}
                  name="Title"
                  rules={{
                    required: {
                      value: true,
                      message: t("REQUIRED"),
                    },
                    pattern: {
                      value: /^[a-zA-Z0-9\s]+$/,
                      message: t("ENGLISH_LETTER"),
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      variant="filled"
                      placeholder={t("ENTER_TITLE_EN")}
                      className="placeholder:capitalize"
                      status={errors?.Title ? "error" : ""}
                    />
                  )}
                />

                {errors?.Title ? <p>{errors?.Title?.message}</p> : null}
              </div>

              <div>
                <label>
                  {t("AR_TITLE")} <Astrisk />
                </label>
                <Controller
                  control={control}
                  name="ArTitle"
                  rules={{
                    required: {
                      value: true,
                      message: t("REQUIRED"),
                    },
                    pattern: {
                      value: /^[\u0600-\u06FF0-9\s]+$/,
                      message: t("ARABIC_LETTER"),
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      variant="filled"
                      placeholder={t("ENTER_TITLE_AR")}
                      className="placeholder:capitalize"
                      status={errors?.ArTitle ? "error" : ""}
                    />
                  )}
                />

                {errors?.ArTitle ? <p>{errors?.ArTitle?.message}</p> : null}
              </div>

              <div>
                <label>
                  {t("SUB_TITLE")} <Astrisk />
                </label>
                <Controller
                  control={control}
                  name="SubTitle"
                  rules={{
                    required: {
                      value: true,
                      message: t("REQUIRED"),
                    },
                    pattern: {
                      value: /^[a-zA-Z0-9\s]+$/,
                      message: t("ENGLISH_LETTER"),
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      variant="filled"
                      placeholder={t("ENTER_SUBTITLE_EN")}
                      className="placeholder:capitalize"
                      status={errors?.SubTitle ? "error" : ""}
                    />
                  )}
                />

                {errors?.SubTitle ? <p>{errors?.SubTitle?.message}</p> : null}
              </div>

              <div>
                <label>
                  {t("AR_SUB_TITLE")} <Astrisk />
                </label>
                <Controller
                  control={control}
                  name="ArSubTitle"
                  rules={{
                    required: {
                      value: true,
                      message: t("REQUIRED"),
                    },
                    pattern: {
                      value: /^[\u0600-\u06FF0-9\s]+$/,
                      message: t("ARABIC_LETTER"),
                    },
                  }}
                  render={({ field }) => (
                    <Input
                      {...field}
                      variant="filled"
                      placeholder={t("ENTER_SUBTITLE_AR")}
                      className="placeholder:capitalize"
                      status={errors?.ArSubTitle ? "error" : ""}
                    />
                  )}
                />

                {errors?.ArSubTitle ? (
                  <p>{errors?.ArSubTitle?.message}</p>
                ) : null}
              </div>

              <div className="col-span-full">
                <label>
                  {t("DESCRIPTION")} <Astrisk />
                </label>
                <Controller
                  control={control}
                  name="Description"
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
                      placeholder={t("ENTER_DESCRIPTION")}
                      className="placeholder:capitalize"
                      status={errors?.Description ? "error" : ""}
                    />
                  )}
                />

                {errors?.Description ? (
                  <p>{errors?.Description?.message}</p>
                ) : null}
              </div>

              <div className="col-span-full grid grid-cols-1 md:grid-cols-3 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed">
                <div>
                  <label>
                    {t("NUMBER_OF_ROOMS")} <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name={`NumberofRooms`}
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        type="number"
                        min={0}
                        variant="filled"
                        placeholder={t("ENTER_NUMBER_OF_ROOMS")}
                        className="placeholder:capitalize"
                        status={errors?.NumberofRooms ? "error" : ""}
                      />
                    )}
                  />
                  {errors?.NumberofRooms && (
                    <p>{errors.NumberofRooms.message}</p>
                  )}
                </div>

                <div>
                  <label>
                    {t("NO_WORKERS")} <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name={`NumberofWorkers`}
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                    }}
                    render={({ field }) => (
                      <Select
                        {...field}
                        className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                        placeholder={t("ENTER_NUMBER_OF_WORKERS")}
                        variant="filled"
                        status={errors?.NumberofWorkers ? "error" : ""}
                        options={Array.from({ length: 21 })?.map(
                          (_, index) => ({
                            label: index + 1,
                            value: index + 1,
                          }),
                        )}
                      />
                    )}
                  />
                  {errors?.NumberofWorkers && (
                    <p>{errors.NumberofWorkers.message}</p>
                  )}
                </div>

                <div>
                  <label>
                    {t("PRICE")} <Astrisk />
                  </label>

                  <Controller
                    control={control}
                    name={`Price`}
                    rules={{
                      required: {
                        value: true,
                        message: t("REQUIRED"),
                      },
                      pattern: {
                        value: /^\d+$/,
                        message: t("ONLY_NUMBER"),
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_PRICE")}
                        className="placeholder:capitalize"
                        status={errors?.Price ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.Price ? <p>{errors?.Price?.message}</p> : null}
                </div>
              </div>

              <div className="discount-wrapper col-span-full grid grid-cols-1 md:grid-cols-2 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed">
                <div>
                  <label>{t("DISCOUNT_TYPE")}</label>
                  <Controller
                    control={control}
                    name="IsPercentage"
                    render={({ field }) => (
                      <Select
                        {...field}
                        variant="filled"
                        allowClear
                        placeholder={t("SELECT_DISCOUNT_TYPE")}
                        className="w-full border border-[#C4C4C4] rounded-md h-10"
                        onChange={(value) => {
                          field.onChange(value);
                          trigger("Discount");
                        }}
                        options={[
                          {
                            id: 1,
                            label: t("PERCENTAGE"),
                            value: "true",
                          },
                          { id: 2, label: t("AMOUNT"), value: "false" },
                        ]}
                        status={errors?.IsPercentage ? "error" : ""}
                      />
                    )}
                  />

                  {errors?.IsPercentage ? (
                    <p>{errors?.IsPercentage?.message}</p>
                  ) : null}
                </div>

                <div>
                  <label>
                    {t("DISCOUNT_VALUE")} {isPercentage ? <Astrisk /> : null}
                  </label>
                  <Controller
                    control={control}
                    name="Discount"
                    rules={{
                      validate: (value) => {
                        if (isPercentage && !value) {
                          return t("REQUIRED");
                        }
                        if (value && !/^[0-9]+$/.test(String(value))) {
                          return t("ONLY_NUMBER");
                        }
                        if (isPercentage === "true" && Number(value) > 100) {
                          return t("VALUE_LIMIT", { value: 100 });
                        }
                        return true;
                      },
                    }}
                    render={({ field }) => (
                      <Input
                        {...field}
                        variant="filled"
                        placeholder={t("ENTER_DISCOUNT_VALUE")}
                        className="placeholder:capitalize"
                        status={errors?.Discount ? "error" : ""}
                        onBlur={() => trigger("Discount")}
                      />
                    )}
                  />

                  {errors?.Discount ? <p>{errors?.Discount?.message}</p> : null}
                </div>
              </div>

              {/* <div className="transportation-fees-wrapper col-span-full grid grid-cols-1">
                <div className="col-span-full flex items-center gap-2">
                  <label className="font-medium text-lg">
                    {t("TRANSPORTATION_FEES")}
                  </label>
                  <Button
                    type="default"
                    onClick={addMoreTransportation}
                    className="bg-green-700 text-white capitalize rounded-full"
                    icon={<FaPlus size={13} />}
                    size="small"
                  />
                </div>
                {transportaionFields?.map((field, index) => (
                  <section
                    className="my-3 flex items-center gap-5 [&>div]:grow [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed"
                    key={field?.id || index}
                  >
                    <div className="basis-1/4">
                      <label>{t("CITY")}</label>

                      <Controller
                        control={control}
                        name={`TransportationFees.${index}.CityId`}
                        rules={{
                          required: {
                            value: true,
                            message: t("REQUIRED"),
                          },
                        }}
                        render={({ field }) => (
                          <Select
                            {...field}
                            className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                            placeholder="Select Country"
                            variant="filled"
                            status={
                              errors?.TransportationFees?.[index]?.CityId
                                ? "error"
                                : ""
                            }
                            loading={isCitiesLoading || isCitiesFetching}
                            options={cities?.data?.map((city) => ({
                              value: city.id,
                              label: lang === "ar" ? city.arName : city.name,
                            }))}
                          />
                        )}
                      />
                      {errors?.TransportationFees?.[index]?.CityId && (
                        <p>{errors.TransportationFees[index].CityId.message}</p>
                      )}
                    </div>

                    <div>
                      <label>{t("FEES")}</label>

                      <Controller
                        control={control}
                        name={`TransportationFees.${index}.Fee`}
                        rules={{
                          required: {
                            value: true,
                            message: t("REQUIRED"),
                          },
                          pattern: {
                            value: /^\d+$/,
                            message: t("ONLY_NUMBER"),
                          },
                        }}
                        render={({ field }) => (
                          <Input
                            {...field}
                            variant="filled"
                            placeholder="Enter Fees"
                            className="placeholder:capitalize"
                            status={
                              errors?.TransportationFees?.[index]?.Fee
                                ? "error"
                                : ""
                            }
                          />
                        )}
                      />

                      {errors?.TransportationFees?.[index]?.Fee ? (
                        <p>
                          {errors?.TransportationFees?.[index]?.Fee?.message}
                        </p>
                      ) : null}
                    </div>

                    <span className="mt-6">
                      <Button
                        type="default"
                        onClick={() => removeTransportation(index)}
                        className="bg-red-700 text-white capitalize rounded-full disabled:bg-red-700/30"
                        icon={<FaMinus />}
                        disabled={transportaionFields?.length === 1}
                      />
                    </span>
                  </section>
                ))}
              </div> */}

              {/* <div>
                <label>{t("WORKING_HOURS")}</label>
                <Controller
                  control={control}
                  name="workingHours"
                  rules={{
                    required: {
                      value: true,
                      message: t("REQUIRED"),
                    },
                    pattern: {
                      value: /^\d+$/,
                      message: t("ONLY_NUMBER"),
                    },
                  }}
                  render={({ field }) => (
                    // <Select
                    //   {...field}
                    //   className="min-h-10 border-[#C4C4C4] border rounded-md capitalize [&>.ant-select-selector]:capitalize"
                    //   variant="filled"
                    //   status={errors?.workingHours ? "error" : ""}
                    //   // defaultValue="male"
                    //   style={{ width: "100%" }}
                    //   onChange={(e) => {
                    //     field.onChange(e);
                    //     //   handleChange(e);
                    //   }}
                    //   options={[
                    //     { value: "1-2", label: "1-2" },
                    //     { value: "2-4", label: "2-4" },
                    //     { value: "4+", label: "4+" },
                    //   ]}
                    // />

                    <Input
                      {...field}
                      variant="filled"
                      placeholder="Enter working hours"
                      className="placeholder:capitalize"
                      status={errors?.workingHours ? "error" : ""}
                    />
                  )}
                />

                {errors?.workingHours ? (
                  <p>{errors?.workingHours?.message}</p>
                ) : null}
              </div>

              <div>
                <label>{t("WHAT_HAVE")}</label>
                <Controller
                  control={control}
                  name="WhatYouWillHaveOnIt"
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
                      placeholder="Enter will you have on?"
                      className="placeholder:capitalize"
                      status={errors?.WhatYouWillHaveOnIt ? "error" : ""}
                    />
                  )}
                />

                {errors?.WhatYouWillHaveOnIt ? (
                  <p>{errors?.WhatYouWillHaveOnIt?.message}</p>
                ) : null}
              </div>

              <div>
                <label>{t("WHAT_NOT_HAVE")}</label>
                <Controller
                  control={control}
                  name="WhatYouwouldntHaveOnIt"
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
                      placeholder="Enter wouldn't you have on?"
                      className="placeholder:capitalize"
                      status={errors?.WhatYouwouldntHaveOnIt ? "error" : ""}
                    />
                  )}
                />

                {errors?.WhatYouwouldntHaveOnIt ? (
                  <p>{errors?.WhatYouwouldntHaveOnIt?.message}</p>
                ) : null}
              </div> */}

              <div>
                <label className="capitalize font-medium">{t("TOOLS")}</label>
                <Controller
                  control={control}
                  name="ToolIds"
                  render={({ field }) => (
                    <Select
                      {...field}
                      mode="multiple"
                      variant="filled"
                      allowClear
                      placeholder={t("SELECT_TOOLS")}
                      className="w-full border border-[#C4C4C4] rounded-md h-10 [&_.ant-select-selection-wrap]:h-full"
                      loading={isToolsDDLLoading || isToolsDDLFetching}
                      options={toolsDDL?.data?.map((tool) => ({
                        value: tool.id,
                        label: lang === "ar" ? tool.arName : tool.name,
                      }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  )}
                />
              </div>

              <div>
                <label className="capitalize font-medium">
                  {t("SUPPLIES")}
                </label>
                <Controller
                  control={control}
                  name="SupplyIds"
                  render={({ field }) => (
                    <Select
                      {...field}
                      mode="multiple"
                      variant="filled"
                      allowClear
                      placeholder={t("SELECT_SUPPLIES")}
                      className="w-full border border-[#C4C4C4] rounded-md h-10 [&_.ant-select-selection-wrap]:h-full"
                      loading={isSuppliesDDLLoading || isSuppliesDDLFetching}
                      options={suppliesDDL?.data?.map((supply) => ({
                        value: supply.id,
                        label: lang === "ar" ? supply.arName : supply.name,
                      }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  )}
                />
              </div>

              <div>
                <label className="capitalize font-medium">
                  {t("MACHINES")}
                </label>
                <Controller
                  control={control}
                  name="MachineIds"
                  render={({ field }) => (
                    <Select
                      {...field}
                      mode="multiple"
                      variant="filled"
                      allowClear
                      placeholder={t("SELECT_MACHINES")}
                      className="w-full border border-[#C4C4C4] rounded-md h-10 [&_.ant-select-selection-wrap]:h-full"
                      loading={isMachinesDDLLoading || isMachinesDDLFetching}
                      options={machinesDDL?.data?.map((machine) => ({
                        value: machine.id,
                        label: lang === "ar" ? machine.arName : machine.name,
                      }))}
                      showSearch
                      optionFilterProp="label"
                    />
                  )}
                />
              </div>

              {/* How many of each selected item the package needs */}
              {selectedItems.length > 0 && (
                <div className="col-span-full">
                  <label className="capitalize font-medium">
                    {t("PACKAGE_TOOL_QUANTITIES")}
                  </label>
                  <p className="text-xs text-gray-400 mb-2">
                    {t("PACKAGE_TOOL_QUANTITIES_HINT")}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedItems.map((item) => (
                      <div
                        key={`${item.group}-${item.id}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[#C4C4C4] px-3 py-2"
                      >
                        <div className="flex flex-col leading-tight min-w-0">
                          <span className="truncate font-medium">
                            {(lang === "ar"
                              ? item.label?.arName || item.label?.name
                              : item.label?.name) ?? `#${item.id}`}
                          </span>
                          <span className="text-[11px] text-gray-400">{item.group}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex flex-col">
                            <span className="text-[11px] text-gray-400">
                              {t("PACKAGE_TOOL_QUANTITY")}
                            </span>
                            <InputNumber
                              min={0}
                              value={quantityOf(item.id).quantity}
                              onChange={(value) =>
                                setQuantityOf(item.id, { quantity: value ?? 0 })
                              }
                              className="w-[80px]"
                            />
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[11px] text-gray-400">
                              {t("PACKAGE_TOOL_QUANTITY_PER_WORKER")}
                            </span>
                            <InputNumber
                              min={0}
                              value={quantityOf(item.id).quantityPerWorker}
                              onChange={(value) =>
                                setQuantityOf(item.id, { quantityPerWorker: value ?? 0 })
                              }
                              className="w-[80px]"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="col-span-full [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-lg font-semibold text-[#1D1B1B] capitalize">
                    {t("RULES")}
                  </h2>
                  <Button
                    className="bg-green-600/60 hover:bg-green-600 border-green-600 text-white"
                    shape="circle"
                    size="small"
                    onClick={addMoreRules}
                    icon={<BiPlus />}
                  />
                </div>

                {rulesFields?.map((field, index) => (
                  <div key={field.id} className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center rounded-full bg-mainColor/10 px-2.5 py-0.5 text-xs font-semibold text-mainColor">
                      #{index + 1}
                    </span>
                    <Controller
                      control={control}
                      name={`Rules.${index}.value`}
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
                          placeholder={t("ENTER_RULE")}
                          className="placeholder:capitalize"
                          status={errors?.Rules?.[index]?.value ? "error" : ""}
                        />
                      )}
                    />
                    <Button
                      variant="text"
                      color="danger"
                      onClick={() => removeRules(index)}
                      icon={<BiTrash size={25} />}
                    />
                  </div>
                ))}
                {rulesFields?.map((_, index) =>
                  errors?.Rules?.[index]?.value ? (
                    <p
                      key={index}
                      className="mt-1 text-xs capitalize text-mainRed"
                    >
                      {errors?.Rules?.[index]?.value?.message}
                    </p>
                  ) : null,
                )}
              </div>

              <hr className="col-span-full my-2 border-[#C4C4C4]" />

              {/* Where the package is offered: customer application and/or dashboard */}
              <div className="col-span-full">
                <label className="capitalize font-medium block mb-1">
                  {t("PACKAGE_SHOW_IN")}
                </label>
                <div className="flex flex-wrap gap-6">
                  <Controller
                    control={control}
                    name="ShowInApp"
                    render={({ field }) => (
                      <Checkbox
                        checked={!!field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      >
                        {t("PACKAGE_SHOW_IN_APP")}
                      </Checkbox>
                    )}
                  />
                  <Controller
                    control={control}
                    name="ShowInDashboard"
                    render={({ field }) => (
                      <Checkbox
                        checked={!!field.value}
                        onChange={(e) => field.onChange(e.target.checked)}
                      >
                        {t("PACKAGE_SHOW_IN_DASHBOARD")}
                      </Checkbox>
                    )}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {t("PACKAGE_SHOW_IN_HINT")}
                </p>
              </div>

              <hr className="col-span-full my-2 border-[#C4C4C4]" />

              {/* Unit scenarios (category / sub category of the unit details) */}
              <PackageUnitScenarios
                t={t}
                lang={lang}
                value={unitScenarios}
                onChange={setUnitScenarios}
              />

              <hr className="col-span-full my-2 border-[#C4C4C4]" />

              {/* Cleaning Areas */}

              <section className="cleaning-area-wrapper col-span-full">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-[#1D1B1B] capitalize">
                    {t("CLEANING_AREA")}
                  </h2>
                  <Button
                    className="bg-green-600/60 hover:bg-green-600 border-green-600 text-white"
                    shape="circle"
                    onClick={addMoreCleaningArea}
                    icon={<BiPlus />}
                  />
                </div>

                <div className="cleaing-area-fields-wrapper mt-4">
                  {cleaningAreaFields?.map((field, index) => (
                    <div key={field.id} className="mb-5">
                      <div className="mb-2 flex items-center">
                        <span className="inline-flex items-center rounded-full bg-mainColor/10 px-2.5 py-0.5 text-xs font-semibold text-mainColor">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="flex items-center gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed">
                        <div className="grow">
                          <label>
                            {t("SELECT_CLEANING_AREA")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`CleaningAreaDetails.${index}.CleaningAreaId`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                            }}
                            render={({ field }) => (
                              <Select
                                {...field}
                                variant="filled"
                                placeholder={t("SELECT_CLEANING_AREA")}
                                className="min-h-10 border-[#C4C4C4] border rounded-md w-full"
                                status={
                                  errors?.CleaningAreaDetails?.[index]
                                    ?.CleaningAreaId
                                    ? "error"
                                    : ""
                                }
                                loading={
                                  isCleaningAreasLoading ||
                                  isCleaningAreasFetching
                                }
                                options={cleaningAreas?.data?.map((area) => ({
                                  value: area.id,
                                  label:
                                    lang === "en" ? area.name : area.arName,
                                }))}
                                showSearch
                                filterOption={(input, option) =>
                                  (option?.label ?? "")
                                    .toLowerCase()
                                    .includes(input.toLowerCase())
                                }
                              />
                            )}
                          />

                          {errors?.CleaningAreaDetails?.[index]
                            ?.CleaningAreaId ? (
                            <p>
                              {
                                errors?.CleaningAreaDetails?.[index]
                                  ?.CleaningAreaId?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        <div className="grow">
                          <label>
                            {t("NAME_EN")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`CleaningAreaDetails.${index}.Name`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^[a-zA-Z0-9\s]+$/,
                                message: t("ENGLISH_LETTER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                variant="filled"
                                placeholder={t("ENTER_NAME_EN")}
                                className="placeholder:capitalize"
                                status={
                                  errors?.CleaningAreaDetails?.[index]?.Name
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.CleaningAreaDetails?.[index]?.Name ? (
                            <p>
                              {
                                errors?.CleaningAreaDetails?.[index]?.Name
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        <div className="grow">
                          <label>
                            {t("NAME_AR")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`CleaningAreaDetails.${index}.ArName`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^[\u0600-\u06FF0-9\s]+$/,
                                message: t("ARABIC_LETTER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                variant="filled"
                                placeholder={t("ENTER_NAME_AR")}
                                className="placeholder:capitalize"
                                status={
                                  errors?.CleaningAreaDetails?.[index]?.ArName
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.CleaningAreaDetails?.[index]?.ArName ? (
                            <p>
                              {
                                errors?.CleaningAreaDetails?.[index]?.ArName
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        <div className="text-center mt-6">
                          <Button
                            variant="text"
                            color="danger"
                            onClick={() => removeCleaningArea(index)}
                            icon={<BiTrash size={35} />}
                          />
                        </div>
                      </div>

                      <div className="mt-3 [&>label]:block [&>label]:mb-1 [&>label]:capitalize [&>label]:font-medium">
                        <label>{t("CLEANING_AREA_SERVICES")}</label>
                        <Controller
                          control={control}
                          name={`CleaningAreaDetails.${index}.CleaningAreaServiceIds`}
                          render={({ field }) => (
                            <Select
                              {...field}
                              mode="multiple"
                              variant="filled"
                              allowClear
                              placeholder={t("SELECT_CLEANING_AREA_SERVICES")}
                              className="w-full border border-[#C4C4C4] rounded-md min-h-10"
                              loading={
                                isCleaningAreaServicesLoading ||
                                isCleaningAreaServicesFetching
                              }
                              options={cleaningAreaServices?.data?.map(
                                (service) => ({
                                  value: service.id,
                                  label:
                                    lang === "ar"
                                      ? service.arName
                                      : service.name,
                                }),
                              )}
                              showSearch
                              optionFilterProp="label"
                            />
                          )}
                        />
                      </div>

                      <div className="mt-3 [&>label]:block [&>label]:mb-1 [&>label]:capitalize [&>label]:font-medium [&>input]:border-[#C4C4C4] [&>input]:py-2 [&>p]:mt-1 [&>p]:text-xs [&>p]:capitalize [&>p]:text-mainRed">
                        <label>
                          {t("DESCRIPTION")} <Astrisk />
                        </label>
                        <Controller
                          control={control}
                          name={`CleaningAreaDetails.${index}.Description`}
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
                              placeholder={t("ENTER_DESCRIPTION")}
                              className="placeholder:capitalize w-full"
                              status={
                                errors?.CleaningAreaDetails?.[index]
                                  ?.Description
                                  ? "error"
                                  : ""
                              }
                            />
                          )}
                        />

                        {errors?.CleaningAreaDetails?.[index]?.Description ? (
                          <p>
                            {
                              errors?.CleaningAreaDetails?.[index]?.Description
                                ?.message
                            }
                          </p>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
                {errors?.CleaningAreaDetails?.root?.message ? (
                  <p className="text-mainRed text-xs mb-4 capitalize">
                    {errors?.CleaningAreaDetails?.root?.message}
                  </p>
                ) : null}
              </section>

              <hr className="col-span-full my-2 border-[#C4C4C4]" />

              {/* Extra Services */}

              <section className="extra-services-wrapper col-span-full">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold text-[#1D1B1B] capitalize">
                    {t("EXTRA_SERVICES")}
                  </h2>
                  <Button
                    className="bg-green-600/60 hover:bg-green-600 border-green-600 text-white"
                    shape="circle"
                    onClick={addMoreExtraServices}
                    icon={<BiPlus />}
                  />
                </div>

                <div className="extra-services-fields-wrapper mt-4">
                  {extraServicesFields?.map((field, index) => (
                    <div key={field.id} className="mb-5">
                      <div className="mb-2 flex items-center">
                        <span className="inline-flex items-center rounded-full bg-mainColor/10 px-2.5 py-0.5 text-xs font-semibold text-mainColor">
                          #{index + 1}
                        </span>
                      </div>
                      <div className="flex items-center gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:capitalize [&>div>label]:font-medium [&>div>input]:border-[#C4C4C4] [&>div>input]:py-2 [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:capitalize [&>div>p]:text-mainRed">
                        <div className="grow">
                          <label>
                            {t("NAME_EN")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`ExtraServices.${index}.Name`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^[a-zA-Z0-9\s]+$/,
                                message: t("ENGLISH_LETTER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                variant="filled"
                                placeholder={t("ENTER_NAME_EN")}
                                className="placeholder:capitalize"
                                status={
                                  errors?.ExtraServices?.[index]?.Name
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.ExtraServices?.[index]?.Name ? (
                            <p>
                              {errors?.ExtraServices?.[index]?.Name?.message}
                            </p>
                          ) : null}
                        </div>

                        <div className="grow">
                          <label>
                            {t("NAME_AR")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`ExtraServices.${index}.ArName`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^[\u0600-\u06FF0-9\s]+$/,
                                message: t("ARABIC_LETTER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                variant="filled"
                                placeholder={t("ENTER_NAME_AR")}
                                className="placeholder:capitalize"
                                status={
                                  errors?.ExtraServices?.[index]?.ArName
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.ExtraServices?.[index]?.ArName ? (
                            <p>
                              {errors?.ExtraServices?.[index]?.ArName?.message}
                            </p>
                          ) : null}
                        </div>

                        <div className="grow">
                          <label>
                            {t("PRICE")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`ExtraServices.${index}.Price`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^\d+$/,
                                message: t("ONLY_NUMBER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                variant="filled"
                                placeholder={t("ENTER_PRICE")}
                                status={
                                  errors?.ExtraServices?.[index]?.Price
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.ExtraServices?.[index]?.Price ? (
                            <p>
                              {errors?.ExtraServices?.[index]?.Price?.message}
                            </p>
                          ) : null}
                        </div>

                        <div className="grow">
                          <label>
                            {t("EXTRA_WORKERS")} <Astrisk />
                          </label>
                          <Controller
                            control={control}
                            name={`ExtraServices.${index}.numberOfWorkers`}
                            rules={{
                              required: {
                                value: true,
                                message: t("REQUIRED"),
                              },
                              pattern: {
                                value: /^\d+$/,
                                message: t("ONLY_NUMBER"),
                              },
                            }}
                            render={({ field }) => (
                              <Input
                                {...field}
                                type="number"
                                variant="filled"
                                placeholder={t("ENTER_NUMBER_OF_WORKERS")}
                                status={
                                  errors?.ExtraServices?.[index]
                                    ?.numberOfWorkers
                                    ? "error"
                                    : ""
                                }
                              />
                            )}
                          />

                          {errors?.ExtraServices?.[index]?.numberOfWorkers ? (
                            <p>
                              {
                                errors?.ExtraServices?.[index]?.numberOfWorkers
                                  ?.message
                              }
                            </p>
                          ) : null}
                        </div>

                        <div className="text-center mt-6">
                          <Button
                            variant="text"
                            color="danger"
                            onClick={() => removeExtraServices(index)}
                            icon={<BiTrash size={35} />}
                          />
                        </div>
                      </div>

                      {/* Tools / supplies / machines this extra service brings, like its workers */}
                      <div className="mt-3">
                        <label className="block mb-1 font-medium capitalize">
                          {t("EXTRA_SERVICE_TOOLS")}
                        </label>
                        <p className="text-xs text-gray-400 mb-2">
                          {t("EXTRA_SERVICE_TOOLS_HINT")}
                        </p>
                        <Controller
                          control={control}
                          name={`ExtraServices.${index}.Tools`}
                          render={({ field }) => (
                            <ExtraToolsPicker
                              value={field.value ?? []}
                              onChange={field.onChange}
                              lang={lang}
                              showPerWorker
                            />
                          )}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                {errors?.ExtraServices?.root?.message ? (
                  <p className="text-mainRed text-xs mb-4 capitalize">
                    {errors?.ExtraServices?.root?.message}
                  </p>
                ) : null}
              </section>
            </section>

            <section className="w-full mt-6 flex items-center justify-center">
              <Button
                htmlType="submit"
                className="lg:min-w-[200px] p-5 border border-mainColor bg-transparent text-mainColor hover:bg-mainColor hover:text-white capitalize"
                loading={isEditPackageLoading || isAddPackageLoading}
              >
                {t("SUBMIT")}
              </Button>
            </section>
          </form>
        </div>
      )}
    </>
  );
}
