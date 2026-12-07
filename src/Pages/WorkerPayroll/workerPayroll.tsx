import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import dayjs, { type Dayjs } from "dayjs";
import { egyptNow } from "../../components/Utilities/helper";
import {
  Button,
  DatePicker,
  Dropdown,
  Input,
  InputNumber,
  Modal,
  Select,
  Skeleton,
  Table,
  Tag,
  Tooltip,
  type TableProps,
} from "antd";
import { FaPoundSign, FaRegFileExcel, FaRegFilePdf, FaRegSave } from "react-icons/fa";
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuSettings } from "react-icons/lu";
import { BsBoxSeam } from "react-icons/bs";
import { toast } from "react-toastify";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import {
  useDeleteWorkerLeaveMutation,
  useGetPayrollSettingsQuery,
  useGetPayrollWeekQuery,
  useLazyGetPayrollWeekExcelQuery,
  useLazyGetPayrollWeekPdfQuery,
  useSavePayrollWeekMutation,
  useSaveWorkerDailyDutyMutation,
  useSaveWorkerLeaveMutation,
  useUpdatePayrollSettingsMutation,
} from "../../components/APIs/Workers/WORKER_PAYROLL_QUERY";
import { useGetAllWorkersQuery } from "../../components/APIs/Workers/WORKERS_QUERY";
import type {
  workerDutyType,
  workerLeaveType,
  workerPayrollDayProps,
  workerPayrollRowProps,
} from "../../components/Utilities/Types/types";

const toWireDate = (date: Dayjs) => date.format("YYYY-MM-DD");

const formatMoney = (value: number) =>
  value.toLocaleString("en-US", { maximumFractionDigits: 2 });

const Money = ({ value, className = "" }: { value: number; className?: string }) => (
  <span dir="ltr" className={`inline-flex items-center gap-1 ${className}`}>
    <FaPoundSign size={11} />
    {formatMoney(value)}
  </span>
);

const LEAVE_LABELS: Record<workerLeaveType, string> = {
  Leave: "WORKER_LEAVE",
  SickLeave: "WORKER_SICK_LEAVE",
  Absence: "WORKER_ABSENCE",
};

const LEAVE_COLORS: Record<workerLeaveType, string> = {
  Leave: "blue",
  SickLeave: "orange",
  Absence: "red",
};

/** What the office typed into one row but has not saved yet. */
type RowEdit = {
  bonus: number;
  deduction: number;
  transportAmount: number | null;
  notes: string;
};

// جدول القبض: the payroll week, Thursday to Wednesday. The days a worker is paid for come from
// her reservations and her duties; this screen is where the rest is entered — اضافي، خصم،
// مواصلات، الاجازات، و الاشراف.
const WorkerPayroll = () => {
  const { t } = useTranslation();

  const [weekDate, setWeekDate] = useState<Dayjs>(egyptNow());
  const [edits, setEdits] = useState<Record<number, RowEdit>>({});
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [rateDraft, setRateDraft] = useState<number | null>(null);
  const [transportDraft, setTransportDraft] = useState<number | null>(null);

  const { SearchBox, debounceValue } = useSearchBox({ placeholder: t("SEARCH") });

  const filterParams = {
    weekDate: toWireDate(weekDate),
    searchKey: debounceValue ? encodeURIComponent(debounceValue.trim()) : undefined,
  };

  const { data: weekRes, isLoading, isFetching } = useGetPayrollWeekQuery(filterParams);
  const { data: settingsRes } = useGetPayrollSettingsQuery();
  // The duty selects need every worker, not just the ones on this week's rows
  const { data: workersRes } = useGetAllWorkersQuery({ page: 1, size: 500, search: "" });

  const [savePayrollWeek, { isLoading: isSaving }] = useSavePayrollWeekMutation();
  const [updateSettings, { isLoading: isSavingSettings }] = useUpdatePayrollSettingsMutation();
  const [saveLeave] = useSaveWorkerLeaveMutation();
  const [deleteLeave] = useDeleteWorkerLeaveMutation();
  const [saveDuty] = useSaveWorkerDailyDutyMutation();
  const [triggerPdf, { isFetching: isPdfLoading }] = useLazyGetPayrollWeekPdfQuery();
  const [triggerExcel, { isFetching: isExcelLoading }] = useLazyGetPayrollWeekExcelQuery();

  const week = weekRes?.data;
  const settings = settingsRes?.data;

  // A new week arrives: drop the half-typed numbers of the old one
  useEffect(() => {
    setEdits({});
  }, [week?.weekStart]);

  useEffect(() => {
    if (settings) {
      setRateDraft(settings.dailyRate);
      setTransportDraft(settings.transportAllowancePerDay);
    }
  }, [settings?.dailyRate, settings?.transportAllowancePerDay]);

  const workerOptions = useMemo(
    () =>
      (workersRes?.data ?? []).map((worker) => ({
        value: Number(worker.id),
        label: worker.arName || worker.name,
      })),
    [workersRes]
  );

  /** What a row holds right now: the typed value if there is one, else what the API returned. */
  const rowValues = (row: workerPayrollRowProps): RowEdit =>
    edits[row.workerId] ?? {
      bonus: row.bonus,
      deduction: row.deduction,
      transportAmount: row.hasOwnTransport ? row.transportAmount : null,
      notes: row.notes ?? "",
    };

  const setRowValue = (row: workerPayrollRowProps, patch: Partial<RowEdit>) =>
    setEdits((current) => ({
      ...current,
      [row.workerId]: { ...rowValues(row), ...patch },
    }));

  const dirtyCount = Object.keys(edits).length;

  const handleSave = async () => {
    if (!week || dirtyCount === 0) return;
    try {
      await savePayrollWeek({
        weekStart: week.weekStart,
        workers: Object.entries(edits).map(([workerId, value]) => ({
          workerId: Number(workerId),
          bonus: value.bonus ?? 0,
          deduction: value.deduction ?? 0,
          transportAmount: value.transportAmount,
          notes: value.notes?.trim() ? value.notes.trim() : null,
        })),
      }).unwrap();
      setEdits({});
      toast.success(t("SAVED_SUCCESSFULLY"));
    } catch {
      toast.error(t("SOMETHING_WENT_WRONG"));
    }
  };

  const saveBlob = (blob: Blob, extension: "pdf" | "xlsx") => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `worker-payroll-${week?.weekStart ? dayjs(week.weekStart).format("YYYY-MM-DD") : toWireDate(weekDate)}.${extension}`;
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

  const handleSaveSettings = async () => {
    try {
      await updateSettings({
        dailyRate: rateDraft ?? 0,
        transportAllowancePerDay: transportDraft ?? 0,
      }).unwrap();
      setSettingsOpen(false);
      toast.success(t("SAVED_SUCCESSFULLY"));
    } catch {
      toast.error(t("SOMETHING_WENT_WRONG"));
    }
  };

  const handleLeave = async (
    row: workerPayrollRowProps,
    day: workerPayrollDayProps,
    type: workerLeaveType | "clear"
  ) => {
    try {
      if (type === "clear") {
        await deleteLeave({ workerId: row.workerId, date: day.date }).unwrap();
      } else {
        await saveLeave({ workerId: row.workerId, date: day.date, type }).unwrap();
      }
    } catch {
      toast.error(t("SOMETHING_WENT_WRONG"));
    }
  };

  const handleDuty = async (date: string, duty: workerDutyType, workerIds: number[]) => {
    try {
      await saveDuty({ date, duty, workerIds }).unwrap();
    } catch {
      toast.error(t("SOMETHING_WENT_WRONG"));
    }
  };

  // ── Columns: name, rate, the seven days, then the money ───────────────────
  const dayColumns: TableProps<workerPayrollRowProps>["columns"] = (week?.days ?? []).map((day) => ({
    title: (
      <div className="flex flex-col items-center leading-tight">
        <span className="capitalize">{day.dayName}</span>
        <span className="text-[11px] text-gray-400">{dayjs(day.date).format("DD/MM")}</span>
      </div>
    ),
    key: day.date,
    align: "center" as const,
    render: (row: workerPayrollRowProps) => {
      const cell = row.days.find((d) => d.date === day.date);
      if (!cell) return <span className="text-gray-300">-</span>;

      if (cell.worked) {
        const label =
          cell.duty === "Supervision"
            ? t("WORKER_DUTY_SUPERVISION")
            : cell.duty === "OfficeCleaning"
              ? t("WORKER_DUTY_OFFICE")
              : `${cell.reservationsCount} ${t("RESERVATIONS")}`;
        return (
          <Tooltip title={label}>
            <Tag color={cell.duty ? "purple" : "green"} className="m-0 rounded-full px-2">
              {cell.duty ? "ا" : "1"}
            </Tag>
          </Tooltip>
        );
      }

      // Not a worked day: mark it off, or clear what was marked
      return (
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              { key: "Leave", label: t("WORKER_LEAVE") },
              { key: "SickLeave", label: t("WORKER_SICK_LEAVE") },
              { key: "Absence", label: t("WORKER_ABSENCE") },
              ...(cell.leaveType
                ? [{ type: "divider" as const }, { key: "clear", label: t("CLEAR") }]
                : []),
            ],
            onClick: ({ key }) => handleLeave(row, cell, key as workerLeaveType | "clear"),
          }}
        >
          <span className="inline-flex cursor-pointer">
            {cell.leaveType ? (
              <Tag color={LEAVE_COLORS[cell.leaveType]} className="m-0 rounded-full px-2">
                {t(LEAVE_LABELS[cell.leaveType])}
              </Tag>
            ) : (
              <span className="w-7 h-7 leading-7 rounded-md text-gray-300 hover:bg-gray-100">·</span>
            )}
          </span>
        </Dropdown>
      );
    },
  }));

  const columns: TableProps<workerPayrollRowProps>["columns"] = [
    {
      title: t("NAME"),
      dataIndex: "workerName",
      key: "workerName",
      fixed: "left",
      width: 170,
      render: (value: string, row: workerPayrollRowProps) => (
        <div className="flex flex-col leading-tight">
          <span className="font-medium">{value || t("NA")}</span>
          {row.hasOwnRate && (
            <span className="text-[11px] text-gray-400">
              {t("WORKER_DAILY_RATE")}: {formatMoney(row.dailyRate)}
            </span>
          )}
        </div>
      ),
    },
    ...(dayColumns ?? []),
    {
      title: t("WORKER_DAYS_WORKED"),
      dataIndex: "daysWorked",
      key: "daysWorked",
      align: "center",
      render: (value: number) => <span className="font-semibold">{value}</span>,
    },
    {
      title: t("WORKER_TOTAL_SALARY"),
      dataIndex: "totalSalary",
      key: "totalSalary",
      render: (value: number) => <Money value={value} className="font-semibold" />,
    },
    {
      title: t("WORKER_BONUS"),
      key: "bonus",
      width: 110,
      render: (row: workerPayrollRowProps) => (
        <InputNumber
          min={0}
          value={rowValues(row).bonus}
          onChange={(value) => setRowValue(row, { bonus: value ?? 0 })}
          className="w-[90px]"
        />
      ),
    },
    {
      title: t("WORKER_DEDUCTION"),
      key: "deduction",
      width: 110,
      render: (row: workerPayrollRowProps) => (
        <InputNumber
          min={0}
          value={rowValues(row).deduction}
          onChange={(value) => setRowValue(row, { deduction: value ?? 0 })}
          className="w-[90px]"
        />
      ),
    },
    {
      title: t("WORKER_TRANSPORT"),
      key: "transportAmount",
      width: 120,
      render: (row: workerPayrollRowProps) => {
        const value = rowValues(row).transportAmount;
        return (
          <Tooltip title={value === null ? t("WORKER_TRANSPORT_AUTO") : undefined}>
            <InputNumber
              min={0}
              value={value}
              placeholder={formatMoney(row.transportAmount)}
              onChange={(next) => setRowValue(row, { transportAmount: next ?? null })}
              className="w-[100px]"
            />
          </Tooltip>
        );
      },
    },
    {
      title: t("WORKER_NET_SALARY"),
      key: "netSalary",
      render: (row: workerPayrollRowProps) => {
        const values = rowValues(row);
        const net = row.totalSalary + (values.bonus ?? 0) - (values.deduction ?? 0);
        return <Money value={net} className="font-bold text-mainColor" />;
      },
    },
    {
      title: t("WORKER_PAYROLL_CARD"),
      dataIndex: "payrollCardNumber",
      key: "payrollCardNumber",
      render: (card?: string | null) =>
        card ? (
          <span dir="ltr" className="whitespace-nowrap">{card.replace(/(\d{4})(?=\d)/g, "$1 ")}</span>
        ) : (
          <span className="text-gray-400">{t("NA")}</span>
        ),
    },
    {
      title: t("NOTES"),
      key: "notes",
      width: 220,
      render: (row: workerPayrollRowProps) => (
        <Input
          value={rowValues(row).notes}
          onChange={(event) => setRowValue(row, { notes: event.target.value })}
          placeholder={t("NOTES")}
        />
      ),
    },
  ];

  const shiftWeek = (weeks: number) => setWeekDate((current) => current.add(weeks * 7, "day"));

  return (
    <main className="p-4 sm:p-6 lg:p-8 bg-lightGray min-h-screen rounded-lg">
      {/* ── Header: the week, the search and the rates ─────────────────────── */}
      <header className="bg-white p-4 sm:p-6 rounded-2xl shadow-sm mb-6">
        <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-mainColor capitalize">
              {t("WORKER_PAYROLL")}
            </h1>
            <p className="text-sm text-gray-500 mt-1">{t("WORKER_PAYROLL_DESC")}</p>
          </div>

          {week && (
            <div className="flex items-center gap-2 rounded-xl bg-mainColor/5 border border-mainColor/10 px-4 py-2 self-start lg:self-auto">
              <LuCalendarDays className="text-mainColor shrink-0" size={20} />
              <div className="flex flex-col leading-tight">
                <span className="font-semibold text-mainColor">
                  {dayjs(week.weekStart).format("DD-MM-YYYY")} — {dayjs(week.weekEnd).format("DD-MM-YYYY")}
                </span>
                <span className="text-xs text-gray-500">
                  {t("WORKER_DAYS_WORKED")}: {week.totalDaysWorked} · {t("WORKER_NET_SALARY")}:{" "}
                  {formatMoney(week.totalNet)}
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-gray-500 capitalize">{t("WORKER_PAYROLL_WEEK")}</label>
            <div className="flex items-center gap-1">
              <Button onClick={() => shiftWeek(-1)} icon={<LuChevronRight />} className="min-h-10" />
              <DatePicker
                value={weekDate}
                onChange={(date) => date && setWeekDate(date)}
                format="DD-MM-YYYY"
                allowClear={false}
                className="min-h-10 w-full sm:w-[190px]"
              />
              <Button onClick={() => shiftWeek(1)} icon={<LuChevronLeft />} className="min-h-10" />
            </div>
          </div>

          <div className="grow min-w-[200px]">{SearchBox()}</div>

          <Button
            onClick={() => setSettingsOpen(true)}
            icon={<LuSettings />}
            className="min-h-10 capitalize"
          >
            {t("WORKER_PAYROLL_RATES")}
            {settings ? ` (${formatMoney(settings.dailyRate)})` : ""}
          </Button>

          {/* Downloads carry the week and the search, so a file matches the screen */}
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

          <Button
            onClick={handleSave}
            loading={isSaving}
            disabled={dirtyCount === 0}
            icon={<FaRegSave />}
            className="min-h-10 capitalize bg-mainColor text-white hover:bg-mainColor/90 disabled:bg-gray-300 disabled:text-white"
          >
            {dirtyCount > 0 ? `${t("SAVE")} (${dirtyCount})` : t("SAVE")}
          </Button>
        </div>
      </header>

      {isLoading || isFetching ? (
        <Skeleton active paragraph={{ rows: 12 }} />
      ) : (
        <>
          {/* ── Who was on duty each day, instead of on a reservation ─────── */}
          <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 mb-6 overflow-x-auto">
            <h2 className="text-sm font-semibold text-gray-600 capitalize mb-3">{t("WORKER_DUTIES")}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {(week?.duties ?? []).map((duty) => (
                <div key={duty.date} className="rounded-xl border p-3">
                  <div className="flex items-baseline justify-between mb-2">
                    <span className="font-medium capitalize">{duty.dayName}</span>
                    <span className="text-xs text-gray-400">{dayjs(duty.date).format("DD/MM")}</span>
                  </div>

                  <label className="block text-[11px] text-gray-500 mb-1">{t("WORKER_DUTY_SUPERVISION")}</label>
                  <Select
                    mode="multiple"
                    allowClear
                    className="w-full mb-2"
                    placeholder={t("WORKER_DUTY_SUPERVISION")}
                    value={workerOptions
                      .filter((option) => duty.supervision.includes(String(option.label)))
                      .map((option) => option.value)}
                    options={workerOptions}
                    optionFilterProp="label"
                    onChange={(ids) => handleDuty(duty.date, "Supervision", ids as number[])}
                  />

                  <label className="block text-[11px] text-gray-500 mb-1">{t("WORKER_DUTY_OFFICE")}</label>
                  <Select
                    mode="multiple"
                    allowClear
                    className="w-full"
                    placeholder={t("WORKER_DUTY_OFFICE")}
                    value={workerOptions
                      .filter((option) => duty.officeCleaning.includes(String(option.label)))
                      .map((option) => option.value)}
                    options={workerOptions}
                    optionFilterProp="label"
                    onChange={(ids) => handleDuty(duty.date, "OfficeCleaning", ids as number[])}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* ── The sheet itself ──────────────────────────────────────────── */}
          <section className="bg-white rounded-2xl shadow-sm p-4 sm:p-6 overflow-x-auto">
            <Table<workerPayrollRowProps>
              rowKey="workerId"
              size="small"
              columns={columns}
              dataSource={week?.workers ?? []}
              scroll={{ x: "max-content" }}
              pagination={{ pageSize: 50, showSizeChanger: true }}
              locale={{
                emptyText: (
                  <p className="flex items-center gap-2 justify-center w-full text-gray-300 capitalize py-6">
                    <BsBoxSeam size={20} />
                    <span>{t("NO_DATA")}</span>
                  </p>
                ),
              }}
              summary={() =>
                week ? (
                  <Table.Summary.Row className="bg-gray-50 font-semibold">
                    <Table.Summary.Cell index={0}>
                      {t("WORKER_WORKING_COUNT")}: {week.workingWorkersCount}
                    </Table.Summary.Cell>
                    {week.days.map((day, dayIndex) => (
                      <Table.Summary.Cell key={day.date} index={dayIndex + 1} align="center">
                        {week.workersPerDay?.[dayjs(day.date).format("YYYY-MM-DD")] ?? 0}
                      </Table.Summary.Cell>
                    ))}
                    <Table.Summary.Cell index={8} align="center">
                      {week.totalDaysWorked}
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={9}>
                      <Money value={week.totalSalaries} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={10}>
                      <Money value={week.totalBonus} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={11}>
                      <Money value={week.totalDeduction} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={12}>
                      <Money value={week.totalTransport} />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={13}>
                      <Money value={week.totalNet} className="text-mainColor" />
                    </Table.Summary.Cell>
                    <Table.Summary.Cell index={14} />
                  </Table.Summary.Row>
                ) : null
              }
            />
          </section>
        </>
      )}

      {/* ── The default rates ─────────────────────────────────────────────── */}
      <Modal
        open={settingsOpen}
        title={t("WORKER_PAYROLL_RATES")}
        onCancel={() => setSettingsOpen(false)}
        onOk={handleSaveSettings}
        okText={t("SAVE")}
        cancelText={t("CANCEL")}
        confirmLoading={isSavingSettings}
      >
        <p className="text-sm text-gray-500 mb-4">{t("WORKER_PAYROLL_RATES_DESC")}</p>

        <label className="block text-xs font-medium text-gray-500 mb-1">{t("WORKER_DAILY_RATE")}</label>
        <InputNumber min={0} value={rateDraft} onChange={setRateDraft} className="w-full mb-4" />

        <label className="block text-xs font-medium text-gray-500 mb-1">{t("WORKER_TRANSPORT_PER_DAY")}</label>
        <InputNumber min={0} value={transportDraft} onChange={setTransportDraft} className="w-full" />
      </Modal>
    </main>
  );
};

export default WorkerPayroll;
