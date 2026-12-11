import { useEffect, useState } from "react";
import {
  Button,
  DatePicker,
  Popconfirm,
  Popover,
  Select,
  Tag,
  type TableProps,
} from "antd";
import { skipToken } from "@reduxjs/toolkit/query";
import dayjs, { type Dayjs } from "dayjs";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { AiOutlineDelete, AiOutlineEye } from "react-icons/ai";
import { BiEdit } from "react-icons/bi";
import { RiUserAddLine } from "react-icons/ri";
import { toast } from "react-toastify";
import Title from "../../components/Common/Title/title";
import useCustomDataTable from "../../components/Common/Datatable/dataTable";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import { useAppSelector } from "../../components/APIs/store";
import {
  useDeleteLeadMutation,
  useGetAllLeadsQuery,
  useGetLeadCreatorsQuery,
} from "../../components/APIs/Leads/LEADS_QUERY";
import {
  useGetAllPackagesListQuery,
  useGetAreasQuery,
  useGetCitiesQuery,
} from "../../components/APIs/Seeders/SEEDERS_RTK_QUERY";
import { useGetUnitScenarioLeavesQuery } from "../../components/APIs/UnitScenario/UNIT_SCENARIO_QUERY";
import { fullDateFormat, handleApiError } from "../../components/Utilities/helper";
import type { leadFilterProps, leadProps } from "../../components/Utilities/Types/types";
import { isAdmin, isSuperAdmin } from "../../Utilities/utilities";
import LeadForm from "./Components/leadForm";

const iconButton = "size-10 [&>span]:flex [&>span]:items-center";

const Actions = ({ lead, onEdit }: { lead: leadProps; onEdit: () => void }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [deleteLead, { isLoading }] = useDeleteLeadMutation();

  if (lead.isConverted) {
    return (
      <Button
        icon={<AiOutlineEye size={18} />}
        onClick={() => navigate(`/clients/view-client?id=${lead.customerId}`)}
      >
        {t("LEAD_VIEW_CUSTOMER")}
      </Button>
    );
  }

  const handleDelete = async () => {
    try {
      await deleteLead({ id: lead.id }).unwrap();
      toast.success(t("LEAD_DELETED_SUCCESS"));
    } catch (error) {
      handleApiError(error, t("LEAD_DELETE_FAILED"));
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        className="bg-mainColor text-white"
        icon={<RiUserAddLine size={18} />}
        onClick={() => navigate(`/clients/add-client?leadId=${lead.id}`)}
      >
        {t("CONVERT_TO_CUSTOMER")}
      </Button>
      <Button
        shape="circle"
        title={t("EDIT")}
        className={iconButton}
        onClick={onEdit}
        icon={<BiEdit size={20} />}
      />
      {/* Only admins can delete (enforced by the API too) */}
      {(isAdmin() || isSuperAdmin()) && (
        <Popconfirm
          title={t("DELETE_LEAD")}
          description={t("DELETE_LEAD_CONFIRM")}
          okText={t("DELETE")}
          cancelText={t("CANCEL")}
          okButtonProps={{ danger: true, loading: isLoading }}
          onConfirm={handleDelete}
        >
          <Button
            danger
            shape="circle"
            title={t("DELETE")}
            className={iconButton}
            icon={<AiOutlineDelete size={20} />}
          />
        </Popconfirm>
      )}
    </div>
  );
};

// Notes can be long: the table shows the start, pointing at or tapping it shows the rest
const Notes = ({ text }: { text?: string | null }) => {
  const { t } = useTranslation();
  if (!text) return t("NA");
  return (
    <Popover
      trigger={["hover", "click"]}
      content={
        <p className="max-w-[min(420px,80vw)] max-h-[50vh] overflow-y-auto whitespace-pre-wrap wrap-anywhere">
          {text}
        </p>
      }
    >
      <p className="max-w-[200px] truncate cursor-pointer">{text}</p>
    </Popover>
  );
};

type leadStatus = "open" | "converted" | "all";
type leadFilters = Omit<leadFilterProps, "page" | "size" | "search" | "isConverted">;

const { RangePicker } = DatePicker;

// The API takes days, not instants
const toDay = (date?: Dayjs | null) => date?.format("YYYY-MM-DD");
const toRange = (from?: string, to?: string): [Dayjs | null, Dayjs | null] => [
  from ? dayjs(from) : null,
  to ? dayjs(to) : null,
];

// العملاء المحتملون: people who only gave the basics, until they complete a profile
export default function Leads() {
  const { t } = useTranslation();
  const { lang } = useAppSelector((state) => state?.lang);
  const [status, setStatus] = useState<leadStatus>("open");
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });
  const [form, setForm] = useState<{ open: boolean; lead?: leadProps }>({ open: false });
  const [filters, setFilters] = useState<leadFilters>({});
  const { SearchBox, debounceValue, resetSearch } = useSearchBox({ placeholder: t("SEARCH_LEADS") });
  const search = debounceValue.trim();

  useEffect(() => {
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, [search, status, filters]);

  const { data: cities } = useGetCitiesQuery({});
  const { data: areas, isFetching: areasLoading } = useGetAreasQuery(
    filters.cityId ? { cityId: String(filters.cityId) } : skipToken,
  );
  const { data: unitScenarios } = useGetUnitScenarioLeavesQuery();
  const { data: packages } = useGetAllPackagesListQuery(undefined);
  const { data: creators } = useGetLeadCreatorsQuery();

  const changeFilters = (changes: leadFilters) =>
    setFilters((prev) => ({ ...prev, ...changes }));
  const hasFilters =
    !!search || status !== "open" || Object.values(filters).some((value) => value !== undefined);
  const resetFilters = () => {
    resetSearch();
    setStatus("open");
    setFilters({});
  };

  const { data: leads, isFetching } = useGetAllLeadsQuery({
    page: pagination.current,
    size: pagination.pageSize,
    search,
    isConverted: status === "all" ? undefined : status === "converted",
    ...filters,
  });

  const localName = (name?: string | null, arName?: string | null) =>
    (lang === "ar" ? arName || name : name) || t("NA");

  const columns: NonNullable<TableProps<leadProps>["columns"]> = [
    { title: t("ID"), dataIndex: "id", key: "id" },
    { title: t("FULL_NAME"), dataIndex: "fullName", key: "fullName" },
    {
      title: t("LEAD_MOBILE"),
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      render: (value: string) => <span dir="ltr">{value}</span>,
    },
    { title: t("CITY"), key: "city", render: (_, lead) => localName(lead.cityName, lead.cityArName) },
    { title: t("AREA"), key: "area", render: (_, lead) => localName(lead.areaName, lead.areaArName) },
    {
      title: t("LEAD_REQUEST_KIND"),
      key: "kind",
      render: (_, lead) => (
        <div className="flex flex-col items-start gap-1">
          <Tag color={lead.isReservation ? "blue" : "default"}>
            {t(lead.isReservation ? "LEAD_RESERVATION" : "LEAD_INQUIRY")}
          </Tag>
          <Tag color={lead.isOldCustomer ? "purple" : "default"}>
            {t(lead.isOldCustomer ? "LEAD_OLD_CUSTOMER" : "LEAD_NEW_CUSTOMER")}
          </Tag>
        </div>
      ),
    },
    {
      title: t("UNIT_DETAILS"),
      key: "unitDetails",
      render: (_, lead) =>
        lead.unitAnswers?.length ? (
          <div className="min-w-[180px]">
            <p>
              {lead.unitAnswers
                .map((answer) => localName(answer.name, answer.arName))
                .join(" › ")}
            </p>
            {lead.packageId ? (
              <p className="font-medium">
                {localName(lead.packageTitle, lead.packageArTitle)}
                {lead.estimatedPrice != null &&
                  ` (≈ ${lead.estimatedPrice.toLocaleString("en-US")} ${t("EGP")})`}
              </p>
            ) : null}
          </div>
        ) : (
          t("NA")
        ),
    },
    {
      title: t("LEAD_PREFERRED_DAYS"),
      key: "preferredDays",
      render: (_, lead) =>
        lead.preferredDays?.length ? (
          <div className="flex max-w-[220px] flex-wrap gap-1">
            {lead.preferredDays.map((day) => (
              <Tag key={day}>{dayjs(day).format("DD/MM/YYYY")}</Tag>
            ))}
          </div>
        ) : (
          t("NA")
        ),
    },
    {
      title: t("LEAD_GENERAL_NOTES"),
      dataIndex: "generalNotes",
      key: "generalNotes",
      render: (text?: string | null) => <Notes text={text} />,
    },
    {
      title: t("LEAD_LAYOUT_NOTES"),
      dataIndex: "layoutNotes",
      key: "layoutNotes",
      render: (text?: string | null) => <Notes text={text} />,
    },
    {
      title: t("STATUS"),
      key: "status",
      render: (_, lead) =>
        lead.isConverted ? (
          <Tag color="green">{t("LEAD_CONVERTED")}</Tag>
        ) : (
          <Tag color="orange">{t("LEAD_OPEN")}</Tag>
        ),
    },
    {
      title: t("CREATED_BY"),
      dataIndex: "createdByName",
      key: "createdByName",
      render: (value?: string | null) => value || t("NA"),
    },
    {
      title: t("CREATION_DATE"),
      dataIndex: "creationDate",
      key: "creationDate",
      render: (value: string) => fullDateFormat(value),
    },
    {
      title: t("ACTIONS"),
      key: "actions",
      render: (_, lead) => <Actions lead={lead} onEdit={() => setForm({ open: true, lead })} />,
    },
  ];

  const { renderDataTable } = useCustomDataTable<leadProps>({
    cols: columns,
    data: leads?.data ?? [],
    isLoading: isFetching,
    total: leads?.paginationHeader?.totalItems ?? 0,
    pagination,
    onChange: (next) =>
      setPagination({ current: next.current ?? 1, pageSize: next.pageSize ?? 10 }),
  });

  return (
    <div>
      <section>
        <Title
          title={t("LEADS")}
          component={() => (
            <Button
              onClick={() => setForm({ open: true })}
              className="bg-mainColor px-4 text-white py-5 text-sm"
            >
              {t("ADD_LEAD")}
            </Button>
          )}
        />
      </section>

      <section className="my-8 grid grid-cols-2 items-end gap-4 lg:grid-cols-4 [&_label]:mb-1 [&_label]:block [&_label]:text-sm [&_label]:font-medium [&_label]:capitalize">
        <div className="col-span-2">{SearchBox()}</div>
        <div>
          <label>{t("STATUS")}</label>
          <Select<leadStatus>
            className="w-full"
            value={status}
            onChange={setStatus}
            options={[
              { value: "open", label: t("LEAD_OPEN") },
              { value: "converted", label: t("LEAD_CONVERTED") },
              { value: "all", label: t("ALL_STATUSES") },
            ]}
          />
        </div>
        <div>
          <label>{t("LEAD_CUSTOMER_KIND")}</label>
          <Select
            allowClear
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.isOldCustomer}
            onChange={(isOldCustomer?: boolean) => changeFilters({ isOldCustomer })}
            options={[
              { value: false, label: t("LEAD_NEW_CUSTOMER") },
              { value: true, label: t("LEAD_OLD_CUSTOMER") },
            ]}
          />
        </div>
        <div>
          <label>{t("LEAD_REQUEST_KIND")}</label>
          <Select
            allowClear
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.isReservation}
            onChange={(isReservation?: boolean) => changeFilters({ isReservation })}
            options={[
              { value: false, label: t("LEAD_INQUIRY") },
              { value: true, label: t("LEAD_RESERVATION") },
            ]}
          />
        </div>
        <div>
          <label>{t("CITY")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.cityId}
            onChange={(cityId?: number) => changeFilters({ cityId, areaId: undefined })}
            options={cities?.data?.map((city) => ({
              value: Number(city.id),
              label: localName(city.name, city.arName),
            }))}
          />
        </div>
        <div>
          <label>{t("AREA")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            disabled={!filters.cityId}
            loading={areasLoading}
            value={filters.areaId}
            onChange={(areaId?: number) => changeFilters({ areaId })}
            options={
              // While another city's areas load, don't offer the previous ones
              areasLoading
                ? []
                : areas?.data?.map((area) => ({
                    value: Number(area.id),
                    label: localName(area.name, area.arName),
                  }))
            }
          />
        </div>
        <div>
          <label>{t("UNIT_DETAILS")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            popupMatchSelectWidth={false}
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.unitScenarioId}
            onChange={(unitScenarioId?: number) => changeFilters({ unitScenarioId })}
            options={unitScenarios?.data?.map((item) => ({
              value: Number(item.id),
              label: localName(item.path, item.arPath),
            }))}
          />
        </div>
        <div>
          <label>{t("PACKAGE")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.packageId}
            onChange={(packageId?: number) => changeFilters({ packageId })}
            options={packages?.data?.map((item) => ({
              value: Number(item.id),
              label: localName(item.name, item.arName),
            }))}
          />
        </div>
        <div>
          <label>{t("CREATED_BY")}</label>
          <Select
            allowClear
            showSearch
            optionFilterProp="label"
            className="w-full"
            placeholder={t("EXPENSES_FILTER_ALL")}
            value={filters.createdBy}
            onChange={(createdBy?: string) => changeFilters({ createdBy })}
            options={creators?.data?.map((user) => ({ value: user.id, label: user.name }))}
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label>{t("CREATION_DATE")}</label>
          <RangePicker
            className="w-full"
            format="DD/MM/YYYY"
            placeholder={[t("START_DATE"), t("END_DATE")]}
            allowEmpty={[true, true]}
            value={toRange(filters.createdFrom, filters.createdTo)}
            onChange={(days) =>
              changeFilters({ createdFrom: toDay(days?.[0]), createdTo: toDay(days?.[1]) })
            }
          />
        </div>
        <div className="col-span-2 sm:col-span-1">
          <label>{t("LEAD_PREFERRED_DAYS")}</label>
          <RangePicker
            className="w-full"
            format="DD/MM/YYYY"
            placeholder={[t("START_DATE"), t("END_DATE")]}
            allowEmpty={[true, true]}
            value={toRange(filters.preferredFrom, filters.preferredTo)}
            onChange={(days) =>
              changeFilters({ preferredFrom: toDay(days?.[0]), preferredTo: toDay(days?.[1]) })
            }
          />
        </div>
        <Button className="w-fit" disabled={!hasFilters} onClick={resetFilters}>
          {t("RESET")}
        </Button>
      </section>

      <section className="mt-8">{renderDataTable()}</section>

      <LeadForm
        open={form.open}
        lead={form.lead}
        close={() => setForm((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
}
