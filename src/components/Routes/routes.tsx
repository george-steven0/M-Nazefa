import { createBrowserRouter } from "react-router-dom";
import App from "../../App";
import HomeRedirect from "./Roles/homeRedirect";
import Notfound from "../../Pages/Notfound/notfound";
import Employees from "../../Pages/Employees/employees";
import AddEmployee from "../../Pages/Employees/Components/addEmployee";
import EditEmployee from "../../Pages/Employees/Components/editEmployee";
import ViewEmployee from "../../Pages/Employees/Components/viewEmployee";
import Clients from "../../Pages/Clients/clients";
// import AddClient from "../../Pages/Clients/Components/addClient";
// import EditClient from "../../Pages/Clients/Components/editClient";
import ClientForm from "../../Pages/Clients/Components/clientForm";
import Leads from "../../Pages/Leads/leads";
import ViewClient from "../../Pages/Clients/Components/viewClient";
import Packages from "../../Pages/Packages/packages";
// import AddPackage from "../../Pages/Packages/Components/addPackage";
// import EditPackage from "../../Pages/Packages/Components/editpackage";
import ViewPackage from "../../Pages/Packages/Components/viewPackage";
import Dashboard from "../../Pages/Dashboard/dashboard";
// import AddReservation from "../../Pages/Reservations/Components/addReservation";
// import EditReservation from "../../Pages/Reservations/Components/editReservation";
import ReservationDetails from "../../Pages/Reservations/Components/reservationDetails";
import { Reservations } from "../../Pages/Reservations/reservation";
import Services from "../../Pages/Services/services";
import ServiceForm from "../../Pages/Services/Components/serviceForm";
import ViewService from "../../Pages/Services/Components/viewService";
import Roles from "../../Pages/Roles/roles";
import Areas from "../../Pages/Area/area";
import Workers from "../../Pages/Workers/workers";
import Messages from "../../Pages/Messages/messages";
import Login from "../../Pages/Login/login";
import GuestRule from "./Roles/guestRole";
import ErrorBoundary from "../Utilities/ErrorBoundary/errorBoundary";
import GuardRole from "./Roles/guardRole";
import { PERMISSIONS } from "../../Utilities/permissions.config";
import Unauthorized from "../../Pages/Unauthorized/unauthorized";
import Memberships from "../../Pages/Membership/memberShip";
import PackageForm from "../../Pages/Packages/Components/packageForm";
import PackageTypes from "../../Pages/PackageTypes/packageTypes";
import Tools from "../../Pages/Tools/tools";
import UnitScenarios from "../../Pages/UnitScenarios/unitScenarios";
import CLeaningArea from "../../Pages/CleaningArea/cleaningArea";
import CleaningAreaService from "../../Pages/CleaningAreaService/cleaningAreaService";
import ReservationForm from "../../Pages/Reservations/Components/reservationForm";
import Profile from "../../Pages/Profile/profile";
import TransportationFees from "../../Pages/Transportations/transportations";
import Complaints from "../../Pages/Complaints/complaints";
import ReservationFeedback from "../../Pages/ReservationFeedback/reservationFeedback";
import WorkerManagement from "../../Pages/WorkerManagement/workerManagement";
import PayemntsDetails from "../../Pages/Reservations/Components/payemntsDeatils";
import CalendarPage from "../../Pages/Calendar/calendar";
import Reports from "../../Pages/Reports/reports";
import CollectionsReport from "../../Pages/Reports/collectionsReport";
import RevenueReport from "../../Pages/Reports/revenueReport";
import WorkerPayroll from "../../Pages/WorkerPayroll/workerPayroll";
import Expenses from "../../Pages/Expenses/expenses";
import ExpensesItems from "../../Pages/Expenses/expensesItems";
import StoreRequests from "../../Pages/Store/storeRequests";
import CustomerWallet from "../../Pages/CustomerWallet/customerWallet";

export const routes = createBrowserRouter([
  // Guest Routes
  {
    element: <GuestRule />,
    children: [{ path: "/login", element: <Login /> }],
  },

  // Protected Routes
  {
    element: <GuardRole />,
    children: [
      {
        path: "/",
        element: <App />,
        errorElement: <ErrorBoundary />,
        children: [
          {
            index: true,
            element: <HomeRedirect />,
          },

          // Dashboard
          {
            path: "dashboard",
            element: <Dashboard />,
            handle: {
              permission: PERMISSIONS.VIEW_DASHBOARD,
            },
          },

          // Profile placeholder
          {
            path: "profile",
            element: <Profile />,
            handle: {
              permission: PERMISSIONS.PROFILE,
            },
          },

          // Employees (Admin Only)
          {
            path: "employees",
            element: <Employees />,
            handle: {
              permission: PERMISSIONS.VIEW_EMPLOYEE,
            },
            children: [
              {
                path: "add-employee",
                element: <AddEmployee />,
                handle: {
                  permission: PERMISSIONS.ADD_EMPLOYEE,
                },
              },
              {
                path: "edit-employee",
                element: <EditEmployee />,
                handle: {
                  permission: PERMISSIONS.EDIT_EMPLOYEE,
                },
              },
              {
                path: "view-employee",
                element: <ViewEmployee />,
                handle: {
                  permission: PERMISSIONS.VIEW_EMPLOYEE,
                },
              },
            ],
          },

          // Roles (Admin Only)
          {
            path: "roles",
            element: <Roles />,
            handle: {
              permission: PERMISSIONS.VIEW_ROLES,
            },
          },

          // Areas (Admin Only)
          {
            path: "areas",
            element: <Areas />,
            handle: {
              permission: PERMISSIONS.VIEW_AREAS,
            },
          },
          {
            path: "memberships",
            element: <Memberships />,
            handle: {
              permission: PERMISSIONS.VIEW_MEMBERSHIP,
            },
          },

          // Workers
          {
            path: "workers",
            element: <Workers />,
            handle: {
              permission: PERMISSIONS.VIEW_WORKERS,
            },
          },

          // Services
          {
            path: "services",
            element: <Services />,
            handle: {
              permission: PERMISSIONS.VIEW_SERVICE,
            },
            children: [
              {
                path: "add-service",
                element: <ServiceForm />,
                handle: {
                  permission: PERMISSIONS.ADD_SERVICE,
                },
              },
              {
                path: "edit-service",
                element: <ServiceForm />,
                handle: {
                  permission: PERMISSIONS.EDIT_SERVICE,
                },
              },
              {
                path: "view-service",
                element: <ViewService />,
                handle: {
                  permission: PERMISSIONS.VIEW_SERVICE,
                },
              },
            ],
          },

          // Leads (potential customers)
          {
            path: "leads",
            element: <Leads />,
            handle: {
              permission: PERMISSIONS.ADD_CLIENT,
            },
          },

          // Clients
          {
            path: "clients",
            element: <Clients />,
            handle: {
              permission: PERMISSIONS.VIEW_CLIENT,
            },
            children: [
              {
                path: "add-client",
                // element: <AddClient />,
                element: <ClientForm />,
                handle: {
                  permission: PERMISSIONS.ADD_CLIENT,
                },
              },
              {
                path: "edit-client",
                // element: <EditClient />,
                element: <ClientForm />,
                handle: {
                  permission: PERMISSIONS.EDIT_CLIENT,
                },
              },
              {
                path: "view-client",
                element: <ViewClient />,
                handle: {
                  permission: PERMISSIONS.VIEW_CLIENT,
                },
              },
              {
                path: "wallet",
                element: <CustomerWallet />,
                handle: {
                  permission: PERMISSIONS.VIEW_CUSTOMER_WALLET,
                },
              },
            ],
          },

          // Packages
          {
            path: "packages",
            element: <Packages />,
            handle: {
              permission: PERMISSIONS.VIEW_PACKAGE,
            },
            children: [
              {
                path: "add-package",
                element: <PackageForm />,
                handle: {
                  permission: PERMISSIONS.ADD_PACKAGE,
                },
              },
              {
                path: "edit-package",
                element: <PackageForm />,
                handle: {
                  permission: PERMISSIONS.EDIT_PACKAGE,
                },
              },
              {
                path: "view-package",
                element: <ViewPackage />,
                handle: {
                  permission: PERMISSIONS.VIEW_PACKAGE,
                },
              },
            ],
          },

          // Package Types
          {
            path: "package_types",
            element: <PackageTypes />,
            handle: {
              permission: PERMISSIONS.VIEW_PACKAGE_TYPE,
            },
          },

          // Unit details tree (filters the packages of a reservation)
          {
            path: "unit_scenarios",
            element: <UnitScenarios />,
            handle: {
              permission: PERMISSIONS.EDIT_PACKAGE_TYPE,
            },
          },

          // Tools
          {
            path: "tools",
            element: <Tools />,
            handle: {
              permission: PERMISSIONS.VIEW_TOOL,
            },
          },

          // Cleaning Area
          {
            path: "cleaning_area",
            element: <CLeaningArea />,
            handle: {
              permission: PERMISSIONS.VIEW_CLEANING_AREA,
            },
          },

          // Cleaning Area Service
          {
            path: "cleaning_area_service",
            element: <CleaningAreaService />,
            handle: {
              permission: PERMISSIONS.VIEW_CLEANING_AREA_SERVICE,
            },
          },

          // Reservations
          {
            path: "reservations",
            element: <Reservations />,
            handle: {
              permission: PERMISSIONS.VIEW_RESERVATION,
            },
            children: [
              {
                path: "add-reservation",
                element: <ReservationForm />,
                handle: {
                  permission: PERMISSIONS.ADD_RESERVATION,
                },
              },
              {
                path: "edit-reservation",
                element: <ReservationForm />,
                handle: {
                  permission: PERMISSIONS.EDIT_RESERVATION,
                },
              },
              {
                path: "reservation-details",
                element: <ReservationDetails />,
                handle: {
                  permission: PERMISSIONS.VIEW_RESERVATION,
                },
              },
            ],
          },
          {
            path: "/reservations/reservation-payemnts",
            element: <PayemntsDetails />,
            handle: {
              permission: PERMISSIONS.VIEW_RESERVATION_PAYMENTS,
            },
          },

          // Calendar
          {
            path: "calendar",
            element: <CalendarPage />,
            handle: {
              permission: PERMISSIONS.VIEW_RESERVATION,
            },
          },

          // Reports (Admin Only)
          {
            path: "reports",
            element: <Reports />,
            handle: {
              permission: PERMISSIONS.VIEW_REPORTS,
            },
          },
          {
            path: "collections-report",
            element: <CollectionsReport />,
            handle: {
              permission: PERMISSIONS.VIEW_REPORTS,
            },
          },
          {
            path: "revenue-report",
            element: <RevenueReport />,
            handle: {
              permission: PERMISSIONS.VIEW_REPORTS,
            },
          },
          {
            path: "worker-payroll",
            element: <WorkerPayroll />,
            handle: {
              permission: PERMISSIONS.VIEW_WORKERS,
            },
          },
          // Expenses (managers only)
          {
            path: "expenses",
            element: <Expenses />,
            handle: {
              permission: PERMISSIONS.VIEW_EXPENSES,
            },
          },
          {
            path: "expenses-items",
            element: <ExpensesItems />,
            handle: {
              permission: PERMISSIONS.VIEW_EXPENSES,
            },
          },
          {
            path: "store-requests",
            element: <StoreRequests />,
            handle: {
              permission: PERMISSIONS.VIEW_TOOL,
            },
          },

          {
            path: "transportations",
            element: <TransportationFees />,
            handle: {
              permission: PERMISSIONS.VIEW_TRANSPORTATION,
            },
          },

          // Complaints
          {
            path: "complaints",
            element: <Complaints />,
            handle: {
              permission: PERMISSIONS.VIEW_COMPLAINTS,
            },
          },

          // Reservation Feedback
          {
            path: "reservation-feedback",
            element: <ReservationFeedback />,
            handle: {
              permission: PERMISSIONS.VIEW_RESERVATION_FEEDBACK,
            },
          },

          // Worker Management
          {
            path: "worker-management",
            element: <WorkerManagement />,
            handle: {
              permission: PERMISSIONS.VIEW_WORKER_MANAGEMENT,
            },
          },

          // Messages
          {
            path: "messages",
            element: <Messages />,
            handle: {
              permission: PERMISSIONS.VIEW_MESSAGES,
            },
          },
        ],
      },
    ],
  },

  // Not Found
  {
    path: "*",
    element: <Notfound />,
  },
  {
    path: "/unauthorized",
    element: <Unauthorized />,
  },
]);
