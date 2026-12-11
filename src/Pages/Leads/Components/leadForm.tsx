import { useState } from "react";
import { Button, DatePicker, Input, Modal, Radio, Select } from "antd";
import dayjs from "dayjs";
import { Controller, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import { skipToken } from "@reduxjs/toolkit/query";
import Astrisk from "../../../components/Common/Astrisk/astrisk";
import { useAppSelector } from "../../../components/APIs/store";
import {
  useAddLeadMutation,
  useEditLeadMutation,
} from "../../../components/APIs/Leads/LEADS_QUERY";
import {
  useGetAreasQuery,
  useGetCitiesQuery,
} from "../../../components/APIs/Seeders/SEEDERS_RTK_QUERY";
import { useGetUnitScenarioPackagesQuery } from "../../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import UnitScenarioWizard from "../../Reservations/Components/unitScenarioWizard";
import { handleApiError } from "../../../components/Utilities/helper";
import type {
  leadFormProps,
  leadProps,
  seedersProps,
  unitScenarioTreeNode,
} from "../../../components/Utilities/Types/types";

type leadFormModalProps = {
  open: boolean;
  close: () => void;
  /** The lead to edit; empty to add a new one */
  lead?: leadProps;
};

const DAY = "YYYY-MM-DD";

const toFormValues = (lead?: leadProps): leadFormProps => ({
  id: lead?.id,
  fullName: lead?.fullName ?? "",
  phoneNumber: lead?.phoneNumber ?? "",
  cityId: lead?.cityId ?? null,
  areaId: lead?.areaId ?? null,
  generalNotes: lead?.generalNotes ?? "",
  layoutNotes: lead?.layoutNotes ?? "",
  isOldCustomer: lead?.isOldCustomer ?? false,
  isReservation: lead?.isReservation ?? false,
  preferredDays: lead?.preferredDays ?? [],
  unitScenarioId: lead?.unitScenarioId ?? null,
  packageId: lead?.packageId ?? null,
});

// A potential customer: only the basics, the rest is filled in when they become a customer
const LeadForm = ({ open, close, lead }: leadFormModalProps) => {
  const { t } = useTranslation();
  return (
    <Modal
      title={lead ? t("EDIT_LEAD") : t("ADD_LEAD")}
      open={open}
      onCancel={close}
      footer={null}
      width={720}
      destroyOnHidden
    >
      {/* Mounted on every opening, so each one starts from the lead's own values */}
      <LeadFormBody close={close} lead={lead} />
    </Modal>
  );
};

const LeadFormBody = ({ close, lead }: Omit<leadFormModalProps, "open">) => {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const [addLead, { isLoading: addLoading }] = useAddLeadMutation();
  const [editLead, { isLoading: editLoading }] = useEditLeadMutation();

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<leadFormProps>({ defaultValues: toFormValues(lead) });

  const cityId = watch("cityId");
  const { data: cities, isFetching: citiesLoading } = useGetCitiesQuery({});
  const { data: areas, isFetching: areasLoading } = useGetAreasQuery(
    cityId ? { cityId: String(cityId) } : skipToken,
  );

  // Unit details are optional. Until a final answer is reached, the form keeps what the lead has, so
  // saving before the questions load (or after one of them is removed) doesn't wipe it.
  const [unitScenario, setUnitScenario] = useState<unitScenarioTreeNode | null>(null);
  const packageId = watch("packageId");
  const {
    data: scenarioPackages,
    isFetching: packagesLoading,
    isError: packagesError,
  } = useGetUnitScenarioPackagesQuery(
    unitScenario ? { unitScenarioId: unitScenario.id } : skipToken,
  );
  const packages = scenarioPackages?.data ?? [];

  const handleUnitScenarioChange = (leaf: unitScenarioTreeNode | null) => {
    if (leaf?.id === unitScenario?.id) return;
    setUnitScenario(leaf);
    setValue("unitScenarioId", leaf?.id ?? null);
    // The packages depend on the answers; going back to the saved answers brings the saved package back
    setValue("packageId", leaf && leaf.id === lead?.unitScenarioId ? (lead.packageId ?? null) : null);
  };

  const isSavedPackage =
    !!packageId && packageId === lead?.packageId && unitScenario?.id === lead?.unitScenarioId;
  const packageOptions = packages.map((item) => ({
    value: item.packageId,
    label: (lang === "ar" ? item.arTitle || item.title : item.title) ?? "",
  }));
  // The saved package may no longer be offered: keep showing its name
  if (isSavedPackage && !packageOptions.some((option) => option.value === packageId))
    packageOptions.push({
      value: packageId,
      label: (lang === "ar" ? lead?.packageArTitle || lead?.packageTitle : lead?.packageTitle) ?? "",
    });
  // A saved choice keeps the price the customer was told (the API does the same)
  const estimatedPrice = isSavedPackage
    ? lead?.estimatedPrice
    : packages.find((item) => item.packageId === packageId)?.estimatedPrice;

  const toOptions = (items?: seedersProps[]) =>
    items?.map((item) => ({
      value: Number(item.id),
      label: lang === "ar" ? item.arName || item.name : item.name,
    }));

  const submitForm = async (values: leadFormProps) => {
    const body = { ...values, areaId: values.areaId ?? null };
    try {
      if (lead) {
        await editLead(body).unwrap();
        toast.success(t("LEAD_UPDATED_SUCCESS"));
      } else {
        await addLead(body).unwrap();
        toast.success(t("LEAD_ADDED_SUCCESS"));
      }
      close();
    } catch (error) {
      handleApiError(error, t("LEAD_SAVE_FAILED"));
    }
  };

  const required = { value: true, message: t("REQUIRED") };

  return (
      <form noValidate onSubmit={handleSubmit(submitForm)}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:font-medium [&>div>label]:capitalize [&>div>p]:text-mainRed [&>div>p]:text-xs [&>div>p]:mt-1">
          <div>
            <label>
              {t("FULL_NAME")}
              <Astrisk />
            </label>
            <Controller
              control={control}
              name="fullName"
              rules={{ required, validate: (value) => !!value.trim() || t("REQUIRED") }}
              render={({ field }) => (
                <Input
                  {...field}
                  variant="filled"
                  maxLength={200}
                  placeholder={t("ENTER_LEAD_NAME")}
                  status={errors.fullName ? "error" : ""}
                />
              )}
            />
            {errors.fullName ? <p>{errors.fullName.message}</p> : null}
          </div>

          <div>
            <label>
              {t("LEAD_MOBILE")}
              <Astrisk />
            </label>
            <Controller
              control={control}
              name="phoneNumber"
              rules={{
                required,
                pattern: { value: /^\d+$/, message: t("ONLY_NUMBER") },
                minLength: { value: 11, message: t("MIN_LENGTH", { length: 11 }) },
              }}
              render={({ field }) => (
                <Input
                  {...field}
                  variant="filled"
                  maxLength={15}
                  inputMode="numeric"
                  placeholder={t("ENTER_PHONE_NUMBER")}
                  status={errors.phoneNumber ? "error" : ""}
                />
              )}
            />
            {errors.phoneNumber ? <p>{errors.phoneNumber.message}</p> : null}
          </div>

          <div>
            <label>
              {t("CITY")}
              <Astrisk />
            </label>
            <Controller
              control={control}
              name="cityId"
              rules={{ required }}
              render={({ field }) => (
                <Select
                  {...field}
                  className="w-full"
                  variant="filled"
                  placeholder={t("SELECT_CITY")}
                  status={errors.cityId ? "error" : ""}
                  loading={citiesLoading}
                  options={toOptions(cities?.data)}
                  showSearch
                  optionFilterProp="label"
                  onChange={(value) => {
                    field.onChange(value);
                    setValue("areaId", null);
                  }}
                />
              )}
            />
            {errors.cityId ? <p>{errors.cityId.message}</p> : null}
          </div>

          <div>
            <label>{t("LEAD_AREA_OPTIONAL")}</label>
            <Controller
              control={control}
              name="areaId"
              render={({ field }) => (
                <Select
                  {...field}
                  className="w-full"
                  variant="filled"
                  placeholder={t("SELECT_AREA")}
                  disabled={!cityId}
                  loading={areasLoading}
                  // While another city's areas load, don't offer the previous ones
                  options={areasLoading ? [] : toOptions(areas?.data)}
                  showSearch
                  allowClear
                  optionFilterProp="label"
                />
              )}
            />
          </div>

          <div>
            <label>{t("LEAD_CUSTOMER_KIND")}</label>
            <Controller
              control={control}
              name="isOldCustomer"
              render={({ field }) => (
                <Radio.Group
                  {...field}
                  optionType="button"
                  buttonStyle="solid"
                  options={[
                    { value: false, label: t("LEAD_NEW_CUSTOMER") },
                    { value: true, label: t("LEAD_OLD_CUSTOMER") },
                  ]}
                />
              )}
            />
          </div>

          <div>
            <label>{t("LEAD_REQUEST_KIND")}</label>
            <Controller
              control={control}
              name="isReservation"
              render={({ field }) => (
                <Radio.Group
                  {...field}
                  optionType="button"
                  buttonStyle="solid"
                  options={[
                    { value: false, label: t("LEAD_INQUIRY") },
                    { value: true, label: t("LEAD_RESERVATION") },
                  ]}
                />
              )}
            />
          </div>

          <UnitScenarioWizard
            t={t}
            lang={lang}
            initialAnswers={lead?.unitAnswers}
            onChange={handleUnitScenarioChange}
            incompleteHint={t("LEAD_UNIT_DETAILS_HINT")}
          />

          {unitScenario && (
            <div className="col-span-full">
              <label>{t("LEAD_PACKAGE_OPTIONAL")}</label>
              <Controller
                control={control}
                name="packageId"
                render={({ field }) => (
                  <Select
                    {...field}
                    className="w-full"
                    variant="filled"
                    placeholder={t("SELECT_PACKAGE")}
                    loading={packagesLoading}
                    options={packagesLoading ? [] : packageOptions}
                    onChange={(value) => field.onChange(value ?? null)}
                    showSearch
                    allowClear
                    optionFilterProp="label"
                  />
                )}
              />
              {!packagesLoading && !packagesError && packageOptions.length === 0 ? (
                <p>{t("UNIT_SCENARIO_NO_PACKAGES")}</p>
              ) : null}
              {packageId && estimatedPrice != null ? (
                <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-[#F5F5F5] px-4 py-3">
                  <span>{t("LEAD_ESTIMATED_PRICE")}</span>
                  <strong className="text-lg">
                    {estimatedPrice.toLocaleString("en-US")} {t("EGP")}
                  </strong>
                  <span className="w-full text-xs text-gray-500">
                    {t("LEAD_ESTIMATED_PRICE_HINT")}
                  </span>
                </div>
              ) : null}
            </div>
          )}

          <div className="col-span-full">
            <label>{t("LEAD_PREFERRED_DAYS")}</label>
            <Controller
              control={control}
              name="preferredDays"
              render={({ field }) => (
                <DatePicker
                  multiple
                  className="w-full"
                  variant="filled"
                  format="DD/MM/YYYY"
                  placeholder={t("LEAD_SELECT_DAYS")}
                  value={field.value.map((day) => dayjs(day, DAY))}
                  onChange={(days) =>
                    field.onChange((days ?? []).map((day) => day.format(DAY)))
                  }
                  // onChange waits for the calendar to close; this saves each day as it is picked
                  onCalendarChange={(days) =>
                    field.onChange(
                      (Array.isArray(days) ? days : [days]).flatMap((day) =>
                        day ? [day.format(DAY)] : [],
                      ),
                    )
                  }
                  onBlur={field.onBlur}
                  disabledDate={(day) => day.isBefore(dayjs(), "day")}
                />
              )}
            />
          </div>

          <div className="col-span-full">
            <label>{t("LEAD_GENERAL_NOTES")}</label>
            <Controller
              control={control}
              name="generalNotes"
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  variant="filled"
                  placeholder={t("ENTER_GENERAL_NOTES")}
                  autoSize={{ minRows: 3, maxRows: 10 }}
                />
              )}
            />
          </div>

          <div className="col-span-full">
            <label>{t("LEAD_LAYOUT_NOTES")}</label>
            <Controller
              control={control}
              name="layoutNotes"
              render={({ field }) => (
                <Input.TextArea
                  {...field}
                  variant="filled"
                  placeholder={t("ENTER_LEAD_LAYOUT_NOTES")}
                  autoSize={{ minRows: 3, maxRows: 10 }}
                />
              )}
            />
          </div>
        </div>

        <div className="w-full flex justify-between [&>button]:min-w-[120px] [&>button]:py-5 mt-8">
          <Button onClick={close}>{t("CLOSE")}</Button>
          <Button
            htmlType="submit"
            className="bg-mainColor text-white border-none capitalize"
            loading={addLoading || editLoading}
          >
            {lead ? t("UPDATE") : t("SUBMIT")}
          </Button>
        </div>
      </form>
  );
};

export default LeadForm;
