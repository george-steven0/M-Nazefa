import { useEffect } from "react";
import { Button, Input, Modal, Select } from "antd";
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
import { handleApiError } from "../../../components/Utilities/helper";
import type {
  leadFormProps,
  leadProps,
  seedersProps,
} from "../../../components/Utilities/Types/types";

type leadFormModalProps = {
  open: boolean;
  close: () => void;
  /** The lead to edit; empty to add a new one */
  lead?: leadProps;
};

const emptyLead: leadFormProps = {
  fullName: "",
  phoneNumber: "",
  cityId: null,
  areaId: null,
  generalNotes: "",
  layoutNotes: "",
};

// A potential customer: only the basics, the rest is filled in when they become a customer
const LeadForm = ({ open, close, lead }: leadFormModalProps) => {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const [addLead, { isLoading: addLoading }] = useAddLeadMutation();
  const [editLead, { isLoading: editLoading }] = useEditLeadMutation();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<leadFormProps>({ defaultValues: emptyLead });

  const cityId = watch("cityId");
  const { data: cities, isFetching: citiesLoading } = useGetCitiesQuery(open ? {} : skipToken);
  const { data: areas, isFetching: areasLoading } = useGetAreasQuery(
    open && cityId ? { cityId: String(cityId) } : skipToken,
  );

  useEffect(() => {
    if (!open) return;
    reset(
      lead
        ? {
            id: lead.id,
            fullName: lead.fullName,
            phoneNumber: lead.phoneNumber,
            cityId: lead.cityId,
            areaId: lead.areaId ?? null,
            generalNotes: lead.generalNotes ?? "",
            layoutNotes: lead.layoutNotes ?? "",
          }
        : emptyLead,
    );
  }, [open, lead, reset]);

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
    <Modal
      title={lead ? t("EDIT_LEAD") : t("ADD_LEAD")}
      open={open}
      onCancel={close}
      footer={null}
      destroyOnHidden
    >
      <form noValidate onSubmit={handleSubmit(submitForm)}>
        <div className="grid grid-cols-1 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:font-medium [&>div>label]:capitalize [&>div>p]:text-mainRed [&>div>p]:text-xs [&>div>p]:mt-1">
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

          <div>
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
    </Modal>
  );
};

export default LeadForm;
