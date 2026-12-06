import type {
  expenseFilterProps,
  expenseProps,
  expensesItemProps,
  seedersProps,
  SingleAPIResponse,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const expensesQuery = API.injectEndpoints({
  endpoints: (builder) => ({
    // ---------- Expenses items (lookup) ----------
    getAllExpensesItems: builder.query<SingleAPIResponse<expensesItemProps[]>, void>({
      query: () => ({ url: "/Expenses/GetAllExpensesItems", method: "GET" }),
      providesTags: ["expensesItems"],
    }),

    getExpensesItemsDDL: builder.query<SingleAPIResponse<seedersProps[]>, void>({
      query: () => ({ url: "/Expenses/GetExpensesItemsDDL", method: "GET" }),
      providesTags: ["expensesItems"],
    }),

    addExpensesItem: builder.mutation<SingleAPIResponse<number>, expensesItemProps>({
      query: (data) => ({ url: "/Expenses/AddExpensesItem", method: "POST", body: data }),
      invalidatesTags: ["expensesItems"],
    }),

    editExpensesItem: builder.mutation<SingleAPIResponse<number>, expensesItemProps>({
      query: (data) => ({ url: "/Expenses/EditExpensesItem", method: "POST", body: data }),
      invalidatesTags: ["expensesItems", "expenses"],
    }),

    deleteExpensesItem: builder.mutation<SingleAPIResponse<number>, { id: number | string }>({
      query: ({ id }) => ({
        url: "/Expenses/DeleteExpensesItem",
        method: "POST",
        headers: { id: String(id) },
      }),
      invalidatesTags: ["expensesItems"],
    }),

    // ---------- Expenses ----------
    getAllExpenses: builder.query<SingleAPIResponse<expenseProps[]>, expenseFilterProps>({
      query: (filter) => ({
        url: "/Expenses/GetAllExpenses",
        method: "GET",
        headers: {
          ...(filter.fromDate ? { fromDate: filter.fromDate } : {}),
          ...(filter.toDate ? { toDate: filter.toDate } : {}),
          ...(filter.expensesItemId ? { expensesItemId: String(filter.expensesItemId) } : {}),
          ...(filter.responsibleBy ? { responsibleBy: filter.responsibleBy } : {}),
        },
      }),
      providesTags: ["expenses"],
    }),

    getResponsibleUsersDDL: builder.query<SingleAPIResponse<seedersProps[]>, void>({
      query: () => ({ url: "/Expenses/GetResponsibleUsersDDL", method: "GET" }),
    }),

    addExpense: builder.mutation<SingleAPIResponse<number>, expenseProps>({
      query: (data) => ({ url: "/Expenses/AddExpense", method: "POST", body: data }),
      invalidatesTags: ["expenses"],
    }),

    editExpense: builder.mutation<SingleAPIResponse<number>, expenseProps>({
      query: (data) => ({ url: "/Expenses/EditExpense", method: "POST", body: data }),
      invalidatesTags: ["expenses"],
    }),

    deleteExpense: builder.mutation<SingleAPIResponse<number>, { id: number | string }>({
      query: ({ id }) => ({
        url: "/Expenses/DeleteExpense",
        method: "POST",
        headers: { id: String(id) },
      }),
      invalidatesTags: ["expenses"],
    }),
  }),
});

export const {
  useGetAllExpensesItemsQuery,
  useGetExpensesItemsDDLQuery,
  useAddExpensesItemMutation,
  useEditExpensesItemMutation,
  useDeleteExpensesItemMutation,
  useGetAllExpensesQuery,
  useGetResponsibleUsersDDLQuery,
  useAddExpenseMutation,
  useEditExpenseMutation,
  useDeleteExpenseMutation,
} = expensesQuery;
