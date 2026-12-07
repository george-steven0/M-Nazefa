import { useTranslation } from "react-i18next";
import { Tag } from "antd";
import dayjs from "dayjs";
import type { complaintActionProps } from "../../../components/Utilities/Types/types";

export const ComplaintStatusTag = ({ isResolved }: { isResolved?: boolean }) => {
  const { t } = useTranslation();
  return (
    <Tag color={isResolved ? "success" : "warning"}>
      {t(isResolved ? "COMPLAINT_RESOLVED" : "COMPLAINT_OPEN")}
    </Tag>
  );
};

/** The follow-up history of a complaint, newest first */
const ComplaintActions = ({ actions }: { actions?: complaintActionProps[] }) => {
  const { t } = useTranslation();

  if (!actions?.length) {
    return <p className="text-sm text-gray-400">{t("COMPLAINT_NO_ACTIONS")}</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {actions.map((action) => (
        <li
          key={action.id}
          className="rounded-md border border-gray-200 bg-gray-50 p-3"
        >
          <p className="whitespace-pre-wrap text-gray-700">
            {action.actionText}
          </p>
          <p className="mt-1 text-xs text-gray-500">
            {action.createdByName || t("NA")} ·{" "}
            <span dir="ltr">
              {dayjs(action.creationDate).format("DD-MM-YYYY hh:mm A")}
            </span>
          </p>
        </li>
      ))}
    </ul>
  );
};

export default ComplaintActions;
