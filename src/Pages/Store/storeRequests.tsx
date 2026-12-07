import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs, { type Dayjs } from "dayjs";
import { egyptNow } from "../../components/Utilities/helper";
import {
  Button,
  Checkbox,
  DatePicker,
  Drawer,
  Input,
  InputNumber,
  Select,
  Skeleton,
  Table,
  Tag,
  Tooltip,
  type TableProps,
} from "antd";
import { FaRegFileExcel, FaRegFilePdf, FaRegSave } from "react-icons/fa";
import { BsBoxSeam } from "react-icons/bs";
import { LuCalendarDays, LuPackageOpen, LuTriangleAlert } from "react-icons/lu";
import { toast } from "react-toastify";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import {
  useGetStoreDayQuery,
  useGetStoreRequestQuery,
  useLazyGetStoreDayExcelQuery,
  useLazyGetStoreDayPdfQuery,
  useLazyGetStoreRequestExcelQuery,
  useLazyGetStoreRequestPdfQuery,
  useSaveStoreRequestMutation,
} from "../../components/APIs/Tools/RESERVATION_STORE_QUERY";
import type {
  storeDayRequestProps,
  storeRequestItemProps,
  storeRequestStatus,
} from "../../components/Utilities/Types/types";

const toWireDate = (date: Dayjs) => date.format("YYYY-MM-DD");

const STATUS_STYLES: Record<storeRequestStatus, { label: string; color: string }> = {
  Pending: { label: "STORE_STATUS_PENDING", color: "default" },
  Issued: { label: "STORE_STATUS_ISSUED", color: "blue" },
  Returned: { label: "STORE_STATUS_RETURNED", color: "green" },
};

/** Hands the browser a downloaded file. */
const saveBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};

/** What was typed into one item line but not saved yet. */
type ItemEdit = {
  issuedQuantity: number;
  returnedQuantity: number;
  damagedQuantity: number;
  lostQuantity: number;
  notes: string;
};

// ── The request of one reservation, opened from the day's list ──────────────
const StoreRequestDrawer = ({
  reservationId,
  onClose,
}: {
  reservationId: number | null;
  onClose: () => void;
}) => {
  const { t } = useTranslation();

  const { data: requestRes, isLoading, isFetching } = useGetStoreRequestQuery(
    { reservationId: reservationId ?? 0 },
    { skip: !reservationId }
  );
  const [saveRequest, { isLoading: isSaving }] = useSaveStoreRequestMutation();
  const [triggerPdf, { isFetching: isPdfLoading }] = useLazyGetStoreRequestPdfQuery();
  const [triggerExcel, { isFetching: isExcelLoading }] = useLazyGetStoreRequestExcelQuery();

  const request = requestRes?.data;

  const [edits, setEdits] = useState<Record<number, ItemEdit>>({});
  const [receiverName, setReceiverName] = useState("");
  const [status, setStatus] = useState<storeRequestStatus>("Pending");
  const [customerKeepsTools, setCustomerKeepsTools] = useState(false);
  const [notes, setNotes] = useState("");

  // A different reservation (or a fresh read) replaces whatever was half-typed
  useEffect(() => {
    setEdits({});
    setReceiverName(request?.receiverName ?? "");
    setStatus((request?.status as storeRequestStatus) ?? "Pending");
    setCustomerKeepsTools(request?.customerKeepsTools ?? false);
    setNotes(request?.notes ?? "");
  }, [request?.reservationId, request?.exists]);

  const itemValues = (item: storeRequestItemProps): ItemEdit =>
    edits[item.toolId] ?? {
      issuedQuantity: item.issuedQuantity,
      returnedQuantity: item.returnedQuantity,
      damagedQuantity: item.damagedQuantity,
      lostQuantity: item.lostQuantity,
      notes: item.notes ?? "",
    };

  const setItemValue = (item: storeRequestItemProps, patch: Partial<ItemEdit>) =>
    setEdits((current) => ({
      ...current,
      [item.toolId]: { ...itemValues(item), ...patch },
    }));

  const allItems = useMemo(
    () => [...(request?.supplies ?? []), ...(request?.tools ?? []), ...(request?.machines ?? [])],
    [request]
  );

  /** Fills "handed out" with what the packages ask for, which is the usual case. */
  const issueEverything = () =>
    setEdits((current) => {
      const next = { ...current };
      allItems.forEach((item) => {
        next[item.toolId] = { ...itemValues(item), issuedQuantity: item.requiredQuantity };
      });
      return next;
    });

  const handleDownload = async (kind: "pdf" | "xlsx") => {
    if (!reservationId) return;
    try {
      const blob =
        kind === "pdf"
          ? await triggerPdf({ reservationId }).unwrap()
          : await triggerExcel({ reservationId }).unwrap();
      saveBlob(blob, `store-request-${reservationId}.${kind}`);
    } catch {
      toast.error(t(kind === "pdf" ? "REPORT_PDF_FAILED" : "REPORT_EXCEL_FAILED"));
    }
  };

  const handleSave = async () => {
    if (!reservationId) return;
    try {
      await saveRequest({
        reservationId,
        receiverName: receiverName.trim() ? receiverName.trim() : null,
        status,
        customerKeepsTools,
        notes: notes.trim() ? notes.trim() : null,
        items: allItems.map((item) => {
          const value = itemValues(item);
          return {
            toolId: item.toolId,
            issuedQuantity: value.issuedQuantity ?? 0,
            returnedQuantity: value.returnedQuantity ?? 0,
            damagedQuantity: value.damagedQuantity ?? 0,
            lostQuantity: value.lostQuantity ?? 0,
            notes: value.notes?.trim() ? value.notes.trim() : null,
          };
        }),
      }).unwrap();
      toast.success(t("SAVED_SUCCESSFULLY"));
      onClose();
    } catch {
      toast.error(t("SOMETHING_WENT_WRONG"));
    }
  };

  const itemColumns: TableProps<storeRequestItemProps>["columns"] = [
    {
      title: t("STORE_ITEM"),
      dataIndex: "toolName",
      key: "toolName",
      render: (value: string, row) => (
        <span className="flex items-center gap-2">
          <span className="font-medium">{value || t("NA")}</span>
          {row.offList && (
            <Tooltip title={t("STORE_OFF_LIST")}>
              <Tag color="orange">!</Tag>
            </Tooltip>
          )}
        </span>
      ),
    },
    {
      title: t("STORE_REQUIRED"),
      dataIndex: "requiredQuantity",
      key: "requiredQuantity",
      align: "center",
      render: (value: number) => <span className="font-semibold">{value}</span>,
    },
    {
      title: t("STORE_ISSUED"),
      key: "issuedQuantity",
      width: 100,
      render: (row: storeRequestItemProps) => (
        <InputNumber
          min={0}
          value={itemValues(row).issuedQuantity}
          onChange={(value) => setItemValue(row, { issuedQuantity: value ?? 0 })}
          className="w-[80px]"
        />
      ),
    },
    {
      title: t("STORE_RETURNED"),
      key: "returnedQuantity",
      width: 100,
      render: (row: storeRequestItemProps) => (
        <InputNumber
          min={0}
          value={itemValues(row).returnedQuantity}
          onChange={(value) => setItemValue(row, { returnedQuantity: value ?? 0 })}
          className="w-[80px]"
        />
      ),
    },
    {
      title: t("STORE_DAMAGED"),
      key: "damagedQuantity",
      width: 100,
      render: (row: storeRequestItemProps) => (
        <InputNumber
          min={0}
          value={itemValues(row).damagedQuantity}
          onChange={(value) => setItemValue(row, { damagedQuantity: value ?? 0 })}
          className="w-[80px]"
        />
      ),
    },
    {
      title: t("STORE_LOST"),
      key: "lostQuantity",
      width: 100,
      render: (row: storeRequestItemProps) => (
        <InputNumber
          min={0}
          value={itemValues(row).lostQuantity}
          onChange={(value) => setItemValue(row, { lostQuantity: value ?? 0 })}
          className="w-[80px]"
        />
      ),
    },
    {
      title: t("NOTES"),
      key: "notes",
      width: 180,
      render: (row: storeRequestItemProps) => (
        <Input
          value={itemValues(row).notes}
          onChange={(event) => setItemValue(row, { notes: event.target.value })}
          placeholder={t("NOTES")}
        />
      ),
    },
  ];

  const Group = ({ title, items }: { title: string; items: storeRequestItemProps[] }) =>
    items.length === 0 ? null : (
      <section className="mb-6">
        <h3 className="text-sm font-semibold text-gray-600 capitalize mb-2">{title}</h3>
        <Table<storeRequestItemProps>
          rowKey="toolId"
          size="small"
          columns={itemColumns}
          dataSource={items}
          pagination={false}
          scroll={{ x: "max-content" }}
        />
      </section>
    );

  return (
    <Drawer
      open={!!reservationId}
      onClose={onClose}
      width={980}
      title={
        request ? (
          <div className="flex flex-col leading-tight">
            <span className="font-semibold">
              #{request.reservationId} · {request.customerName || t("NA")}
            </span>
            <span className="text-xs text-gray-500">
              {request.serviceType || t("NA")} · {t("REVENUE_WORKERS")}: {request.workersCount}
            </span>
          </div>
        ) : (
          t("STORE_REQUEST")
        )
      }
      extra={
        <div className="flex items-center gap-2">
          {/* The crew carries the printed request, so it downloads from here */}
          <Button
            onClick={() => handleDownload("pdf")}
            loading={isPdfLoading}
            icon={<FaRegFilePdf />}
            className="capitalize"
          >
            {t("DOWNLOAD_PDF")}
          </Button>
          <Button
            onClick={() => handleDownload("xlsx")}
            loading={isExcelLoading}
            icon={<FaRegFileExcel />}
            className="capitalize"
          >
            {t("DOWNLOAD_EXCEL")}
          </Button>
          <Button
            onClick={handleSave}
            loading={isSaving}
            icon={<FaRegSave />}
            className="capitalize bg-mainColor text-white hover:bg-mainColor/90"
          >
            {t("SAVE")}
          </Button>
        </div>
      }
    >
      {isLoading || isFetching ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : !request ? null : (
        <>
          {/* ── The header the paper form carries ────────────────────────── */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{t("STORE_RECEIVER")}</label>
              <Input
                value={receiverName}
                onChange={(event) => setReceiverName(event.target.value)}
                placeholder={t("STORE_RECEIVER")}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1">{t("STORE_STATUS")}</label>
              <Select
                value={status}
                onChange={(value) => setStatus(value)}
                className="w-full"
                options={(Object.keys(STATUS_STYLES) as storeRequestStatus[]).map((key) => ({
                  value: key,
                  label: t(STATUS_STYLES[key].label),
                }))}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">{t("STORE_EXTRAS")}</label>
              <p className="text-sm text-gray-600">{request.extras || t("NA")}</p>
            </div>

            <div className="sm:col-span-2">
              <Checkbox
                checked={customerKeepsTools}
                onChange={(event) => setCustomerKeepsTools(event.target.checked)}
              >
                {t("STORE_CUSTOMER_KEEPS")}
              </Checkbox>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-gray-500 mb-1">{t("NOTES")}</label>
              <Input.TextArea
                rows={2}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder={t("NOTES")}
              />
            </div>
          </section>

          {allItems.length === 0 ? (
            <p className="flex items-center gap-2 text-amber-600 bg-amber-50 border border-amber-200 rounded-xl p-4">
              <LuTriangleAlert size={18} />
              <span>{t("STORE_NO_TOOLS_CONFIGURED")}</span>
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-4 mb-4 text-sm">
                <span className="text-gray-500">
                  {t("STORE_REQUIRED")}: <span className="font-semibold text-gray-700">{request.totalRequired}</span>
                </span>
                <span className="text-gray-500">
                  {t("STORE_ISSUED")}: <span className="font-semibold text-blue-700">{request.totalIssued}</span>
                </span>
                <span className="text-gray-500">
                  {t("STORE_DAMAGED")}: <span className="font-semibold text-red-600">{request.totalDamaged}</span>
                </span>
                <span className="text-gray-500">
                  {t("STORE_LOST")}: <span className="font-semibold text-red-600">{request.totalLost}</span>
                </span>
                <Button size="small" onClick={issueEverything} className="capitalize">
                  {t("STORE_ISSUE_ALL")}
                </Button>
              </div>

              <Group title={t("STORE_SUPPLIES")} items={request.supplies} />
              <Group title={t("STORE_TOOLS")} items={request.tools} />
              <Group title={t("STORE_MACHINES")} items={request.machines} />
            </>
          )}
        </>
      )}
    </Drawer>
  );
};

// طلبات المخزن: one line per reservation of the day, each opening its own request
const StoreRequests = () => {
  const { t } = useTranslation();

  const [dateFilter, setDateFilter] = useState<Dayjs>(egyptNow());
  const [openReservationId, setOpenReservationId] = useState<number | null>(null);

  const { SearchBox, debounceValue } = useSearchBox({ placeholder: t("SEARCH") });

  // The table and both downloads read the same filters, so a file matches the screen
  const filterParams = {
    dateFilter: toWireDate(dateFilter),
    searchKey: debounceValue ? encodeURIComponent(debounceValue.trim()) : undefined,
  };

  const { data: dayRes, isLoading, isFetching } = useGetStoreDayQuery(filterParams);

  const [triggerDayPdf, { isFetching: isDayPdfLoading }] = useLazyGetStoreDayPdfQuery();
  const [triggerDayExcel, { isFetching: isDayExcelLoading }] = useLazyGetStoreDayExcelQuery();

  const handleDownloadDay = async (kind: "pdf" | "xlsx") => {
    try {
      const blob =
        kind === "pdf"
          ? await triggerDayPdf(filterParams).unwrap()
          : await triggerDayExcel(filterParams).unwrap();
      saveBlob(blob, `store-requests-${toWireDate(dateFilter)}.${kind}`);
    } catch {
      toast.error(t(kind === "pdf" ? "REPORT_PDF_FAILED" : "REPORT_EXCEL_FAILED"));
    }
  };

  const day = dayRes?.data;

  const columns: TableProps<storeDayRequestProps>["columns"] = [
    {
      title: t("REVENUE_CODE"),
      dataIndex: "reservationId",
      key: "reservationId",
      render: (value: number) => <span className="font-medium">#{value}</span>,
    },
    {
      title: t("TIME"),
      dataIndex: "time",
      key: "time",
      render: (value?: string | null) => <span dir="ltr">{value || t("NA")}</span>,
    },
    {
      title: t("CUSTOMER_NAME"),
      dataIndex: "customerName",
      key: "customerName",
      render: (value?: string | null) => <span className="font-medium">{value || t("NA")}</span>,
    },
    {
      title: t("REVENUE_SERVICE_TYPE"),
      dataIndex: "serviceType",
      key: "serviceType",
      render: (value?: string | null) => (
        <span className="block max-w-[220px] whitespace-pre-wrap">{value || t("NA")}</span>
      ),
    },
    {
      title: t("STORE_EXTRAS"),
      dataIndex: "extras",
      key: "extras",
      render: (value?: string | null) => (
        <span className="block max-w-[200px] whitespace-pre-wrap">{value || "-"}</span>
      ),
    },
    {
      title: t("REVENUE_WORKERS"),
      dataIndex: "workersCount",
      key: "workersCount",
      align: "center",
    },
    {
      title: t("STORE_STATUS"),
      key: "status",
      render: (row: storeDayRequestProps) => {
        const status = (row.status as storeRequestStatus) ?? "Pending";
        return (
          <div className="flex items-center gap-2">
            <Tag color={STATUS_STYLES[status].color} className="rounded-full">
              {t(STATUS_STYLES[status].label)}
            </Tag>
            {row.hasNoToolsConfigured && (
              <Tooltip title={t("STORE_NO_TOOLS_CONFIGURED")}>
                <LuTriangleAlert className="text-amber-500" size={16} />
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: t("STORE_RECEIVER"),
      dataIndex: "receiverName",
      key: "receiverName",
      render: (value?: string | null) => <span>{value || "-"}</span>,
    },
    {
      title: `${t("STORE_REQUIRED")} / ${t("STORE_ISSUED")}`,
      key: "quantities",
      align: "center",
      render: (row: storeDayRequestProps) => (
        <span dir="ltr">
          {row.totalIssued} / {row.totalRequired}
        </span>
      ),
    },
    {
      title: t("STORE_DAMAGED"),
      dataIndex: "totalDamaged",
      key: "totalDamaged",
      align: "center",
      render: (value: number) => (
        <span className={value > 0 ? "text-red-600 font-semibold" : "text-gray-400"}>{value}</span>
      ),
    },
    {
      title: t("STORE_LOST"),
      dataIndex: "totalLost",
      key: "totalLost",
      align: "center",
      render: (value: number) => (
        <span className={value > 0 ? "text-red-600 font-semibold" : "text-gray-400"}>{value}</span>
      ),
    },
    {
      key: "open",
      render: (row: storeDayRequestProps) => (
        <Button
          onClick={() => setOpenReservationId(row.reservationId)}
          icon={<LuPackageOpen />}
          className="capitalize"
        >
          {t("STORE_OPEN_REQUEST")}
        </Button>
      ),
    },
  ];

  return (
    <main className="p-4 sm:p-6 lg:p-8 bg-lightGray min-h-screen rounded-lg">
      <header className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-mainColor capitalize">
              {t("STORE_REQUESTS")}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t("STORE_REQUESTS_DESC")}</p>
          </div>

          {day && (
            <div className="flex items-center gap-2 rounded-xl bg-mainColor/5 border border-mainColor/10 px-4 py-2 self-start lg:self-auto">
              <LuCalendarDays className="text-mainColor shrink-0" size={20} />
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-mainColor capitalize">{day.dayName}</span>
                <span className="text-xs text-gray-500">{dayjs(day.date).format("DD-MM-YYYY")}</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 capitalize">{t("FILTER_BY_DATE")}</label>
            <DatePicker
              value={dateFilter}
              onChange={(date) => date && setDateFilter(date)}
              format="DD-MM-YYYY"
              allowClear={false}
              className="min-h-10 w-full sm:w-[210px]"
            />
          </div>

          <div className="grow min-w-[200px]">{SearchBox()}</div>

          {/* A page per reservation, for the store to print and hand over */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => handleDownloadDay("pdf")}
              loading={isDayPdfLoading}
              disabled={isLoading || isFetching}
              icon={<FaRegFilePdf />}
              className="min-h-10 capitalize bg-mainColor/80 text-white hover:bg-mainColor disabled:bg-gray-300 disabled:text-white"
            >
              {t("DOWNLOAD_PDF")}
            </Button>

            <Button
              onClick={() => handleDownloadDay("xlsx")}
              loading={isDayExcelLoading}
              disabled={isLoading || isFetching}
              icon={<FaRegFileExcel />}
              className="min-h-10 capitalize bg-green-700/90 text-white hover:bg-green-700 border-transparent disabled:bg-gray-300 disabled:text-white"
            >
              {t("DOWNLOAD_EXCEL")}
            </Button>
          </div>
        </div>
      </header>

      {isLoading || isFetching ? (
        <Skeleton active paragraph={{ rows: 10 }} />
      ) : (
        <>
          <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 mb-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl border p-4 bg-mainColor/10 text-mainColor">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("TOTAL_RESERVATIONS")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{day?.reservationsCount ?? 0}</span>
              </div>
              <div className="rounded-xl border p-4 bg-gray-500/10 text-gray-700">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("STORE_STATUS_PENDING")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{day?.pendingCount ?? 0}</span>
              </div>
              <div className="rounded-xl border p-4 bg-blue-500/10 text-blue-700">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("STORE_STATUS_ISSUED")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{day?.issuedCount ?? 0}</span>
              </div>
              <div className="rounded-xl border p-4 bg-red-500/10 text-red-600">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("STORE_DAMAGED")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{day?.totalDamaged ?? 0}</span>
              </div>
              <div className="rounded-xl border p-4 bg-red-500/10 text-red-600">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("STORE_LOST")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{day?.totalLost ?? 0}</span>
              </div>
            </div>

            {(day?.withoutToolsCount ?? 0) > 0 && (
              <p className="flex items-center gap-2 mt-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
                <LuTriangleAlert size={18} />
                <span>{t("STORE_WITHOUT_TOOLS_WARNING", { count: day?.withoutToolsCount ?? 0 })}</span>
              </p>
            )}
          </section>

          <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 overflow-x-auto">
            <Table<storeDayRequestProps>
              rowKey="reservationId"
              size="small"
              columns={columns}
              dataSource={day?.requests ?? []}
              scroll={{ x: "max-content" }}
              pagination={{ pageSize: 25 }}
              locale={{
                emptyText: (
                  <p className="flex items-center gap-2 justify-center w-full text-gray-300 capitalize py-6">
                    <BsBoxSeam size={20} />
                    <span>{t("NO_RESERVATIONS_FOR_THIS_DAY")}</span>
                  </p>
                ),
              }}
            />
          </section>
        </>
      )}

      <StoreRequestDrawer
        reservationId={openReservationId}
        onClose={() => setOpenReservationId(null)}
      />
    </main>
  );
};

export default StoreRequests;
