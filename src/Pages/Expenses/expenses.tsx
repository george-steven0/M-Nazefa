import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";
import { Button, DatePicker, Popconfirm, Select, Table, type TableProps } from "antd";
import type { TFunction } from "i18next";
import { BiEdit } from "react-icons/bi";
import { AiOutlineDelete } from "react-icons/ai";
import { FaPoundSign } from "react-icons/fa";
import { toast } from "react-toastify";
import Title from "../../components/Common/Title/title";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import { handleApiError, egyptNow } from "../../components/Utilities/helper";
import type { expenseProps } from "../../components/Utilities/Types/types";
import {
  useDeleteExpenseMutation,
  useGetAllExpensesQuery,
  useGetExpensesItemsDDLQuery,
  useGetResponsibleUsersDDLQuery,
} from "../../components/APIs/Expenses/EXPENSES_QUERY";
import ExpenseForm from "./Components/expenseForm";

const { RangePicker } = DatePicker;

// The filter is a range of days, not of instants — send bare dates, no time.
const toWireDate = (date: Dayjs) => date.format("YYYY-MM-DD");

const formatMoney = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });

const Money = ({ value }: { value: number }) => (
  <span dir="ltr" className="inline-flex items-center gap-1">
    <FaPoundSign size={11} />
    {formatMoney(value)}
  </span>
);

const Actions = ({ data, t, onEdit }: { data: expenseProps; t: TFunction; onEdit: () => void }) => {
  const [deleteExpense, { isLoading }] = useDeleteExpenseMutation();

  const handleDelete = async () => {
    try {
      await deleteExpense({ id: data.id! }).unwrap();
      toast.success(t("EXPENSE_DELETED_SUCCESS"));
    } catch (error) {
      handleApiError(error, t("EXPENSE_DELETE_FAILED"));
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
        title={t("DELETE_EXPENSE")}
        description={t("DELETE_EXPENSE_CONFIRM")}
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

// المصروفات: what the company spent, filtered by days, item and who is responsible
export default function Expenses() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const isArabic = i18n.language?.startsWith("ar");

  const [range, setRange] = useState<[Dayjs, Dayjs]>([egyptNow().startOf("month"), egyptNow()]);
  const [expensesItemId, setExpensesItemId] = useState<number | undefined>();
  const [responsibleBy, setResponsibleBy] = useState<string | undefined>();
  const [form, setForm] = useState<{ open: boolean; type: "add" | "edit"; data?: expenseProps }>({
    open: false,
    type: "add",
  });

  const { data: res, isLoading, isFetching } = useGetAllExpensesQuery({
    fromDate: toWireDate(range[0]),
    toDate: toWireDate(range[1]),
    expensesItemId,
    responsibleBy,
  });
  const { data: itemsRes } = useGetExpensesItemsDDLQuery();
  const { data: usersRes } = useGetResponsibleUsersDDLQuery();

  const { SearchBox, debounceValue } = useSearchBox({ placeholder: t("SEARCH") });

  const expenses = res?.data ?? [];
  const term = debounceValue.trim().toLowerCase();
  const filtered = term
    ? expenses.filter((e) =>
        [e.description, e.note, e.expensesItemName, e.expensesItemArName, e.responsibleByName, e.createdByName]
          .some((v) => (v ?? "").toLowerCase().includes(term)),
      )
    : expenses;
  const total = filtered.reduce((sum, e) => sum + (e.amount ?? 0), 0);

  const columns: TableProps<expenseProps>["columns"] = [
    {
      title: t("DATE"),
      dataIndex: "date",
      key: "date",
      render: (value: string) => <span dir="ltr">{dayjs(value).format("DD/MM/YYYY")}</span>,
    },
    {
      title: t("EXPENSES_ITEM"),
      key: "expensesItem",
      render: (row: expenseProps) =>
        (isArabic && row.expensesItemArName) || row.expensesItemName || t("NA"),
    },
    {
      title: t("DESCRIPTION"),
      dataIndex: "description",
      key: "description",
      render: (value?: string | null) => (
        <span className="block max-w-[260px] whitespace-pre-wrap">{value || t("NA")}</span>
      ),
    },
    {
      title: t("AMOUNT"),
      dataIndex: "amount",
      key: "amount",
      render: (value: number) => <Money value={value ?? 0} />,
    },
    {
      title: t("EXPENSE_RESPONSIBLE_BY"),
      dataIndex: "responsibleByName",
      key: "responsibleByName",
      render: (value?: string | null) => value || t("NA"),
    },
    {
      title: t("EXPENSE_CREATED_BY"),
      dataIndex: "createdByName",
      key: "createdByName",
      render: (value?: string | null) => value || t("NA"),
    },
    {
      title: t("NOTES"),
      dataIndex: "note",
      key: "note",
      render: (value?: string | null) => (
        <span className="block max-w-[220px] whitespace-pre-wrap">{value || t("NA")}</span>
      ),
    },
    {
      title: t("ACTIONS"),
      key: "actions",
      render: (data: expenseProps) => (
        <Actions data={data} t={t} onEdit={() => setForm({ open: true, type: "edit", data })} />
      ),
    },
  ];

  return (
    <div>
      <section>
        <Title
          title={t("EXPENSES")}
          component={() => (
            <div className="flex items-center gap-2 md:gap-4">
              <Button onClick={() => navigate("/expenses-items")} className="px-4 py-5 text-sm">
                {t("EXPENSES_ITEMS")}
              </Button>
              <Button
                onClick={() => setForm({ open: true, type: "add" })}
                className="bg-mainColor px-4 text-white py-5 text-sm"
              >
                {t("ADD_EXPENSE")}
              </Button>
            </div>
          )}
        />
      </section>

      <section className="my-8 flex flex-wrap items-end gap-4">
        <div>
          <label className="block mb-1 text-sm font-medium">{t("DATE")}</label>
          <RangePicker
            value={range}
            allowClear={false}
            onChange={(values) => {
              if (values?.[0] && values?.[1]) setRange([values[0], values[1]]);
            }}
          />
        </div>
        <div className="min-w-[200px]">
          <label className="block mb-1 text-sm font-medium">{t("EXPENSES_ITEM")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={expensesItemId}
            onChange={(v) => setExpensesItemId(v)}
            options={(itemsRes?.data ?? []).map((i) => ({
              value: Number(i.id),
              label: (isArabic && i.arName) || i.name,
            }))}
          />
        </div>
        <div className="min-w-[200px]">
          <label className="block mb-1 text-sm font-medium">{t("EXPENSE_RESPONSIBLE_BY")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={responsibleBy}
            onChange={(v) => setResponsibleBy(v)}
            options={(usersRes?.data ?? []).map((u) => ({ value: String(u.id), label: u.name }))}
          />
        </div>
        <div className="grow max-w-[360px]">{SearchBox()}</div>
      </section>

      <section className="mb-6">
        <div className="inline-block rounded-xl border p-4 bg-red-50 border-red-200 text-red-700">
          <span className="block text-xs font-medium opacity-70 mb-1">
            {t("EXPENSES_TOTAL")} ({filtered.length})
          </span>
          <span dir="ltr" className="flex items-center gap-1 text-xl sm:text-2xl font-bold">
            <FaPoundSign size={16} />
            {formatMoney(total)}
          </span>
        </div>
      </section>

      <section>
        <Table<expenseProps>
          rowKey="id"
          columns={columns}
          dataSource={filtered}
          loading={isLoading || isFetching}
          scroll={{ x: "max-content" }}
        />
      </section>

      <ExpenseForm
        open={form.open}
        type={form.type}
        data={form.data}
        t={t}
        close={() => setForm((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
