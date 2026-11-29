import type {
  payrollSettingsProps,
  saveWorkerDailyDutyProps,
  saveWorkerLeaveProps,
  saveWorkerPayrollWeekProps,
  SingleAPIResponse,
  workerPayrollWeekProps,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const workerPayroll = API.injectEndpoints({
  endpoints: (builder) => ({
    // اليومية و المواصلات الافتراضية
    getPayrollSettings: builder.query<SingleAPIResponse<payrollSettingsProps>, void>({
      query: () => ({
        url: "/WorkerPayroll/GetPayrollSettings",
        method: "GET",
      }),
      providesTags: ["workerPayroll"],
    }),

    updatePayrollSettings: builder.mutation<
      SingleAPIResponse<payrollSettingsProps>,
      payrollSettingsProps
    >({
      query: (data) => ({
        url: "/WorkerPayroll/UpdatePayrollSettings",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["workerPayroll"],
    }),

    // جدول القبض: the week holding the date sent, Thursday to Wednesday. "weekDate" rather than
    // "date": browsers forbid scripts from setting a header called "Date" and silently drop it.
    getPayrollWeek: builder.query<
      SingleAPIResponse<workerPayrollWeekProps>,
      { weekDate?: string; searchKey?: string } | void
    >({
      query: (params) => ({
        url: "/WorkerPayroll/GetPayrollWeek",
        method: "GET",
        headers: {
          ...(params?.weekDate ? { weekDate: params.weekDate } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
      }),
      // Worker assignments on reservations feed the week, so it goes stale with them too
      providesTags: ["workerPayroll", "reservations"],
    }),

    // The same week as a file; it carries the screen's filters so the download matches it
    getPayrollWeekPdf: builder.query<Blob, { weekDate?: string; searchKey?: string } | void>({
      query: (params) => ({
        url: "/WorkerPayroll/GetPayrollWeekPdf",
        method: "GET",
        headers: {
          ...(params?.weekDate ? { weekDate: params.weekDate } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    getPayrollWeekExcel: builder.query<Blob, { weekDate?: string; searchKey?: string } | void>({
      query: (params) => ({
        url: "/WorkerPayroll/GetPayrollWeekExcel",
        method: "GET",
        headers: {
          ...(params?.weekDate ? { weekDate: params.weekDate } : {}),
          ...(params?.searchKey ? { searchKey: params.searchKey } : {}),
        },
        responseHandler: (response: Response) => response.blob(),
        cache: "no-cache",
      }),
    }),

    savePayrollWeek: builder.mutation<SingleAPIResponse<number>, saveWorkerPayrollWeekProps>({
      query: (data) => ({
        url: "/WorkerPayroll/SavePayrollWeek",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["workerPayroll"],
    }),

    saveWorkerLeave: builder.mutation<SingleAPIResponse<number>, saveWorkerLeaveProps>({
      query: (data) => ({
        url: "/WorkerPayroll/SaveWorkerLeave",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["workerPayroll"],
    }),

    deleteWorkerLeave: builder.mutation<
      SingleAPIResponse<number>,
      { workerId: number; date: string }
    >({
      query: (data) => ({
        url: "/WorkerPayroll/DeleteWorkerLeave",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["workerPayroll"],
    }),

    // Send the whole set for that day and duty; whoever is missing from it comes off duty
    saveWorkerDailyDuty: builder.mutation<SingleAPIResponse<number>, saveWorkerDailyDutyProps>({
      query: (data) => ({
        url: "/WorkerPayroll/SaveDailyDuty",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["workerPayroll"],
    }),
  }),
});

export const {
  useGetPayrollSettingsQuery,
  useUpdatePayrollSettingsMutation,
  useGetPayrollWeekQuery,
  useSavePayrollWeekMutation,
  useLazyGetPayrollWeekPdfQuery,
  useLazyGetPayrollWeekExcelQuery,
  useSaveWorkerLeaveMutation,
  useDeleteWorkerLeaveMutation,
  useSaveWorkerDailyDutyMutation,
} = workerPayroll;
