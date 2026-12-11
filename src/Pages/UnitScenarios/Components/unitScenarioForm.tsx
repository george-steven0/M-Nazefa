import { Button, Checkbox, Input, InputNumber, Modal, Select } from "antd";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { TFunction } from "i18next";
import { useEffect, useMemo } from "react";
import { toast } from "react-toastify";
import type { unitScenarioProps } from "../../../components/Utilities/Types/types";
import { handleApiError } from "../../../components/Utilities/helper";
import {
  useAddUnitScenarioMutation,
  useEditUnitScenarioMutation,
} from "../../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import { useGetAllServicesQuery } from "../../../components/APIs/Services/SERVICES_QUERY";
import { useAppSelector } from "../../../components/APIs/store";

type unitScenarioFormProps = {
  open: boolean;
  close: () => void;
  t: TFunction;
  type: "add" | "edit";
  /** Item being edited */
  data?: unitScenarioProps;
  /** Parent to add under (add mode) */
  parentId?: number | null;
  /** Every item, to pick a parent from */
  all: unitScenarioProps[];
};

const UnitScenarioForm = ({
  open,
  close,
  t,
  type,
  data,
  parentId,
  all,
}: unitScenarioFormProps) => {
  const { lang } = useAppSelector((state) => state?.lang);
  const [addUnitScenario, { isLoading: addLoading }] =
    useAddUnitScenarioMutation();
  const [editUnitScenario, { isLoading: editLoading }] =
    useEditUnitScenarioMutation();
  const { data: services } = useGetAllServicesQuery();

  const defaultValues = useMemo<unitScenarioProps>(
    () =>
      type === "edit" && data
        ? { ...data }
        : {
            parentId: parentId ?? null,
            name: "",
            arName: "",
            question: "",
            arQuestion: "",
            code: "",
            sortOrder: 0,
            marksRodents: false,
            marksInsects: false,
            isActive: true,
            serviceId: null,
          },
    [type, data, parentId],
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<unitScenarioProps>({ defaultValues });

  useEffect(() => {
    if (open) reset(defaultValues);
  }, [open, defaultValues, reset]);

  const selectedParentId = useWatch({ control, name: "parentId" });

  // An item can't be moved under itself or one of its own sub items
  const blockedParents = useMemo(() => {
    if (type !== "edit" || !data?.id) return new Set<number>();
    const blocked = new Set<number>([data.id]);
    let grew = true;
    while (grew) {
      grew = false;
      all.forEach((item) => {
        if (item.id && item.parentId && blocked.has(item.parentId) && !blocked.has(item.id)) {
          blocked.add(item.id);
          grew = true;
        }
      });
    }
    return blocked;
  }, [type, data, all]);

  const parentOptions = all
    .filter((item) => item.id && !blockedParents.has(item.id))
    .map((item) => ({
      value: item.id,
      label: lang === "ar" ? item.arPath || item.path : item.path,
    }));

  const handleClose = () => {
    reset(defaultValues);
    close();
  };

  const submitForm = async (values: unitScenarioProps) => {
    const payload: unitScenarioProps = {
      ...values,
      parentId: values.parentId || null,
      serviceId: values.parentId ? null : values.serviceId || null,
      sortOrder: Number(values.sortOrder) || 0,
    };
    try {
      if (type === "add") {
        await addUnitScenario(payload).unwrap();
        toast.success(t("UNIT_SCENARIO_ADDED_SUCCESS"));
      } else {
        await editUnitScenario({ ...payload, id: data?.id }).unwrap();
        toast.success(t("UNIT_SCENARIO_UPDATED_SUCCESS"));
      }
      handleClose();
    } catch (error) {
      handleApiError(error, t("SOMETHING_WENT_WRONG"));
    }
  };

  return (
    <Modal
      title={type === "add" ? t("ADD_UNIT_SCENARIO") : t("EDIT_UNIT_SCENARIO")}
      open={open}
      onCancel={handleClose}
      footer={null}
      width={640}
      destroyOnHidden
    >
      <form noValidate onSubmit={handleSubmit(submitForm)}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:font-medium [&>div>p]:mt-1 [&>div>p]:text-xs [&>div>p]:text-mainRed">
          <div className="md:col-span-2">
            <label>{t("UNIT_SCENARIO_PARENT")}</label>
            <Controller
              control={control}
              name="parentId"
              render={({ field }) => (
                <Select
                  {...field}
                  value={field.value ?? null}
                  allowClear
                  showSearch
                  optionFilterProp="label"
                  variant="filled"
                  className="w-full min-h-10"
                  placeholder={t("UNIT_SCENARIO_ROOT")}
                  options={parentOptions}
                  onChange={(value) => field.onChange(value ?? null)}
                />
              )}
            />
            <span className="text-xs text-gray-400">
              {t("UNIT_SCENARIO_PARENT_HINT")}
            </span>
          </div>

          <div>
            <label>{t("NAME_EN")}</label>
            <Controller
              control={control}
              name="name"
              rules={{ required: { value: true, message: t("REQUIRED") } }}
              render={({ field }) => (
                <Input
                  {...field}
                  variant="filled"
                  status={errors?.name ? "error" : ""}
                />
              )}
            />
            {errors?.name && <p>{errors.name.message}</p>}
          </div>

          <div>
            <label>{t("NAME_AR")}</label>
            <Controller
              control={control}
              name="arName"
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} variant="filled" dir="rtl" />
              )}
            />
          </div>

          <div>
            <label>{t("UNIT_SCENARIO_QUESTION_EN")}</label>
            <Controller
              control={control}
              name="question"
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} variant="filled" />
              )}
            />
          </div>

          <div>
            <label>{t("UNIT_SCENARIO_QUESTION_AR")}</label>
            <Controller
              control={control}
              name="arQuestion"
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} variant="filled" dir="rtl" />
              )}
            />
          </div>
          <span className="md:col-span-2 -mt-2 text-xs text-gray-400">
            {t("UNIT_SCENARIO_QUESTION_HINT")}
          </span>

          {!selectedParentId && (
            <div>
              <label>{t("SERVICE")}</label>
              <Controller
                control={control}
                name="serviceId"
                render={({ field }) => (
                  <Select
                    {...field}
                    value={field.value ?? null}
                    allowClear
                    variant="filled"
                    className="w-full min-h-10"
                    placeholder={t("ALL_SERVICES")}
                    options={services?.data?.map((service) => ({
                      value: service.id,
                      label: lang === "ar" ? service.arTitle : service.title,
                    }))}
                    onChange={(value) => field.onChange(value ?? null)}
                  />
                )}
              />
            </div>
          )}

          <div>
            <label>{t("UNIT_SCENARIO_CODE")}</label>
            <Controller
              control={control}
              name="code"
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} variant="filled" placeholder="closed_lt_6m" />
              )}
            />
          </div>

          <div>
            <label>{t("SORT_ORDER")}</label>
            <Controller
              control={control}
              name="sortOrder"
              render={({ field }) => (
                <InputNumber {...field} min={0} variant="filled" className="w-full" />
              )}
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-6">
            <Controller
              control={control}
              name="marksRodents"
              render={({ field }) => (
                <Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)}>
                  {t("UNIT_SCENARIO_MARKS_RODENTS")}
                </Checkbox>
              )}
            />
            <Controller
              control={control}
              name="marksInsects"
              render={({ field }) => (
                <Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)}>
                  {t("UNIT_SCENARIO_MARKS_INSECTS")}
                </Checkbox>
              )}
            />
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => (
                <Checkbox checked={!!field.value} onChange={(e) => field.onChange(e.target.checked)}>
                  {t("ACTIVE")}
                </Checkbox>
              )}
            />
          </div>
        </div>

        <div className="w-full flex justify-between [&>button]:min-w-[120px] [&>button]:py-5 mt-8">
          <Button onClick={handleClose}>{t("CLOSE")}</Button>
          <Button
            htmlType="submit"
            className="bg-mainColor text-white border-none"
            loading={addLoading || editLoading}
          >
            {type === "add" ? t("SUBMIT") : t("UPDATE")}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default UnitScenarioForm;
