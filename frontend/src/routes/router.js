import { createWebHistory, createRouter } from 'vue-router';
const routes = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  {
    path: '/',
    component: () => import('../views/DefaultView.vue'),
    children: [
      {
        path: '/login',
        component: () => import('../pages/Login.vue'),
      },
      {
        path: '/client/login',
        component: () => import('../pages/ClientLogin.vue'),
      },
      {
        path: '/employee/login',
        component: () => import('../pages/EmpLogin.vue'),
      },
      {
        path: '/signup',
        component: () => import('../pages/SignUp.vue'),
      },
      {
        path: '/view/document/:clientId/:docId',
        component: () => import('../pages/ManageClients/ViewClientDocument.vue'),
        props: (route) => ({
          docId: route.params.docId,
          clientId: route.params.clientId,
        }),
      },
      {
        path: '/view/employee/document/:employeeId/:docId',
        component: () => import('../pages/ManageEmployees/ViewEmployeeDocument.vue'),
        props: (route) => ({
          docId: route.params.docId,
          employeeId: route.params.employeeId,
        }),
      },
    ],
  },
  {
    path: '/',
    component: () => import('../views/DashboardView.vue'),
    children: [
      {
        path: '/rough',
        component: () => import('../pages/roughPage.vue'),
      },
      {
        path: '/rough2',
        component: () => import('../pages/roughPage2.vue'),
      },
      {
        path: '/dashboard',
        component: () => import('../pages/DashBoard.vue'),
      },
      {
        path: '/reports',
        component: () => import('../pages/Reports/Reports.vue'),
      },
      {
        path: '/reports/pf-challan',
        component: () => import('../pages/Reports/PFChallan.vue'),
      },
      {
        path: '/setting',
        component: () => import('../pages/Settings.vue'),
      },
      {
        path: '/account',
        component: () => import('../pages/MyAccount.vue'),
        props: (route) => ({
          id: route.params.id,
        }),
      },
      {
        path: '/organization',
        component: () => import('../pages/OrganizationSetup.vue'),
      },
      {
        path: '/teams',
        redirect: { path: '/organization', query: { tab: 'teams' } },
      },
      {
        path: '/role',
        redirect: { path: '/organization', query: { tab: 'roles' } },
      },
      {
        path: '/department',
        redirect: { path: '/organization', query: { tab: 'departments' } },
      },
      {
        path: '/data/table',
        component: () => import('../pages/DataTable.vue'),
      },
      {
        path: '/manage/users',
        component: () => import('../pages/ManageUser/ManageUsers.vue'),
      },
      {
        path: '/add/user',
        component: () => import('../pages/ManageUser/AddUser.vue'),
      },
      {
        path: '/upload/user/excel',
        component: () => import('../pages/ManageUser/UploadUserExcel.vue'),
      },
      {
        path: '/wage/slip/:attandanceId/:email',
        component: () => import('../pages/WageSlip/WageSlip.vue'),
        props: (route) => ({
          attandanceId: route.params.attandanceId,
          email: route.params.email,
        }),
      },
      {
        path: '/wage/slip/of/months/:employeeId',
        component: () => import('../pages/WageSlip/WageSlipOfMonths.vue'),
        props: (route) => ({
          employeeId: route.params.employeeId,
        }),
      },
      {
        path: '/update/user/:userId',
        component: () => import('../pages/ManageUser/UpdateUser.vue'),
        props: (route) => ({
          userId: route.params.userId,
        }),
      },
      {
        path: '/update/user/documents/:userId',
        component: () => import('../pages/ManageUser/UpdateUserDocuments.vue'),
        props: (route) => ({
          userId: route.params.userId,
        }),
      },
      {
        path: '/view/user/:userId',
        component: () => import('../pages/ManageUser/ViewUser.vue'),
        props: (route) => ({
          userId: route.params.userId,
        }),
      },
      {
        path: '/manage/clients',
        component: () => import('../pages/ManageClients/ManageClients.vue'),
      },
      {
        path: '/add/client/details/:userId',
        component: () => import('../pages/ManageClients/AddClientDetails.vue'),
        props: (route) => ({
          userId: route.params.userId,
        }),
      },
      {
        path: '/add/client',
        component: () => import('../pages/ManageClients/AddClient.vue'),
      },
      {
        path: '/update/client/documents/:clientId',
        component: () => import('../pages/ManageClients/UpdateClientDocuments.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
        }),
      },
      {
        path: '/documents',
        component: () => import('../pages/ManageClients/UpdateClientDocuments.vue'),
      },
      {
        path: '/update/client/:clientId',
        component: () => import('../pages/ManageClients/UpdateClient.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
        }),
      },
      {
        path: '/view/client/:clientId',
        component: () => import('../pages/ManageClients/ViewClient.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
        }),
      },

      {
        path: '/upload/excel',
        component: () => import('../pages/Attendance/UploadAttendanceExcel.vue'),
      },
      {
        path: '/upload/employee/excel',
        component: () => import('../pages/ManageEmployees/UploadEmployeeExcel.vue'),
      },
      {
        path: '/upload/client/excel',
        component: () => import('../pages/ManageClients/uploadClients.vue'),
      },
      {
        path: '/add/single/attendance',
        component: () => import('../pages/Attendance/AddSingleAttendance.vue'),
      },

      {
        path: '/add/employee',
        component: () => import('../pages/ManageEmployees/AddEmployee.vue'),
      },
      {
        path: '/add/employee/:clientId',
        component: () => import('../pages/ManageEmployees/AddEmployee.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
        }),
      },

      {
        path: '/add/employee/by/super/admin/:clientId',
        component: () => import('../pages/ManageEmployees/AddEmployeeBySuperAdmin.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
        }),
      },

      {
        path: '/manage/employees',
        component: () => import('../pages/ManageEmployees/ManageEmployees.vue'),
      },
      {
        path: '/employee/attendance/:monthYear',
        component: () => import('../pages/Attendance/EmployeeAttendance.vue'),
        props: (route) => ({
          monthYear: route.params.monthYear,
        }),
      },
      {
        path: '/update/employee/documents/:employee_userId',
        component: () => import('../pages/ManageEmployees/UpdateEmployeeDocuments.vue'),
        props: (route) => ({
          employee_userId: route.params.employee_userId,
        }),
      },
      {
        path: '/manage/attendance',
        component: () => import('../pages/Attendance/ManageAttendance.vue'),
      },

      {
        path: '/update/employee/:employeeId',
        component: () => import('../pages/ManageEmployees/UpdateEmployee.vue'),
        props: (route) => ({
          employeeId: route.params.employeeId,
        }),
      },
      {
        path: '/view/employee/:employeeId',
        component: () => import('../pages/ManageEmployees/ViewEmployee.vue'),
        props: (route) => ({
          employeeId: route.params.employeeId,
        }),
      },
      {
        path: '/manage/employees/by/client/:client/:clientId',
        name: 'EmployeesByClient',
        component: () => import('../pages/ManageEmployees/EmployeesByClient.vue'),
        props: (route) => ({
          clientId: route.params.clientId,
          client: route.params.client,
        }),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
