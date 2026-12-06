import { useState } from "react";
import { Button, Popconfirm, Table, Tag, type TableProps } from "antd";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";
import { BiEdit } from "react-icons/bi";
import { AiOutlineDelete } from "react-icons/ai";
import { toast } from "react-toastify";
import Title from "../../components/Common/Title/title";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import { handleApiError } from "../../components/Utilities/helper";
import type { expensesItemProps } from "../../components/Utilities/Types/types";
import {
  useDeleteExpensesItemMutation,
  useGetAllExpensesItemsQuery,
} from "../../components/APIs/Expenses/EXPENSES_QUERY";
import ExpensesItemForm from "./Components/expensesItemForm";

const Actions = ({ data, t, onEdit }: { data: expensesItemProps; t: TFunction; onEdit: () => void }) => {
  const [deleteItem, { isLoading }] = useDeleteExpensesItemMutation();

  const handleDelete = async () => {
    try {
      await deleteItem({ id: data.id! }).unwrap();
      toast.success(t("EXPENSES_ITEM_DELETED_SUCCESS"));
    } catch (error) {
      handleApiError(error, t("EXPENSES_ITEM_DELETE_FAILED"));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        onClick={onEdit}
        shape="circle"
        className="hover:bg-mainColor/60 hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
        icon={<BiEdit size={20} />}
      />
      <Popconfirm
        title={t("DELETE_EXPENSES_ITEM")}
        description={t("DELETE_EXPENSES_ITEM_CONFIRM")}
        okText={t("DELETE")}
        cancelText={t("CANCEL")}
        okButtonProps={{ danger: true, loading: isLoading }}
        onConfirm={handleDelete}
      >
        <Button
          shape="circle"
          className="hover:bg-mainRed hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
          icon={<AiOutlineDelete size={20} />}
        />
      </Popconfirm>
    </div>
  );
};

// بنود المصروفات: the lookup every expense is booked under
export default function ExpensesItems() {
  const { t } = useTranslation();
  const { data: res, isLoading, isFetching } = useGetAllExpensesItemsQuery();
  const [form, setForm] = useState<{ open: boolean; type: "add" | "edit"; data?: expensesItemProps }>({
    open: false,
    type: "add",
  });

  const { SearchBox, debounceValue } = useSearchBox({ placeholder: t("SEARCH") });

  const items = res?.data ?? [];
  const term = debounceValue.trim().toLowerCase();
  const filtered = term
    ? items.filter(
        (i) => i.name?.toLowerCase().includes(term) || (i.arName ?? "").toLowerCase().includes(term),
      )
    : items;

  const columns: TableProps<expensesItemProps>["columns"] = [
    { title: t("ID"), dataIndex: "id", key: "id" },
    { title: t("NAME_EN"), dataIndex: "name", key: "name" },
    {
      title: t("NAME_AR"),
      dataIndex: "arName",
      key: "arName",
      render: (value?: string | null) => value || t("NA"),
    },
    {
      title: t("STATUS"),
      dataIndex: "isActive",
      key: "isActive",
      render: (active?: boolean) =>
        active ? <Tag color="green">{t("ACTIVE")}</Tag> : <Tag>{t("INACTIVE")}</Tag>,
    },
    {
      title: t("ACTIONS"),
      key: "actions",
      render: (data: expensesItemProps) => (
        <Actions data={data} t={t} onEdit={() => setForm({ open: true, type: "edit", data })} />
      ),
    },
  ];

  return (
    <div>
      <section>
        <Title
          title={t("EXPENSES_ITEMS")}
          component={() => (
            <Button
              onClick={() => setForm({ open: true, type: "add" })}
              className="bg-mainColor px-4 text-white py-5 text-sm"
            >
              {t("ADD_EXPENSES_ITEM")}
            </Button>
          )}
        />
      </section>

      <section className="my-8 max-w-[80%] lg:max-w-[40%]">{SearchBox()}</section>

      <section className="mt-8">
        <Table<expensesItemProps>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          loading={isLoading || isFetching}
        />
      </section>

      <ExpensesItemForm
        open={form.open}
        type={form.type}
        data={form.data}
        t={t}
        close={() => setForm((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
