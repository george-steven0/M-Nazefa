import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Title from "../../components/Common/Title/title";
import { useTranslation } from "react-i18next";
import { useSearchBox } from "../../components/Common/Search/searchInput";
import {
  Badge,
  Button,
  DatePicker,
  Select,
  Table,
  Tooltip,
  type TableProps,
} from "antd";
import dayjs, { type Dayjs } from "dayjs";
import type {
  holdReservationProps,
  serviceFormProps,
} from "../../components/Utilities/Types/types";
import {
  useAddHoldReservationMutation,
  useGetAllReservationsQuery,
  useGetHoldReservationQuery,
} from "../../components/APIs/Reservations/RESERVATION_QUERY";
import { AiOutlineEye, AiOutlineThunderbolt } from "react-icons/ai";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useEffect, useMemo, useState } from "react";
import HoldReservationModal from "./Components/holdReservationModal";
import ComplaintForm from "../Complaints/Components/complaintForm";
import ReservationComplaintsModal from "./Components/reservationComplaintsModal";
import CancelReservationModal from "./Components/cancelReservationModal";
import { cancellationInfo } from "./Components/cancellationInfo";
import FeedbackForm from "../ReservationFeedback/Components/feedbackForm";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { handleApiError, isReservationClosed } from "../../components/Utilities/helper";
import { useAppSelector } from "../../components/APIs/store";
import { BsBoxSeam } from "react-icons/bs";
import { isAdmin, isSuperAdmin } from "../../Utilities/utilities";
import { BiEdit, BiPlus } from "react-icons/bi";
import { RiCustomerService2Fill } from "react-icons/ri";
import { MdOutlineFeedback } from "react-icons/md";

const Actions = ({ data }: { data: serviceFormProps }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isCancelled = data?.isActive === false;
  const isClosed = isReservationClosed(data);
  const handleNavigateEdit = () => {
    navigate(`edit-reservation?id=${data?.id}`);
    // console.log(data);
  };
  const handleNavigateView = () => {
    navigate(`reservation-details?id=${data?.id}`);
    // console.log(data);
  };
  return (
    <div className="flex items-center gap-2">
      <Tooltip
        title={
          isCancelled
            ? t("CANCELLED_CANNOT_EDIT")
            : isClosed
              ? t("DONE_CANNOT_EDIT")
              : undefined
        }
      >
        <Button
          shape="circle"
          className="hover:bg-mainColor/60 hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
          onClick={handleNavigateEdit}
          disabled={isCancelled || isClosed}
          icon={<BiEdit size={20} />}
        />
      </Tooltip>
      <Button
        className="hover:bg-mainGray/60 hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
        shape="circle"
        onClick={handleNavigateView}
        icon={<AiOutlineEye size={20} />}
      />
    </div>
  );
};

export const Reservations = () => {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const { lang } = useAppSelector((state) => state?.lang);

  // Only admins can cancel (enforced by the API too)
  const canCancel = isAdmin() || isSuperAdmin();
  const [cancelTarget, setCancelTarget] = useState<{
    id: string | number;
    paidAmount?: number;
  } | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<holdReservationProps>({
    defaultValues: {
      dateFrom: "",
      dateTo: "",
    },
  });

  // console.log(isDirty);

  const { SearchBox, debounceValue } = useSearchBox({
    placeholder: t("SEARCH_RESERVATIONS"),
  });

  const [statusFilter, setStatusFilter] = useState<string | undefined>(
    undefined,
  );
  const [dateFilter, setDateFilter] = useState<Dayjs | null>(null);

  const {
    data: reservations,
    isLoading,
    isFetching,
  } = useGetAllReservationsQuery({
    search: encodeURIComponent(debounceValue),
    status: statusFilter,
    date: dateFilter ? dateFilter.format("YYYY-MM-DD") : undefined,
  });

  // console.log(reservations?.data);

  const navigate = useNavigate();

  // ── Add Complaint / Feedback (per reservation) ─────────────────────────────
  const [isComplaintModalOpen, setIsComplaintModalOpen] = useState(false);
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [isComplaintsListModalOpen, setIsComplaintsListModalOpen] =
    useState(false);
  const [activeReservationId, setActiveReservationId] = useState<
    string | number | null
  >(null);

  const openComplaintsListModal = (reservationId: string | number) => {
    setActiveReservationId(reservationId);
    setIsComplaintsListModalOpen(true);
  };

  const openAddComplaintModal = (reservationId: string | number) => {
    setActiveReservationId(reservationId);
    setIsComplaintModalOpen(true);
  };

  const openAddFeedbackModal = (reservationId: string | number) => {
    setActiveReservationId(reservationId);
    setIsFeedbackModalOpen(true);
  };

  const columns: TableProps<serviceFormProps>["columns"] = [
    {
      title: t("ID"),
      dataIndex: "id",
      key: "id",
      render: (text) => <p>{text}</p>,
    },
    {
      title: t("CUSTOMER_NAME"),
      dataIndex: "customerName",
      key: "customerName",
      render: (text) => <p>{text}</p>,
    },
    {
      title: t("RESERVATION_DATE"),
      dataIndex: "reservationDate",
      key: "reservationDate",
      render: (text) => <span>{dayjs(text).format("DD-MM-YYYY hh:mm A")}</span>,
    },
    {
      title: t("RESERVATION_AMOUNT"),
      dataIndex: "reservationAmount",
      key: "reservationAmount",
      render: (text) => <p>{text} L.E</p>,
    },
    {
      title: t("NO_WORKERS"),
      dataIndex: "numberOfWorkers",
      key: "numberOfWorkers",
      render: (text) => <p>{text}</p>,
    },
    {
      title: t("GENERAL_COMMENTS"),
      dataIndex: "generalComments",
      key: "generalComments",
      render: (text) => <span>{text}</span>,
    },
    {
      title: t("CREATED_BY"),
      dataIndex: "createdBy",
      key: "createdBy",
      render: (text) => <p>{text || t("NA")}</p>,
    },
    {
      title: t("STATUS"),
      // dataIndex: "isActive",
      key: "isActive",
      render: (row) => (
        <span>
          {row?.isActive ? (
            canCancel ? (
              <Button
                className="text-red-500 bg-transparent border-red-500 hover:bg-red-500 hover:text-white transition-all duration-300"
                onClick={() =>
                  setCancelTarget({ id: row?.id, paidAmount: row?.paidAmount })
                }
              >
                {t("CANCEL")}
              </Button>
            ) : (
              <span className="text-green-600 border border-green-500/60 px-2 py-1 rounded-md">
                {t("ACTIVE")}
              </span>
            )
          ) : (
            <Tooltip title={cancellationInfo(row, t)}>
              <span className="text-gray-500/80 border border-gray-300 px-2 py-1 rounded-md cursor-help">
                {t("CANCELLED")}
              </span>
            </Tooltip>
          )}
        </span>
      ),
    },

    {
      title: t("IS_CONFIRMED"),
      dataIndex: "isConfirmed",
      key: "isConfirmed",
      // Confirmed and OnSpot are independent, so both are shown
      render: (isConfirmed, row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          {isConfirmed ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-green-500/60 bg-green-50 px-2.5 py-1 text-sm font-medium text-green-600">
              <FaCheckCircle size={14} />
              {t("CONFIRMED")}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-300 bg-gray-100 px-2.5 py-1 text-sm font-medium text-gray-500">
              <FaTimesCircle size={14} />
              {t("NOT_CONFIRMED")}
            </span>
          )}
          {row?.onSpot && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/60 bg-amber-50 px-2.5 py-1 text-sm font-medium text-amber-700">
              <AiOutlineThunderbolt size={14} />
              {t("ON_SPOT")}
            </span>
          )}
        </div>
      ),
    },

    {
      title: t("COMPLAIN"),
      key: "complain",
      render: (row) => (
        <div className="flex items-center gap-2">
          {/* Click handler on wrapper so both the badge count and the button open the modal */}
          <span
            className={row?.complaintsCount ? "cursor-pointer" : undefined}
            onClick={() =>
              row?.complaintsCount && openComplaintsListModal(row?.id)
            }
          >
            <Badge count={row?.complaintsCount ?? 0} size="small">
              <Button
                shape="circle"
                className="hover:bg-mainGray/60 hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
                disabled={!row?.complaintsCount}
                icon={<RiCustomerService2Fill size={18} />}
              />
            </Badge>
          </span>
          <Button
            shape="circle"
            className="bg-green-600/60 hover:bg-green-600 border-green-600 text-white size-10 [&>span]:flex [&>span]:items-center"
            onClick={() => openAddComplaintModal(row?.id)}
            icon={<BiPlus size={18} />}
          />
        </div>
      ),
    },
    {
      title: t("FEEDBACK"),
      key: "feedback",
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            shape="circle"
            className="hover:bg-mainGray/60 hover:text-white hover:border-transparent size-10 [&>span]:flex [&>span]:items-center"
            onClick={() => navigate("/reservation-feedback")}
            icon={<MdOutlineFeedback size={18} />}
          />
          <Button
            shape="circle"
            className="bg-green-600/60 hover:bg-green-600 border-green-600 text-white size-10 [&>span]:flex [&>span]:items-center"
            onClick={() => openAddFeedbackModal(row?.id)}
            icon={<BiPlus size={18} />}
          />
        </div>
      ),
    },
    {
      title: t("ACTIONS"),
      render: (data) => <Actions data={data} />,
    },
  ];

  const reservationsList: serviceFormProps[] = useMemo(
    () => reservations?.data || [],
    [reservations?.data],
  );

  const handleNavigateAdd = () => {
    navigate(`/reservations/add-reservation`);
  };

  const handleTitleComponent = () => {
    return (
      <div className="flex gap-2 items-center [&>button]:py-5 [&>button]:capitalize">
        <Button
          onClick={handleNavigateAdd}
          className="text-white bg-mainColor "
        >
          {t("ADD_RESERVATION")}
        </Button>

        {(isAdmin() || isSuperAdmin()) && (
          <Button
            onClick={openHoldReservationModal}
            className="text-white bg-mainOrange "
          >
            {t("AVAILABLE_APPOINTMENTS")}
          </Button>
        )}
      </div>
    );
  };

  // Hold Reservation Modal

  const [
    addHoldReservation,
    {
      isLoading: holdAddReservationLoading,
      // isSuccess: holdAddReservationSuccess,
    },
  ] = useAddHoldReservationMutation();

  const {
    data: holdReservation,
    isLoading: holdReservationLoading,
    isFetching: holdReservationIsFetching,
    isSuccess: holdReservationSuccess,
  } = useGetHoldReservationQuery();

  // console.log(holdReservation);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const openHoldReservationModal = () => {
    setIsModalOpen(true);
  };

  const closeHoldReservationModal = () => {
    setIsModalOpen(false);
  };

  // console.log(holdReservationSuccess);

  useEffect(() => {
    if (isModalOpen && holdReservationSuccess) {
      reset({
        dateFrom: holdReservation?.data?.[0]?.dateFrom,
        dateTo: holdReservation?.data?.[0]?.dateTo,
      });
    }
  }, [holdReservation?.data, holdReservationSuccess, reset, isModalOpen]);

  const handleHoldReservationSubmit = async (data: holdReservationProps) => {
    // console.log(data);

    const formData = {
      dateFrom: dayjs(data.dateFrom).format("YYYY-MM-DDTHH:mm:ss[Z]"),
      dateTo: dayjs(data.dateTo).format("YYYY-MM-DDTHH:mm:ss[Z]"),
    };

    // console.log(formData);

    try {
      await addHoldReservation(formData).unwrap();
      closeHoldReservationModal();
      toast.success(t("AVAILABLE_APPOINTMENTS_UPDATED_SUCCESS"));
    } catch (error) {
      handleApiError(error, t("UPDATE_APPOINTMENTS_FAILED"));
    }
  };

  const isChildClientPage =
    pathname.includes("add-reservation") ||
    pathname.includes("edit-reservation") ||
    pathname.includes("reservation-details");

  if (isChildClientPage) {
    return <Outlet />;
  }
  return (
    <main>
      <header>
        <Title title={t("RESERVATIONS")} component={handleTitleComponent()} />
      </header>

      <div>
        <section className="my-8 flex flex-wrap items-center gap-4">
          <div className="w-full sm:max-w-[80%] lg:max-w-[40%]">
            {SearchBox()}
          </div>

          <Select
            allowClear
            placeholder={t("FILTER_BY_STATUS")}
            className="min-h-10 w-full sm:w-[220px] [&_.ant-select-selector]:min-h-10"
            value={statusFilter}
            onChange={(value) => setStatusFilter(value)}
            options={[
              { value: "Confirmed", label: t("CONFIRMED") },
              { value: "Pending", label: t("PENDING") },
              { value: "OnSpot", label: t("ON_SPOT") },
              { value: "ConfirmedOnSpot", label: t("CONFIRMED_ON_SPOT") },
            ]}
          />

          <DatePicker
            allowClear
            placeholder={t("FILTER_BY_DATE")}
            className="min-h-10 w-full sm:w-[220px]"
            format="DD-MM-YYYY"
            value={dateFilter}
            onChange={(date) => setDateFilter(date)}
          />
        </section>

        <section className="mt-8 overflow-x-auto">
          <Table<serviceFormProps>
            rowKey="id"
            columns={columns}
            dataSource={reservationsList}
            loading={isLoading || isFetching}
            scroll={{ x: "max-content" }}
            className="w-full"
            expandable={{
              expandedRowRender: (row) => (
                <section className="flex flex-col gap-1">
                  {/* <p className="capitalize text-lg font-semibold text-gray-800">
                    {t("WORKERS_DETAILS")}:
                  </p> */}
                  <div className="flex justify-start flex-wrap gap-5">
                    {row?.reservationWorkers &&
                    row?.reservationWorkers?.length !== 0 ? (
                      row?.reservationWorkers?.map((worker) => (
                        <div key={worker.workerId} className="flex gap-2 bg-[#f3f3f3] py-1 pe-2 rounded-r-md">
                          <span className="w-[3px] h-6 bg-mainOrange rounded-full" />
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-gray-600">
                              {t("WORKER")} :{" "}
                            </span>
                            <span className="text-gray-500">
                              {lang === "ar"
                                ? worker.workerArName
                                : worker.workerName}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="flex items-center gap-2 justify-center w-full text-gray-300 capitalize">
                        <BsBoxSeam size={20} />

                        <span>{t("NO_DATA_FOUND")}</span>
                      </p>
                    )}
                  </div>
                </section>
              ),
            }}
            // onRow={(record) => ({
            //   onClick: () => handleRowClick(record),
            //   style: {
            //     cursor: "pointer",
            //   },
            // })}
          />
        </section>
      </div>

      <HoldReservationModal
        open={isModalOpen}
        close={closeHoldReservationModal}
        loading={
          holdReservationLoading ||
          holdReservationIsFetching ||
          holdAddReservationLoading
        }
        t={t}
        submitFunction={handleHoldReservationSubmit}
        control={control}
        handleSubmit={handleSubmit}
        errors={errors}
        isDirty={isDirty}
      />

      <ComplaintForm
        open={isComplaintModalOpen}
        onClose={() => setIsComplaintModalOpen(false)}
        reservationId={activeReservationId}
      />

      <CancelReservationModal
        open={cancelTarget !== null}
        reservationId={cancelTarget?.id ?? null}
        paidAmount={cancelTarget?.paidAmount}
        onClose={() => setCancelTarget(null)}
      />

      <ReservationComplaintsModal
        open={isComplaintsListModalOpen}
        onClose={() => setIsComplaintsListModalOpen(false)}
        reservationId={activeReservationId}
      />

      <FeedbackForm
        open={isFeedbackModalOpen}
        onClose={() => setIsFeedbackModalOpen(false)}
        reservationId={activeReservationId}
      />
    </main>
  );
};
