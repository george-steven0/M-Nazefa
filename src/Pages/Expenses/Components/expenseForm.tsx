import { Button, DatePicker, Input, InputNumber, Modal, Select } from "antd";
import { Controller, useForm } from "react-hook-form";
import type { TFunction } from "i18next";
import { toast } from "react-toastify";
import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import dayjs, { type Dayjs } from "dayjs";
import type { expenseProps } from "../../../components/Utilities/Types/types";
import { handleApiError, egyptNow } from "../../../components/Utilities/helper";
import {
  useAddExpenseMutation,
  useEditExpenseMutation,
  useGetExpensesItemsDDLQuery,
  useGetResponsibleUsersDDLQuery,
} from "../../../components/APIs/Expenses/EXPENSES_QUERY";

type expenseFormProps = {
  open: boolean;
  close: () => void;
  t: TFunction;
  data?: expenseProps;
  type: "add" | "edit";
};

type formValues = {
  id?: number | string;
  date: Dayjs | null;
  expensesItemId?: number;
  description?: string;
  amount?: number | null;
  note?: string;
  responsibleBy?: string;
};

const emptyValues = (): formValues => ({
  date: egyptNow(),
  expensesItemId: undefined,
  description: "",
  amount: null,
  note: "",
  responsibleBy: undefined,
});

const ExpenseForm = ({ open, close, t, data, type }: expenseFormProps) => {
  const [addExpense, { isLoading: addLoading }] = useAddExpenseMutation();
  const [editExpense, { isLoading: editLoading }] = useEditExpenseMutation();
  const { data: itemsRes, isLoading: itemsLoading } = useGetExpensesItemsDDLQuery(undefined, { skip: !open });
  const { data: usersRes, isLoading: usersLoading } = useGetResponsibleUsersDDLQuery(undefined, { skip: !open });

  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith("ar");

  const itemOptions = (itemsRes?.data ?? []).map((i) => ({
    value: Number(i.id),
    label: (isArabic && i.arName) || i.name,
  }));
  // An expense can keep an item that was deactivated since; show it so the select isn't blank
  if (data?.expensesItemId && !itemOptions.some((o) => o.value === data.expensesItemId)) {
    itemOptions.push({
      value: data.expensesItemId,
      label: (isArabic && data.expensesItemArName) || data.expensesItemName || String(data.expensesItemId),
    });
  }

  const userOptions = (usersRes?.data ?? []).map((u) => ({ value: String(u.id), label: u.name }));
  if (data?.responsibleBy && !userOptions.some((o) => o.value === data.responsibleBy)) {
    userOptions.push({ value: data.responsibleBy, label: data.responsibleByName || data.responsibleBy });
  }

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<formValues>({ defaultValues: emptyValues() });

  useEffect(() => {
    if (!open) return;
    reset(
      type === "edit" && data
        ? {
            id: data.id,
            date: data.date ? dayjs(data.date) : egyptNow(),
            expensesItemId: data.expensesItemId,
            description: data.description ?? "",
            amount: data.amount ?? null,
            note: data.note ?? "",
            responsibleBy: data.responsibleBy,
          }
        : emptyValues(),
    );
  }, [open, type, data, reset]);

  const submitForm = async (values: formValues) => {
    const payload: expenseProps = {
      id: values.id,
      // A day, not an instant: no time / timezone shift
      date: values.date!.format("YYYY-MM-DD"),
      expensesItemId: values.expensesItemId,
      description: values.description || null,
      amount: values.amount ?? 0,
      note: values.note || null,
      responsibleBy: values.responsibleBy,
    };
    try {
      if (type === "add") {
        await addExpense(payload).unwrap();
        toast.success(t("EXPENSE_ADDED_SUCCESS"));
      } else {
        await editExpense(payload).unwrap();
        toast.success(t("EXPENSE_UPDATED_SUCCESS"));
      }
      close();
    } catch (error) {
      handleApiError(error, type === "add" ? t("EXPENSE_ADD_FAILED") : t("EXPENSE_UPDATE_FAILED"));
    }
  };

  const errorText = (message?: string) =>
    message ? <p className="text-mainRed text-xs mt-1">{message}</p> : null;

  return (
    <Modal
      title={type === "add" ? t("ADD_EXPENSE") : t("EDIT_EXPENSE")}
      open={open}
      onCancel={close}
      footer={null}
      width={640}
      destroyOnHidden
    >
      <form noValidate onSubmit={handleSubmit(submitForm)}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:font-medium">
          <div>
            <label>{t("DATE")}</label>
            <Controller
              control={control}
              name="date"
              rules={{ required: { value: true, message: t("REQUIRED") } }}
              render={({ field }) => (
                <DatePicker
                  value={field.value}
                  onChange={field.onChange}
                  allowClear={false}
                  className="w-full min-h-10"
                  status={errors?.date ? "error" : ""}
                />
              )}
            />
            {errorText(errors?.date?.message)}
          </div>

          <div>
            <label>{t("EXPENSES_ITEM")}</label>
            <Controller
              control={control}
              name="expensesItemId"
              rules={{ required: { value: true, message: t("REQUIRED") } }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onChange={field.onChange}
                  options={itemOptions}
                  loading={itemsLoading}
                  showSearch
                  optionFilterProp="label"
                  placeholder={t("SELECT_EXPENSES_ITEM")}
                  className="w-full min-h-10"
                  status={errors?.expensesItemId ? "error" : ""}
                />
              )}
            />
            {errorText(errors?.expensesItemId?.message)}
          </div>

          <div>
            <label>{t("AMOUNT")}</label>
            <Controller
              control={control}
              name="amount"
              rules={{
                required: { value: true, message: t("REQUIRED") },
                validate: (v) => (v ?? 0) > 0 || t("EXPENSE_AMOUNT_POSITIVE"),
              }}
              render={({ field }) => (
                <InputNumber
                  value={field.value}
                  onChange={field.onChange}
                  min={0}
                  step={1}
                  className="w-full min-h-10 flex items-center"
                  status={errors?.amount ? "error" : ""}
                />
              )}
            />
            {errorText(errors?.amount?.message)}
          </div>

          <div>
            <label>{t("EXPENSE_RESPONSIBLE_BY")}</label>
            <Controller
              control={control}
              name="responsibleBy"
              rules={{ required: { value: true, message: t("REQUIRED") } }}
              render={({ field }) => (
                <Select
                  value={field.value}
                  onChange={field.onChange}
                  options={userOptions}
                  loading={usersLoading}
                  showSearch
                  optionFilterProp="label"
                  placeholder={t("SELECT_EXPENSE_RESPONSIBLE")}
                  className="w-full min-h-10"
                  status={errors?.responsibleBy ? "error" : ""}
                />
              )}
            />
            {errorText(errors?.responsibleBy?.message)}
          </div>

          <div className="sm:col-span-2">
            <label>{t("DESCRIPTION")}</label>
            <Controller
              control={control}
              name="description"
              render={({ field }) => <Input {...field} maxLength={500} variant="filled" />}
            />
          </div>

          <div className="sm:col-span-2">
            <label>{t("NOTES")}</label>
            <Controller
              control={control}
              name="note"
              render={({ field }) => <Input.TextArea {...field} rows={3} maxLength={1000} variant="filled" />}
            />
          </div>
        </div>

        <div className="w-full flex justify-between [&>button]:min-w-[120px] [&>button]:py-5 mt-8">
          <Button onClick={close}>{t("CLOSE")}</Button>
          <Button htmlType="submit" className="bg-mainColor text-white border-none" loading={addLoading || editLoading}>
            {type === "add" ? t("SUBMIT") : t("UPDATE")}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default ExpenseForm;
