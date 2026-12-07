import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button, Modal, Select, Switch } from "antd";
import TextArea from "antd/es/input/TextArea";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { skipToken } from "@reduxjs/toolkit/query";
import type {
  complaintActionFormProps,
  complaintResponseProps,
} from "../../../components/Utilities/Types/types";
import { useAddComplaintActionMutation } from "../../../components/APIs/Complaints/COMPLAINT_QUERY";
import { useGetAllWorkersListQuery } from "../../../components/APIs/Seeders/SEEDERS_RTK_QUERY";
import { useAppSelector } from "../../../components/APIs/store";
import { handleApiError } from "../../../components/Utilities/helper";
import ComplaintActions from "./complaintActions";

type FollowUpComplaintProps = {
  complaint: complaintResponseProps | null;
  onClose: () => void;
};

type FormValues = Omit<complaintActionFormProps, "complaintId">;

const emptyForm: FormValues = {
  actionText: "",
  isResolved: true,
  excludedWorkerIds: [],
};

const FollowUpComplaint = ({ complaint, onClose }: FollowUpComplaintProps) => {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const open = complaint !== null;

  const { data: workers, isFetching: workersFetching } =
    useGetAllWorkersListQuery(open ? undefined : skipToken);
  const [addAction, { isLoading }] = useAddComplaintActionMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: emptyForm });

  const complaintId = complaint?.id;
  useEffect(() => {
    if (complaintId != null) reset(emptyForm);
  }, [complaintId, reset]);

  const onSubmit = async (values: FormValues) => {
    if (!complaint) return;
    try {
      await addAction({
        ...values,
        actionText: values.actionText.trim(),
        complaintId: complaint.id,
      }).unwrap();
      toast.success(t("COMPLAINT_ACTION_SAVED"));
      onClose();
    } catch (error) {
      handleApiError(error, t("COMPLAINT_ACTION_FAILED"));
    }
  };

  return (
    <Modal
      title={`${t("COMPLAINT_FOLLOW_UP")} #${complaint?.id ?? ""}`}
      open={open}
      onCancel={onClose}
      footer={null}
    >
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="mt-6 flex flex-col gap-5 [&_label]:mb-2 [&_label]:block [&_label]:text-sm [&_label]:font-semibold [&_label]:text-mainColor"
      >
        <div>
          <label>{complaint?.customerName || t("COMMENT")}</label>
          <p className="whitespace-pre-wrap text-gray-700">
            {complaint?.comment}
          </p>
        </div>

        {!!complaint?.actions?.length && (
          <div>
            <label>{t("COMPLAINT_ACTIONS")}</label>
            <div className="max-h-48 overflow-y-auto">
              <ComplaintActions actions={complaint.actions} />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="complaint-action">{t("COMPLAINT_ACTION")}</label>
          <Controller
            name="actionText"
            control={control}
            rules={{ validate: (value) => !!value.trim() || t("REQUIRED") }}
            render={({ field }) => (
              <TextArea
                {...field}
                id="complaint-action"
                variant="filled"
                rows={4}
                maxLength={1000}
                placeholder={t("COMPLAINT_ACTION_PLACEHOLDER")}
                status={errors.actionText ? "error" : ""}
              />
            )}
          />
          {errors.actionText && (
            <p className="text-xs text-red-500">{errors.actionText.message}</p>
          )}
          <p className="mt-1 text-xs text-gray-500">
            {t("COMPLAINT_ACTION_HINT")}
          </p>
        </div>

        <div>
          <label htmlFor="complaint-excluded">{t("EXCLUDE_WORKERS")}</label>
          <Controller
            name="excludedWorkerIds"
            control={control}
            render={({ field }) => (
              <>
                <Select
                  {...field}
                  id="complaint-excluded"
                  mode="multiple"
                  allowClear
                  variant="filled"
                  className="w-full"
                  loading={workersFetching}
                  placeholder={t("SELECT_WORKERS")}
                  optionFilterProp="label"
                  options={workers?.data?.map((worker) => ({
                    value: Number(worker.id),
                    label:
                      (lang === "ar" ? worker.arName : worker.name) ||
                      worker.name ||
                      worker.arName,
                  }))}
                />
                {/* Workers named in the complaint: one click to exclude */}
                <div className="mt-2 flex flex-wrap gap-2">
                  {complaint?.workers
                    ?.filter((w) => !field.value.includes(Number(w.workerId)))
                    .map((w) => (
                      <Button
                        key={w.workerId}
                        size="small"
                        onClick={() =>
                          field.onChange([...field.value, Number(w.workerId)])
                        }
                      >
                        + {(lang === "ar" && w.workerArName) || w.workerName}
                      </Button>
                    ))}
                </div>
              </>
            )}
          />
          <p className="mt-1 text-xs text-gray-500">
            {t("EXCLUDE_WORKERS_HINT")}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Controller
            name="isResolved"
            control={control}
            render={({ field }) => (
              <Switch
                id="complaint-resolved"
                checked={field.value}
                onChange={field.onChange}
              />
            )}
          />
          <label htmlFor="complaint-resolved" className="mb-0!">
            {t("COMPLAINT_MARK_RESOLVED")}
          </label>
        </div>

        <section className="flex justify-end gap-4 [&>button]:min-h-10 [&>button]:min-w-[140px] [&>button]:capitalize">
          <Button onClick={onClose}>{t("CANCEL")}</Button>
          <Button
            htmlType="submit"
            loading={isLoading}
            className="bg-mainColor text-white"
          >
            {t("SAVE")}
          </Button>
        </section>
      </form>
    </Modal>
  );
};

export default FollowUpComplaint;
