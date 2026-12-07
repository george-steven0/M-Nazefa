import dayjs from "dayjs";
import type {
  APIParams,
  APIResponse,
  clientFormPropsType,
  customerAccountPropsType,
  SingleAPIResponse,
} from "../../Utilities/Types/types";
import { API } from "../apiSlice";

const clients = API.injectEndpoints({
  endpoints: (build) => ({
    getAllCustomers: build.query<APIResponse<clientFormPropsType>, APIParams>({
      query: ({ page, size, search, DescendingOrder }) => {
        const myPage = page ? String(page) : "1";
        const mySize = size ? String(size) : "10";

        return {
          url: `/Customer/GetAllCustomers`,
          method: "GET",
          headers: {
            CurrentPage: myPage,
            NumberOfItemsPerPage: mySize,
            SearchTerm: search,
            DescendingOrder: DescendingOrder!.toString(),
          },
        };
      },
      providesTags: [{ type: "clients", id: "LIST" }],
    }),

    getCustomerById: build.query<
      SingleAPIResponse<clientFormPropsType>,
      { id: string }
    >({
      query: ({ id }: { id: string }) => ({
        url: `/Customer/GetCustomer`,
        method: "GET",
        headers: {
          id,
        },
      }),
      providesTags: (_res, _err, { id }) => [{ type: "clients", id }],
    }),

    addNewClient: build.mutation<
      SingleAPIResponse<clientFormPropsType>,
      clientFormPropsType
    >({
      query: (data) => {
        const formattedData = {
          ...data,
          customerAddresses: data.customerAddresses.map((address) => ({
            ...address,
          })),
          entryDate: dayjs(data?.entryDate).format("YYYY-MM-DDTHH:mm:ss"),
        };

        console.log("formattedData", formattedData);

        return {
          url: `/Customer/AddCustomer`,
          method: "POST",
          body: formattedData,
          // headers: {
          //   "Content-Type": "multipart/form-data",
          // },
        };
      },
      // A customer added from a lead also changes that lead
      invalidatesTags: (_res, _err, { leadId }) => [
        { type: "clients", id: "LIST" },
        "dashboardMetrics",
        ...(leadId ? (["leads"] as const) : []),
      ],
    }),

    editClient: build.mutation<
      SingleAPIResponse<clientFormPropsType>,
      clientFormPropsType
    >({
      query: (data) => {
        const formattedData = {
          ...data,
          customerAddresses: data.customerAddresses.map((address) => ({
            ...address,
          })),
          entryDate: dayjs(data?.entryDate).format("YYYY-MM-DDTHH:mm:ss"),
        };
        // console.log(formattedData);

        return {
          url: `/Customer/EditCustomer`,
          method: "POST",
          body: formattedData,
          // headers: {
          //   "Content-Type": "multipart/form-data",
          // },
        };
      },
      invalidatesTags: (_res, _err, { id }) => [
        { type: "clients", id },
        { type: "clients", id: "LIST" },
      ],
    }),

    deactivateClient: build.mutation<
      SingleAPIResponse<clientFormPropsType>,
      { customerId: string; isActive: boolean }
    >({
      query: (data) => ({
        url: `/Customer/DeactivateCustomer`,
        method: "POST",
        body: data,
        // headers: {
        //   "Content-Type": "multipart/form-data",
        // },
      }),
      invalidatesTags: (_res, _err, { customerId }) => [
        { type: "clients", id: customerId },
        { type: "clients", id: "LIST" },
      ],
    }),

    deleteCustomer: build.mutation<
      SingleAPIResponse<clientFormPropsType>,
      { id: string | number }
    >({
      query: ({ id }) => ({
        url: `/Customer/DeleteCustomer`,
        method: "POST",
        headers: {
          id: String(id),
        },
      }),
      invalidatesTags: [{ type: "clients", id: "LIST" }, "dashboardMetrics"],
    }),

    generateCustomerAccount: build.mutation<
      SingleAPIResponse<customerAccountPropsType>,
      { customerId: string | number }
    >({
      query: (data) => ({
        url: `/Customer/GenerateAccount`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_res, _err, { customerId }) => [
        { type: "clients", id: customerId },
        { type: "clients", id: "LIST" },
      ],
    }),

    // Email verification: send a 6-digit code to the customer's email / enter the code they received
    sendEmailVerificationCode: build.mutation<
      SingleAPIResponse<string>,
      { customerId: string | number }
    >({
      query: ({ customerId }) => ({
        url: `/Customer/SendEmailVerificationCode`,
        method: "POST",
        headers: { customerId: String(customerId) },
      }),
    }),

    verifyCustomerEmail: build.mutation<
      SingleAPIResponse<string>,
      { customerId: string | number; code: string }
    >({
      query: ({ customerId, code }) => ({
        url: `/Customer/VerifyEmail`,
        method: "POST",
        body: { customerId: Number(customerId), code },
      }),
      invalidatesTags: (_res, _err, { customerId }) => [
        { type: "clients", id: customerId },
        { type: "clients", id: "LIST" },
      ],
    }),

    resetCustomerAccountPassword: build.mutation<
      SingleAPIResponse<customerAccountPropsType>,
      { customerId: string | number }
    >({
      query: (data) => ({
        url: `/Customer/ResetAccountPassword`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: (_res, _err, { customerId }) => [
        { type: "clients", id: customerId },
        { type: "clients", id: "LIST" },
      ],
    }),
  }),
});

export const {
  useGetAllCustomersQuery,
  useGetCustomerByIdQuery,
  useAddNewClientMutation,
  useEditClientMutation,
  useDeactivateClientMutation,
  useDeleteCustomerMutation,
  useGenerateCustomerAccountMutation,
  useResetCustomerAccountPasswordMutation,
  useSendEmailVerificationCodeMutation,
  useVerifyCustomerEmailMutation,
} = clients;
