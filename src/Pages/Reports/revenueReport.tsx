import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import dayjs, { type Dayjs } from "dayjs";
import { egyptNow } from "../../components/Utilities/helper";
import { Button, DatePicker, Skeleton, Table, Tag, type TableProps } from "antd";
import { FaPoundSign, FaRegFileExcel, FaRegFilePdf } from "react-icons/fa";
import { BsBoxSeam } from "react-icons/bs";
import { LuCalendarDays } from "react-icons/lu";
import { toast } from "react-toastify";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import {
  useGetReservationDailyRevenueReportQuery,
  useLazyGetReservationDailyRevenueReportExcelQuery,
  useLazyGetReservationDailyRevenueReportPdfQuery,
} from "../../components/APIs/Reservations/RESERVATION_QUERY";
import type {
  revenueDayProps,
  revenueReservationProps,
} from "../../components/Utilities/Types/types";

const { RangePicker } = DatePicker;

// The filter is a range of days, not of instants — send bare dates, no time.
const toWireDate = (date: Dayjs) => date.format("YYYY-MM-DD");

const formatMoney = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 });

const Money = ({ value, className = "" }: { value: number; className?: string }) => (
  <span dir="ltr" className={`inline-flex items-center gap-1 ${className}`}>
    <FaPoundSign size={11} />
    {formatMoney(value)}
  </span>
);

type MoneyTileProps = { label: string; value: number; className: string };

const MoneyTile = ({ label, value, className }: MoneyTileProps) => (
  <div className={`rounded-xl border p-4 ${className}`}>
    <span className="block text-xs font-medium capitalize opacity-70 mb-1">{label}</span>
    <span dir="ltr" className="flex items-center gap-1 text-xl sm:text-2xl font-bold">
      <FaPoundSign size={16} />
      {formatMoney(value)}
    </span>
  </div>
);

// تقرير الإيرادات: a date range, one block per day. Each day lists its reservations — regular
// customers first, then عملاء التثبيت — with the money split into cash collections and transfers.
const RevenueReport = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [range, setRange] = useState<[Dayjs, Dayjs]>([egyptNow(), egyptNow()]);

  const { SearchBox, debounceValue } = useSearchBox({ placeholder: t("SEARCH") });

  // The table and both downloads read the same filters, so a file always matches the screen
  const filterParams = {
    fromDate: toWireDate(range[0]),
    toDate: toWireDate(range[1]),
    searchKey: debounceValue ? encodeURIComponent(debounceValue.trim()) : undefined,
  };

  const { data: reportRes, isLoading, isFetching } = useGetReservationDailyRevenueReportQuery(filterParams);

  const [triggerPdf, { isFetching: isPdfLoading }] = useLazyGetReservationDailyRevenueReportPdfQuery();
  const [triggerExcel, { isFetching: isExcelLoading }] = useLazyGetReservationDailyRevenueReportExcelQuery();

  const saveBlob = (blob: Blob, extension: "pdf" | "xlsx") => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const from = toWireDate(range[0]);
    const to = toWireDate(range[1]);
    link.download = `revenue-report-${from === to ? from : `${from}_${to}`}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadPdf = async () => {
    try {
      saveBlob(await triggerPdf(filterParams).unwrap(), "pdf");
    } catch {
      toast.error(t("REPORT_PDF_FAILED"));
    }
  };

  const handleDownloadExcel = async () => {
    try {
      saveBlob(await triggerExcel(filterParams).unwrap(), "xlsx");
    } catch {
      toast.error(t("REPORT_EXCEL_FAILED"));
    }
  };

  const report = reportRes?.data;

  const columns: TableProps<revenueReservationProps>["columns"] = [
    {
      title: t("REVENUE_CODE"),
      dataIndex: "reservationId",
      key: "reservationId",
      render: (id: number) => (
        <Button
          type="link"
          className="p-0"
          onClick={() => navigate(`/reservations/reservation-details?id=${id}`)}
        >
          #{id}
        </Button>
      ),
    },
    {
      // The API sends the visit slot (from the address), not just the reservation's own time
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
      title: t("DISCOUNT"),
      dataIndex: "discountLabel",
      key: "discountLabel",
      render: (value?: string | null) => <span dir="ltr">{value || "-"}</span>,
    },
    {
      title: t("REVENUE_SERVICE_FEE"),
      dataIndex: "serviceFee",
      key: "serviceFee",
      render: (value: number) => <Money value={value} className="font-semibold" />,
    },
    {
      title: t("REVENUE_EXTRAS"),
      dataIndex: "extras",
      key: "extras",
      render: (value?: string | null) => (
        <span className="block max-w-[180px] whitespace-pre-wrap">{value || "-"}</span>
      ),
    },
    {
      title: t("REVENUE_DRY_CLEAN"),
      dataIndex: "dryClean",
      key: "dryClean",
      render: (value?: string | null) => (value ? <Tag color="purple">{value}</Tag> : <span>-</span>),
    },
    {
      title: t("REVENUE_UNITS"),
      dataIndex: "units",
      key: "units",
    },
    {
      title: t("REVENUE_WORKERS"),
      key: "workers",
      render: (row: revenueReservationProps) =>
        row.workers?.length ? (
          <span className="block max-w-[220px]">{row.workers.join("، ")}</span>
        ) : (
          <span className="text-gray-400">{t("NA")}</span>
        ),
    },
    {
      title: t("REVENUE_COLLECTED"),
      dataIndex: "collected",
      key: "collected",
      render: (value: number) =>
        value ? <Money value={value} className="text-green-700" /> : <span className="text-gray-400">-</span>,
    },
    {
      title: t("REVENUE_TRANSFERRED"),
      dataIndex: "transferred",
      key: "transferred",
      render: (value: number) =>
        value ? <Money value={value} className="text-blue-700" /> : <span className="text-gray-400">-</span>,
    },
    {
      title: t("COLLECTION_REMAINING"),
      dataIndex: "remaining",
      key: "remaining",
      render: (value: number) => (
        <Money value={value} className={value > 0 ? "text-red-600 font-semibold" : "text-gray-500"} />
      ),
    },
  ];

  // One table per section of a day; the notes sit in the expanded row because they are whole sentences
  const SectionTable = ({ items }: { items: revenueReservationProps[] }) => (
    <Table<revenueReservationProps>
      rowKey="reservationId"
      size="small"
      columns={columns}
      dataSource={items}
      scroll={{ x: "max-content" }}
      pagination={false}
      expandable={{
        rowExpandable: (row) => !!row.notes,
        expandedRowRender: (row) => (
          <p className="whitespace-pre-wrap text-sm text-gray-600 py-1">
            <span className="font-semibold">{t("NOTES")}: </span>
            {row.notes}
          </p>
        ),
      }}
      summary={() => (
        <Table.Summary.Row className="bg-gray-50 font-semibold">
          <Table.Summary.Cell index={0} colSpan={5}>
            {t("TOTAL_RESERVATIONS")}: {items.length}
          </Table.Summary.Cell>
          <Table.Summary.Cell index={5}>
            <Money value={items.reduce((sum, item) => sum + item.serviceFee, 0)} />
          </Table.Summary.Cell>
          <Table.Summary.Cell index={6} colSpan={2} />
          <Table.Summary.Cell index={8}>
            {items.reduce((sum, item) => sum + item.units, 0)}
          </Table.Summary.Cell>
          <Table.Summary.Cell index={9} />
          <Table.Summary.Cell index={10}>
            <Money value={items.reduce((sum, item) => sum + item.collected, 0)} className="text-green-700" />
          </Table.Summary.Cell>
          <Table.Summary.Cell index={11}>
            <Money value={items.reduce((sum, item) => sum + item.transferred, 0)} className="text-blue-700" />
          </Table.Summary.Cell>
          <Table.Summary.Cell index={12}>
            <Money value={items.reduce((sum, item) => sum + item.remaining, 0)} className="text-red-600" />
          </Table.Summary.Cell>
        </Table.Summary.Row>
      )}
    />
  );

  const DayBlock = ({ day }: { day: revenueDayProps }) => (
    <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 mb-6 overflow-x-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <LuCalendarDays className="text-mainColor shrink-0" size={20} />
          <div className="flex flex-col leading-tight">
            <span className="font-semibold text-mainColor capitalize">{day.dayName}</span>
            <span className="text-xs text-gray-500">{dayjs(day.date).format("DD-MM-YYYY")}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <span className="text-gray-500">
            {t("TOTAL_RESERVATIONS")}: <span className="font-semibold text-gray-700">{day.reservationsCount}</span>
          </span>
          <span className="text-gray-500">
            {t("REVENUE_SERVICE_FEE")}: <Money value={day.serviceFees} className="font-semibold text-gray-700" />
          </span>
          <span className="text-gray-500">
            {t("REVENUE_COLLECTED")}: <Money value={day.collected} className="font-semibold text-green-700" />
          </span>
          <span className="text-gray-500">
            {t("REVENUE_TRANSFERRED")}: <Money value={day.transferred} className="font-semibold text-blue-700" />
          </span>
          <span className="text-gray-500">
            {t("COLLECTION_REMAINING")}: <Money value={day.remaining} className="font-semibold text-red-600" />
          </span>
        </div>
      </div>

      {day.regular.length > 0 && (
        <>
          <h3 className="text-sm font-semibold text-gray-600 capitalize mb-2">{t("REVENUE_REGULAR_SECTION")}</h3>
          <SectionTable items={day.regular} />
        </>
      )}

      {day.contract.length > 0 && (
        <>
          <h3 className="text-sm font-semibold text-gray-600 capitalize mt-6 mb-2">
            {t("REVENUE_CONTRACT_SECTION")}
          </h3>
          <SectionTable items={day.contract} />
        </>
      )}

      {day.collectors.length > 0 && (
        <p className="text-xs text-gray-500 mt-3">
          <span className="font-semibold">{t("REVENUE_COLLECTORS")}: </span>
          {day.collectors.join("، ")}
        </p>
      )}
    </section>
  );

  return (
    <main className="p-4 sm:p-6 lg:p-8 bg-lightGray min-h-screen rounded-lg">
      {/* ── Header: identity and filters ──────────────────────────────────── */}
      <header className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-mainColor capitalize">
              {t("REVENUE_REPORT")}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t("REVENUE_REPORT_DESC")}</p>
          </div>

          {report && (
            <div className="flex items-center gap-2 rounded-xl bg-mainColor/5 border border-mainColor/10 px-4 py-2 self-start lg:self-auto">
              <LuCalendarDays className="text-mainColor shrink-0" size={20} />
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-mainColor">
                  {dayjs(report.fromDate).format("DD-MM-YYYY")} — {dayjs(report.toDate).format("DD-MM-YYYY")}
                </span>
                <span className="text-xs text-gray-500">
                  {t("REVENUE_DAYS_COUNT")}: {report.daysCount}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 capitalize">{t("FILTER_BY_DATE")}</label>
            <RangePicker
              value={range}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) setRange([dates[0], dates[1]]);
              }}
              format="DD-MM-YYYY"
              allowClear={false}
              className="min-h-10 w-full sm:w-[280px]"
            />
          </div>

          <div className="grow min-w-[200px]">{SearchBox()}</div>

          {/* Downloads carry the filters above, so each file matches the tables below */}
          <div className="flex items-center gap-2">
            <Button
              onClick={handleDownloadPdf}
              loading={isPdfLoading}
              disabled={isLoading || isFetching}
              icon={<FaRegFilePdf />}
              className="min-h-10 capitalize bg-mainColor/80 text-white hover:bg-mainColor disabled:bg-gray-300 disabled:text-white"
            >
              {t("DOWNLOAD_PDF")}
            </Button>

            <Button
              onClick={handleDownloadExcel}
              loading={isExcelLoading}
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
        <Skeleton active paragraph={{ rows: 12 }} />
      ) : (
        <>
          {/* ── Money summary of the whole range ────────────────────────── */}
          <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 mb-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="rounded-xl border p-4 bg-mainColor/10 text-mainColor">
                <span className="block text-xs font-medium capitalize opacity-70 mb-1">
                  {t("TOTAL_RESERVATIONS")}
                </span>
                <span className="text-xl sm:text-2xl font-bold">{report?.reservationsCount ?? 0}</span>
              </div>
              <MoneyTile
                label={t("REVENUE_SERVICE_FEE")}
                value={report?.totalServiceFees ?? 0}
                className="bg-mainColor/10 text-mainColor"
              />
              <MoneyTile
                label={t("REVENUE_COLLECTED")}
                value={report?.totalCollected ?? 0}
                className="bg-green-500/10 text-green-700"
              />
              <MoneyTile
                label={t("REVENUE_TRANSFERRED")}
                value={report?.totalTransferred ?? 0}
                className="bg-blue-500/10 text-blue-700"
              />
              <MoneyTile
                label={t("TOTAL_REMAINING")}
                value={report?.totalRemaining ?? 0}
                className="bg-red-500/10 text-red-600"
              />
            </div>
          </section>

          {/* ── One block per day that has reservations ─────────────────── */}
          {report && report.days.length > 0 ? (
            report.days.map((day) => <DayBlock key={day.date} day={day} />)
          ) : (
            <section className="bg-white rounded-2xl shadow-sm p-10">
              <p className="flex items-center gap-2 justify-center w-full text-gray-300 capitalize">
                <BsBoxSeam size={20} />
                <span>{t("REVENUE_NO_DATA")}</span>
              </p>
            </section>
          )}
        </>
      )}
    </main>
  );
};

export default RevenueReport;
