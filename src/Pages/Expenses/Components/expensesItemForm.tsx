import { Button, Input, Modal, Switch } from "antd";
import { Controller, useForm } from "react-hook-form";
import type { TFunction } from "i18next";
import { toast } from "react-toastify";
import { useEffect } from "react";
import type { expensesItemProps } from "../../../components/Utilities/Types/types";
import { handleApiError } from "../../../components/Utilities/helper";
import {
  useAddExpensesItemMutation,
  useEditExpensesItemMutation,
} from "../../../components/APIs/Expenses/EXPENSES_QUERY";

type expensesItemFormProps = {
  open: boolean;
  close: () => void;
  t: TFunction;
  data?: expensesItemProps;
  type: "add" | "edit";
};

const emptyItem: expensesItemProps = { name: "", arName: "", isActive: true };

const ExpensesItemForm = ({ open, close, t, data, type }: expensesItemFormProps) => {
  const [addItem, { isLoading: addLoading }] = useAddExpensesItemMutation();
  const [editItem, { isLoading: editLoading }] = useEditExpensesItemMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<expensesItemProps>({ defaultValues: emptyItem });

  useEffect(() => {
    if (!open) return;
    reset(
      type === "edit" && data
        ? { id: data.id, name: data.name, arName: data.arName ?? "", isActive: data.isActive ?? true }
        : emptyItem,
    );
  }, [open, type, data, reset]);

  const submitForm = async (values: expensesItemProps) => {
    try {
      if (type === "add") {
        await addItem(values).unwrap();
        toast.success(t("EXPENSES_ITEM_ADDED_SUCCESS"));
      } else {
        await editItem(values).unwrap();
        toast.success(t("EXPENSES_ITEM_UPDATED_SUCCESS"));
      }
      close();
    } catch (error) {
      handleApiError(error, type === "add" ? t("EXPENSES_ITEM_ADD_FAILED") : t("EXPENSES_ITEM_UPDATE_FAILED"));
    }
  };

  return (
    <Modal
      title={type === "add" ? t("ADD_EXPENSES_ITEM") : t("EDIT_EXPENSES_ITEM")}
      open={open}
      onCancel={close}
      footer={null}
      destroyOnHidden
    >
      <form noValidate onSubmit={handleSubmit(submitForm)}>
        <div className="grid grid-cols-1 gap-5 [&>div>label]:block [&>div>label]:mb-1 [&>div>label]:font-medium">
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
                  placeholder={t("ENTER_NAME_EN")}
                  status={errors?.name ? "error" : ""}
                />
              )}
            />
            {errors?.name ? <p className="text-mainRed text-xs mt-1">{errors.name.message}</p> : null}
          </div>

          <div>
            <label>{t("NAME_AR")}</label>
            <Controller
              control={control}
              name="arName"
              render={({ field }) => (
                <Input {...field} value={field.value ?? ""} variant="filled" placeholder={t("ENTER_NAME_AR")} />
              )}
            />
          </div>

          <div className="flex items-center gap-3">
            <Controller
              control={control}
              name="isActive"
              render={({ field }) => <Switch checked={!!field.value} onChange={field.onChange} />}
            />
            <span>{t("ACTIVE")}</span>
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

export default ExpensesItemForm;
