<style scoped>
/* //////////////////////////////////////////////////////////////////////////////////////////////////////// */

::-webkit-scrollbar {
  width: 10px; /* Set the width of the scrollbar */
  height: 90vh; /* Set the height of the scrollbar */
}
::-webkit-scrollbar-track {
  margin-top: 1rem;
  margin-bottom: 1rem;

  background: #c9c9c9;
  border-radius: 5px;
}
::-webkit-scrollbar-thumb {
  background: linear-gradient(#000000, #5e5e5e);
  border-radius: 5px;
}

.customize-table {
  --easy-table-header-font-size: 1.1rem;
  --easy-table-body-row-font-size: 1rem;
}

.attendance-date-cell {
  height: 42px;
  overflow-y: auto;
  overflow-x: hidden;
  white-space: normal;
  overflow-wrap: normal;
  word-break: keep-all;
  line-height: 1.25rem;
  scrollbar-width: thin;
  scrollbar-color: var(--text-muted) transparent;
}

.attendance-date-cell::-webkit-scrollbar {
  width: 5px;
}

.attendance-date-cell::-webkit-scrollbar-thumb {
  background: #94a3b8;
  border-radius: 4px;
}

/* Removed empty rulesets: .main, .table-icon, h1 */

.animated_input {
  height: 3rem;
  max-width: 19rem;
}

.table-icon:hover {
  transform: scale(1.15);
  transition: transform 0.3s ease-out;
}

.thumbs-down {
  color: rgb(235, 46, 21);
}

@media (max-width: 576px) {
}

@media (min-width: 576px) {
}

@media (min-width: 768px) {
}

@media (min-width: 992px) {
}

@media (min-width: 1200px) {
}
      </style>

      <template>

  <div
    class="modal fade"
    id="ModalAddAttendance"
    tabindex="-1"
    aria-labelledby="ModalAddAttendanceLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h5 class="modal-title source-400" id="ModalAddAttendanceLabel">Add Attendance</h5>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div class="mb-3">
            <multiselect
              v-model="selectedEmployee"
              :options="employees"
              placeholder="Select Employee"
              label="name"
              track-by="name"
            ></multiselect>
          </div>
          <div class="mb-3">
            <label for="present" class="form-label source-400">Present</label>
            <input type="number" class="form-control" id="present" v-model="formAdd.present" />
          </div>
          <div class="mb-3">
            <label for="remark" class="form-label source-400">Remark</label>
            <input type="text" class="form-control" id="remark" v-model="formAdd.remark" />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary btn-sm" data-bs-dismiss="modal">
            Close
          </button>
          <button
            @click="handleAddAttendance"
            type="button"
            class="btn text-light border-0 button_bg btn-sm"
            data-bs-dismiss="modal"
          >
            Add
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////////// -->
  <div class="source-400 pt-2 h-100 scroll">
    <div class="border-bottom px-4 d-flex justify-content-between align-items-center py-2">
      <div>
        <h5 class="source-500 page-title">
          Employee Attendance
          {{ monthYear }}
        </h5>
      </div>
      <div class="">
        <div class="position-relative" data-bs-toggle="modal" data-bs-target="#ModalNotification">
          <i class="bi bi-bell-fill pointer text-danger" style="font-size: 1.2rem"></i>
          <span
            v-if="notifications.length > 0"
            class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark"
          >
            {{ notifications.length }}
          </span>
          <span
            v-if="notifications.length > 99"
            class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-dark"
          >
            99+
          </span>
        </div>
      </div>
    </div>

    <div class="overflow-y-hidden pb-5 h-100">
      <div class="h-100 overflow-y-auto">
        <div class="container-fluid py-3 px-4">
          <div class="mt-5 mb-3 d-flex justify-content-between px-2 gap-2">
            <div class="d-flex">
              <input
                v-model="search"
                class="border form-control form-control-sm"
                size="small"
                placeholder="Type to search"
              />
            </div>
            <div class="d-flex justify-content-center align-items-center gap-2">
              <button
                type="button"
                class="btn text-light border-0 button_bg btn-sm"
                @click="downloadSalarySheet3"
              >
                <i class="bi bi-download"></i>
                Employee Attendance
              </button>
              <button
                type="button"
                class="btn text-light border-0 button_bg btn-sm"
                @click="downloadSalarySheet2"
              >
                <i class="bi bi-download"></i>
                Salary Sheet
              </button>
              <!-- <button
                type="button"
                class="btn text-light border-0 button_bg btn-sm"
                data-bs-toggle="modal"
                data-bs-target="#ModalAddAttendance"
              >
                Add Attendance
              </button> -->
            </div>
          </div>
          <div class="table border rounded">
            <div :key="renderKey" class="w-100">
              <EasyDataTable
                table-class-name="customize-table text-capitalize pointer"
                :headers="headers"
                :items="items"
                search-field="name"
                :search-value="search"
                :rows-per-page="10"
                border-cell
                buttons-pagination
              >
                <template #item-absent="item">
                  <div>
                    {{ absentDays(item) }}
                  </div>
                </template>
                <template #item-absentDaysCL="item">
                  <div class="attendance-date-cell">{{ item.absentDaysCL }}</div>
                </template>
                <template #item-absentDaysSL="item">
                  <div class="attendance-date-cell">{{ item.absentDaysSL }}</div>
                </template>
                <template #item-absentDaysPL="item">
                  <div class="attendance-date-cell">{{ item.absentDaysPL }}</div>
                </template>
                <template #item-absentDaysLOP="item">
                  <div class="attendance-date-cell">{{ item.absentDaysLOP }}</div>
                </template>
                <template #item-action="item">
                  <div class="d-flex justify-content-evenly">
                    <div
                      class="table-icon action_icon_color"
                      data-bs-toggle="modal"
                      data-bs-target="#ModalEditAttendance"
                      @click="updateEmployee = JSON.parse(JSON.stringify(item))"
                    >
                      <el-tooltip content="Edit" placement="bottom">
                        <i class="bi bi-pen-fill pointer" style="font-size"></i>
                      </el-tooltip>
                    </div>
                    <div
                      class="table-icon action_icon_color"
                      @click="updateEmployee = JSON.parse(JSON.stringify(item))"
                    >
                      <el-tooltip content="Salary Slip" placement="bottom">
                        <router-link
                          :to="'/wage/slip/' + item._id + '/' + item.email"
                          :style="{ textDecoration: 'none' }"
                        >
                          <i
                            class="bi bi-receipt-cutoff pointer action_icon_color"
                            style="font-size"
                          ></i>
                        </router-link>
                      </el-tooltip>
                    </div>
                  </div>
                </template>
              </EasyDataTable>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

    <!-- ////////////////////////////////////////Modal////////////////////////////////////////////// -->

    <!-- Edit Attendance Modal -->
    <div class="modal fade" id="ModalEditAttendance" tabindex="-1" aria-labelledby="ModalEditAttendanceLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h5 class="modal-title" id="ModalEditAttendanceLabel">
              Edit Attendance — {{ updateEmployee.name }}
            </h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label fw-bold">Days Present</label>
                <input type="number" class="form-control" v-model="updateEmployee.present" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Total Working Days</label>
                <input type="number" class="form-control" v-model="updateEmployee.totalWorkingDays" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">CL (Count)</label>
                <input type="number" class="form-control" v-model="updateEmployee.numberOfCL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">CL Dates (DD/MM/YYYY)</label>
                <input type="text" class="form-control" placeholder="DD/MM/YYYY, DD/MM/YYYY" v-model="updateEmployee.absentDaysCL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">SL (Count)</label>
                <input type="number" class="form-control" v-model="updateEmployee.numberOfSL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">SL Dates (DD/MM/YYYY)</label>
                <input type="text" class="form-control" placeholder="DD/MM/YYYY, DD/MM/YYYY" v-model="updateEmployee.absentDaysSL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">PL (Count)</label>
                <input type="number" class="form-control" v-model="updateEmployee.numberOfPL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">PL Dates (DD/MM/YYYY)</label>
                <input type="text" class="form-control" placeholder="DD/MM/YYYY, DD/MM/YYYY" v-model="updateEmployee.absentDaysPL" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">LOP (Count)</label>
                <input type="number" class="form-control" v-model="updateEmployee.numberOfLOP" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">LOP Dates (DD/MM/YYYY)</label>
                <input type="text" class="form-control" placeholder="DD/MM/YYYY, DD/MM/YYYY" v-model="updateEmployee.absentDaysLOP" />
              </div>
              <div class="col-12">
                <label class="form-label fw-bold">Remark</label>
                <input type="text" class="form-control" v-model="updateEmployee.remark" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancel</button>
            <button type="button" class="btn btn-primary" data-bs-dismiss="modal" @click="updateEmployeeAttendance()">
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
</template>

<script>
import ExcelJS from 'exceljs';
import * as XLSX from 'xlsx'; // Import the XLSX library
import { saveAs } from 'file-saver';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.css';
import EasyDataTable from 'vue3-easy-data-table';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import axiosClient from '../../axiosClient';
import { calculatePayroll } from '../../utils/payroll';

import VueDatePicker from '@vuepic/vue-datepicker';
import '@vuepic/vue-datepicker/dist/main.css';

export default {
  name: 'EmployeeAttendance',
  props: {
    monthYear: {
      type: String,
      required: true,
    },
  },
  components: {
    EasyDataTable,
    Multiselect,
    VueDatePicker,
  },

  data() {
    return {
      gross: 100658,
      id: '',
      user: {},
      role: '',
      renderKey: 0,
      attendance_id: '',
      employees: [],
      selectedEmployee: '',

      notifications: [],
      headers: [
        { text: 'Name', value: 'name', sortable: true },
        { text: 'Days Present', value: 'present', sortable: false },
        { text: 'Total Working Days', value: 'totalWorkingDays' },
        { text: 'CL', value: 'numberOfCL' },
        { text: 'CL Dates', value: 'absentDaysCL' },
        { text: 'SL', value: 'numberOfSL' },
        { text: 'SL Dates', value: 'absentDaysSL' },
        { text: 'PL', value: 'numberOfPL' },
        { text: 'PL Dates', value: 'absentDaysPL' },
        { text: 'LOP', value: 'numberOfLOP' },
        { text: 'LOP Dates', value: 'absentDaysLOP' },
        { text: 'Month', value: 'month' },
        { text: 'Year', value: 'year' },
        { text: 'Remark', value: 'remark' },
        { text: 'Action', value: 'action', sortable: false },
      ],
      optionTypes: ['success', 'warning', 'danger'],
      month_year: {
        month: '',
        year: '',
      },
      data: '',
      clientEmp: '',
      employeeHolidayAssignments: [],

      form: {
        name: '',
        present: '',
      },
      formAdd: {
        name: '',
        emp_id: '',
        email: '',
        present: '',
        month_year: '',
        totalWorkingDays: '',
        month: '',
        year: '',
        remark: '',
        gross: '',
      },
      months: [],
      month: '',
      newPassword: '',
      updateEmployee: {},
      showDeleteModal: false,

      search: '',

      items: [],
      originalItems: [],
    };
  },

  async created() {
    //console.log('monthYear: ', this.monthYear);
    await this.getCurrent();
    this.getMonths();

    try {
      const res = await axiosClient.get(
        `/api/v1/attendance/get/${this.user._id}/${this.monthYear}`
      );
      this.data = this.normalizeAttendanceItems(res.data);
      //console.log('res.data.data: ', this.data);

      const resClient = await axiosClient.get(
        `/api/v1/employee/client/${this.user._id}`
      );
      this.clientEmp = resClient.data;
      //console.log('Client EMP: ', this.clientEmp);
      
      // Fetch employee holiday assignments
      try {
        const resHolidayAssignments = await axiosClient.get(
          `/api/v1/settings/holiday/to_from/${this.user._id}`
        );
        if (resHolidayAssignments.data && Array.isArray(resHolidayAssignments.data.data) && resHolidayAssignments.data.data.length > 0) {
          this.employeeHolidayAssignments = resHolidayAssignments.data.data[0].employeeHolidayAssignments || [];
        }
      } catch (err) {
        console.log('Error fetching holiday assignments:', err);
      }
      for (let i in this.data) {
        this.data[i].month_year = this.data[i].month_year.slice(0, 10);
      }

      this.attendance_id = res.data._id;
      this.originalItems = this.data;
      const temp = this.data[0].month_year.split('-');
      this.month = temp[1];
      this.month_year = this.data[0].month_year;

      const resEmployees = await axiosClient.get(
        `/api/v1/employee/client/${this.user._id}`
      );
      // console.log('resEmployees.data.data: ', resEmployees.data.data);
      this.employees = resEmployees.data.data;

      //console.log('month_year: ', this.month_year, ' temp : ', temp);
      this.renderKey++;
    } catch (err) {
      console.log('error: ', err);
    }

    this.items = this.originalItems;
    //console.log('this.items : ', this.items);
  },

  mounted() {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.scroll', {
      opacity: 0,
      y: 50,
      duration: 1.2,
      scrollTrigger: {
        trigger: '.scroll',
        delay: 0.7,
        start: 'top center',
        toggleActions: 'play none none reverse',
      },
    });
  },

  setup() {},

  methods: {
    excelSerialToDate(serial) {
      const value = Number(serial);
      if (!Number.isFinite(value)) return null;
      // Excel serial date to JS Date (1900 system)
      const date = new Date(Date.UTC(1899, 11, 30) + Math.round(value * 86400 * 1000));
      return Number.isNaN(date.getTime()) ? null : date;
    },

    getAttendancePeriod(value = this.monthYear) {
      const dateText = value instanceof Date ? value.toISOString() : String(value || '');
      const match = dateText.match(/^(\d{4})-(\d{1,2})/);
      if (!match) return { year: 0, month: 0 };
      return { year: Number(match[1]), month: Number(match[2]) };
    },

    parseAbsentDateList(value, period = this.getAttendancePeriod()) {
      if (value == null || value === '') return [];
      const { year, month } = period;
      if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return [];

      const daysInMonth = new Date(year, month, 0).getDate();
      const isoDates = new Set();
      const addDate = (dateYear, dateMonth, dateDay) => {
        if (dateYear < 100) dateYear += 2000;
        if (dateYear !== year || dateMonth !== month || dateDay < 1 || dateDay > daysInMonth) return;
        const date = new Date(dateYear, dateMonth - 1, dateDay);
        if (
          date.getFullYear() !== dateYear ||
          date.getMonth() + 1 !== dateMonth ||
          date.getDate() !== dateDay
        ) return;
        isoDates.add(`${dateYear}-${String(dateMonth).padStart(2, '0')}-${String(dateDay).padStart(2, '0')}`);
      };
      const addLegacyDay = (day) => addDate(year, month, Number(day));
      const addExcelSerial = (serial) => {
        const date = this.excelSerialToDate(serial);
        if (date) addDate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
      };
      const handleToken = (token) => {
        if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(token)) {
          const [dateYear, dateMonth, dateDay] = token.split('-').map(Number);
          addDate(dateYear, dateMonth, dateDay);
          return;
        }
        if (/^\d{1,2}\/\d{1,2}\/\d{2,4}$/.test(token)) {
          const [dateDay, dateMonth, dateYear] = token.split('/').map(Number);
          addDate(dateYear, dateMonth, dateDay);
          return;
        }
        if (/^\d{1,2}-\d{1,2}$/.test(token)) {
          const [start, end] = token.split('-').map(Number);
          for (let day = Math.min(start, end); day <= Math.max(start, end); day += 1) addLegacyDay(day);
          return;
        }
        if (/^\d{1,2}(\.\d{1,2})+$/.test(token)) {
          token.split('.').forEach(addLegacyDay);
          return;
        }
        if (/^\d+(\.\d+)?$/.test(token)) {
          const numericValue = Number(token);
          if (numericValue > 31) addExcelSerial(numericValue);
          else addLegacyDay(numericValue);
        }
      };

      if (value instanceof Date && !Number.isNaN(value.getTime())) {
        addDate(value.getFullYear(), value.getMonth() + 1, value.getDate());
      } else if (typeof value === 'number') {
        if (value > 31) addExcelSerial(value);
        else addLegacyDay(value);
      } else if (Array.isArray(value)) {
        value.forEach((entry) => this.parseAbsentDateList(entry, period).forEach((date) => isoDates.add(date)));
      } else {
        String(value)
          .trim()
          .replace(/[;|]+/g, ',')
          .split(/[\s,]+/)
          .map((token) => token.trim())
          .filter(Boolean)
          .forEach(handleToken);
      }
      return Array.from(isoDates).sort();
    },

    formatAbsentDates(value, period = this.getAttendancePeriod()) {
      return this.parseAbsentDateList(value, period)
        .map((isoDate) => {
          const [year, month, day] = isoDate.split('-');
          return `${day}/${month}/${year}`;
        })
        .join(', ');
    },

    parseAbsentDaysToList(value) {
      return this.parseAbsentDateList(value).map((isoDate) => String(Number(isoDate.slice(8, 10))));
    },

    normalizeAttendanceItems(rows) {
      return (rows || []).map((row) => {
        const period = this.getAttendancePeriod(row.month_year || this.monthYear);
        return {
          ...row,
          absentDaysCL: this.formatAbsentDates(row.absentDaysCL, period),
          absentDaysSL: this.formatAbsentDates(row.absentDaysSL, period),
          absentDaysPL: this.formatAbsentDates(row.absentDaysPL, period),
          absentDaysLOP: this.formatAbsentDates(row.absentDaysLOP, period),
        };
      });
    },

    daysInSelectedMonth() {
      const [yearPart, monthPart] = String(this.monthYear || '').split('-');
      const yearNumber = Number(yearPart);
      const monthNumber = Number(monthPart);
      if (!Number.isInteger(yearNumber) || !Number.isInteger(monthNumber)) return 0;
      const year = yearNumber < 100 ? 2000 + yearNumber : yearNumber;
      return new Date(year, monthNumber, 0).getDate();
    },

    absentDays(item) {
      const present = Math.max(0, Number(item?.present) || 0);
      return Math.max(0, this.daysInSelectedMonth() - present);
    },

    CalculatePayableWage(
      pBasic,
      pHra,
      pDA,
      pConvayance,
      pFoodAllow,
      pOtherAllowance = 0,
      pReimbursement = 0,
      pESI = 0,
      pLwf = 0,
      pAdvances = 0,
      pTdsOther = 0
    ) {
      return calculatePayroll({
        components: {
          basic: pBasic,
          hra: pHra,
          da: pDA,
          conveyance: pConvayance,
          foodAllow: pFoodAllow,
          otherAllowance: pOtherAllowance,
        },
        periodDays: 30,
        payableDays: 30,
        esiEligible: Boolean(pESI),
        lwfEligible: Boolean(pLwf),
        advances: pAdvances,
        tdsOther: pTdsOther,
        reimbursement: pReimbursement,
      });
    },

    calculateMinimumRateWage() {
      const gross = this.gross;

      const basic = Math.round((gross * 40) / 100);
      const hra = Math.round((gross * 30) / 100);
      const DA = Math.round((gross * 10) / 100);
      const conveyance = Math.round((gross * 10) / 100);
      const FoodAllow = Math.round((gross * 10) / 100);

      console.log('basic: ', basic);
      console.log('hra: ', hra);
      console.log('DA, conveyance, FoodAllow: ', DA, conveyance, FoodAllow);
      this.CalculatePayableWage(basic, hra, DA, conveyance, FoodAllow);
    },

    downloadSalarySheet() {
      const employees = Array.isArray(this.clientEmp?.data) ? this.clientEmp.data : [];
      const byEmpNo = new Map(employees.map((employee) => [String(employee.emp_no || '').trim(), employee]));
      const byEmail = new Map(employees.map((employee) => [String(employee.email || '').trim().toLowerCase(), employee]));
      const tempItems = this.originalItems.map((item) => {
        const employee = byEmpNo.get(String(item.emp_no || '').trim()) ||
          byEmail.get(String(item.email || '').trim().toLowerCase()) || {};
        const gross = Number(employee.gross || item.gross) || 0;
        const payroll = calculatePayroll({
          components: {
            basic: employee.basic || gross * 0.4,
            da: employee.da || gross * 0.1,
            hra: employee.hra || gross * 0.3,
            conveyance: employee.conveyance || gross * 0.1,
            foodAllow: employee.food_allow || gross * 0.1,
            otherAllowance: item.otherAllowance,
          },
          periodDays: Number(item.totalWorkingDays) || 0,
          payableDays: Number(item.present) || 0,
          esiEligible: Boolean(employee.esi),
          lwfEligible: Boolean(employee.lwf),
          otEarnings: item.otEarnings,
          incentives: item.incentives,
          reimbursement: item.reimbursement,
          advances: item.advances,
          tdsOther: item.tdsOther,
        });
        return {
          name: item.name,
          minimum_gross: gross,
          daysInMonth: item.totalWorkingDays,
          attendance: payroll.payableDays,
          PF_basic: payroll.pfBasic,
          payableBasic: payroll.payableBasic,
          payableDA: payroll.payableDA,
          payableHra: payroll.payableHra,
          payableConveyance: payroll.payableConveyance,
          payableFoodAllow: payroll.payableFoodAllow,
          payableOtherAllowance: payroll.payableOtherAllowance,
          otEarnings: payroll.otEarnings,
          incentives: payroll.incentives,
          reimbursement: payroll.reimbursement,
          grossSalary: payroll.grossSalary,
          esi: payroll.esi,
          pf: payroll.pf,
          lwf: payroll.lwf,
          advances: payroll.advances,
          tdsOther: payroll.tdsOther,
          totalDeduction: payroll.totalDeduction,
          netWages: payroll.netWages,
        };
      });

      const worksheet = XLSX.utils.json_to_sheet(tempItems);

      // Create a new workbook
      const workbook = XLSX.utils.book_new();

      // Append the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

      // Write the workbook to binary string
      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

      // Create a Blob from the buffer and save it as an Excel file
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      // Use file-saver to download the file

      saveAs(blob, `SalarySheet-${this.items[0].month_year}.xlsx`);
    },

    downloadSalarySheet2() {
      const employeeRows = Array.isArray(this.clientEmp?.data) ? this.clientEmp.data : [];
      const employeesByEmpNo = new Map(
        employeeRows
          .filter((emp) => emp && emp.emp_no != null)
          .map((emp) => [String(emp.emp_no).trim(), emp])
      );
      const employeesByEmail = new Map(
        employeeRows
          .filter((emp) => emp && emp.email != null)
          .map((emp) => [String(emp.email).trim().toLowerCase(), emp])
      );

      let tempItems = [];
      for (let i = 0; i < this.originalItems.length; i++) {
        const item = this.originalItems[i];
        const empItem =
          employeesByEmpNo.get(String(item.emp_no || '').trim()) ||
          employeesByEmail.get(String(item.email || '').trim().toLowerCase()) ||
          employeeRows[i];

        if (!empItem) continue;

        console.log('empItem: ', empItem);
        console.log('item: ', item);
        const days = Math.max(0, Number(item.totalWorkingDays) || 0);
        const presentInput = item.present;
        const hasPresentValue =
          presentInput != null &&
          String(presentInput).trim() !== '' &&
          Number.isFinite(Number(presentInput));
        const attendance = hasPresentValue ? Math.max(0, Number(presentInput)) : 0;

        const clTaken = Math.max(0, Number(item.numberOfCL) || 0);
        const slTaken = Math.max(0, Number(item.numberOfSL) || 0);
        const plTaken = Math.max(0, Number(item.numberOfPL) || 0);

        const getRemainingLeaveBalance = (type) => {
          const rawBalance = empItem?.leaves?.[type]?.balance;
          const parsed = Number(rawBalance);
          return Number.isFinite(parsed) ? parsed : 0;
        };

        // If leave balance goes below 0, only the in-balance portion is treated as paid leave.
        const eligiblePaidLeavesFromBalance = (taken, remainingBalance) => {
          const eligible = Math.min(taken, taken + remainingBalance);
          return Math.max(0, eligible);
        };

        const paidCL = eligiblePaidLeavesFromBalance(clTaken, getRemainingLeaveBalance('cl'));
        const paidSL = eligiblePaidLeavesFromBalance(slTaken, getRemainingLeaveBalance('sl'));
        const paidPL = eligiblePaidLeavesFromBalance(plTaken, getRemainingLeaveBalance('pl'));
        const paidLeaveDays = paidCL + paidSL + paidPL;

        const absentFromPresent = Math.max(0, days - attendance);
        const paidLeaveDaysCapped = Math.min(paidLeaveDays, absentFromPresent);

        const lopDays = Math.max(0, Number(item.numberOfLOP) || 0);
        const workedDaysFallback = Math.max(0, days - lopDays);
        let workedDays = hasPresentValue
          ? Math.min(attendance + paidLeaveDaysCapped, days || attendance)
          : workedDaysFallback;
        if (days <= 0) workedDays = 0;

        const gross = Number(empItem.gross) || 0;
        const payroll = calculatePayroll({
          components: {
            basic: empItem.basic,
            hra: empItem.hra,
            da: empItem.da,
            conveyance: empItem.conveyance,
            foodAllow: empItem.food_allow,
            otherAllowance: item.otherAllowance,
          },
          periodDays: days,
          payableDays: workedDays,
          esiEligible: Boolean(empItem.esi),
          lwfEligible: Boolean(empItem.lwf),
          otEarnings: item.otEarnings,
          incentives: item.incentives,
          reimbursement: item.reimbursement,
          advances: item.advances,
          tdsOther: item.tdsOther,
        });

        tempItems.push({
          name: item.name,
          fatherHusband_name: empItem.fatherHusband_name,
          designation: empItem.designation,
          minimum_basic: payroll.minimumBasic,
          minimum_hra: payroll.minimumHra,
          minimum_DA: payroll.minimumDA,
          minimum_conveyance: payroll.minimumConveyance,
          minimum_FoodAllow: payroll.minimumFoodAllow,
          minimum_gross: gross,
          daysInMonth: days,
          attendance: payroll.payableDays,
          PF_basic: payroll.pfBasic,
          payableBasic: payroll.payableBasic,
          payableDA: payroll.payableDA,
          payableHra: payroll.payableHra,
          payableConveyance: payroll.payableConveyance,
          payableFoodAllow: payroll.payableFoodAllow,
          payableOtherAllowance: payroll.payableOtherAllowance,
          otEarnings: payroll.otEarnings,
          incentives: payroll.incentives,
          reimbursement: payroll.reimbursement,
          grossSalary: payroll.grossSalary,
          esi: payroll.esi,
          pf: payroll.pf,
          lwf: payroll.lwf,
          advances: payroll.advances,
          tdsOther: payroll.tdsOther,
          totalDeduction: payroll.totalDeduction,
          netWages: payroll.netWages,
        });
      }

      const headers = [
        [
          '',
          '',
          '',
          'Minimum Wage Rate',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          'Minimum Rates of Wages Payable',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          '',
          'Deductions',
          '',
          '',
          '',
          '',
          '',
        ],
        [
          'Name',
          'Father/ Husband Name',
          'Designation',
          'Basic',
          'DA',
          'HRA',
          'Food Allowance',
          'Conveyance',
          'Other Allow',
          'Gross',
          'Days In Month',
          'Total Attendance',
          'PF Basic',
          'Basic',
          'DA',
          'HRA',
          'Food Allowance',
          'Conveyance',
          'Other Allow',
          'OT Earning',
          'Reimbursement',
          'Incentives',
          'Gross Salary',
          'ESI',
          'PF',
          'LWF',
          'Advances',
          'TDS/Other',
          'Total Deduction',
          'Net Wages Paid',
          'Date of Payment',
          'Signature or thumb impression of employee',
        ],
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(headers);

      worksheet['!merges'] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 0 } }, // "Name"
        { s: { r: 0, c: 1 }, e: { r: 0, c: 1 } }, // "Father Husband Name"
        { s: { r: 0, c: 2 }, e: { r: 0, c: 2 } }, // "Designation"
        { s: { r: 0, c: 3 }, e: { r: 0, c: 9 } }, // "Minimum Wage Rate"
        { s: { r: 0, c: 10 }, e: { r: 0, c: 10 } }, // "Days In Month"
        { s: { r: 0, c: 11 }, e: { r: 0, c: 11 } }, // "Total Attendance"
        { s: { r: 0, c: 12 }, e: { r: 0, c: 12 } }, // "PF Basic"
        { s: { r: 0, c: 13 }, e: { r: 0, c: 18 } }, // "Minimum Rates of Wages Payable"

        { s: { r: 0, c: 19 }, e: { r: 0, c: 19 } }, // "OT Earnings"
        { s: { r: 0, c: 20 }, e: { r: 0, c: 20 } }, // "Reimbursement"
        { s: { r: 0, c: 21 }, e: { r: 0, c: 21 } }, // "Incentives"
        { s: { r: 0, c: 22 }, e: { r: 0, c: 22 } }, // "Gross Salary"

        { s: { r: 0, c: 23 }, e: { r: 0, c: 28 } }, // "Deductions"
        { s: { r: 0, c: 29 }, e: { r: 0, c: 29 } }, // "Net Wages"
        { s: { r: 0, c: 30 }, e: { r: 0, c: 30 } }, // "Date of Payment"
        { s: { r: 0, c: 31 }, e: { r: 0, c: 31 } }, // "Sign"
      ];

      const dataRows = tempItems.map((item) => [
        item.name,
        item.fatherHusband_name,
        item.designation,
        item.minimum_basic,
        item.minimum_DA,
        item.minimum_hra,
        item.minimum_FoodAllow,
        item.minimum_conveyance,
        '0',
        item.minimum_gross,
        item.daysInMonth,
        item.attendance,
        item.PF_basic,
        item.payableBasic,
        item.payableDA,
        item.payableHra,
        item.payableFoodAllow,
        item.payableConveyance,
        item.payableOtherAllowance,
        item.otEarnings,
        item.reimbursement,
        item.incentives,
        item.grossSalary,
        item.esi,
        item.pf,
        item.lwf,
        item.advances,
        item.tdsOther,
        item.totalDeduction,
        item.netWages,
        '',
        '',
      ]);

      XLSX.utils.sheet_add_aoa(worksheet, dataRows, { origin: -1 });
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

      const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
      const blob = new Blob([excelBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `SalarySheet-${this.items[0].month_year}.xlsx`);
    },
    
    async downloadSalarySheet3() {
      // Parse month and year
      const parts = this.monthYear.split('-');
      const parsedYear = parts[0].length === 2 ? 2000 + parseInt(parts[0], 10) : parseInt(parts[0], 10);
      const parsedMonth = parseInt(parts[1], 10) - 1;
      const monthStart = new Date(parsedYear, parsedMonth, 1);
      const monthEnd = new Date(parsedYear, parsedMonth + 1, 0);
      const totalDaysInMonth = monthEnd.getDate();
      const employeeRows = Array.isArray(this.clientEmp?.data) ? this.clientEmp.data : [];
      let configuredWeeklyOff = ['Sunday'];
      try {
        const weeklyOffResponse = await axiosClient.get(`/api/v1/settings/weekly_off/${this.user._id}`);
        if (Array.isArray(weeklyOffResponse.data?.weeklyOff) && weeklyOffResponse.data.weeklyOff.length) {
          configuredWeeklyOff = weeklyOffResponse.data.weeklyOff;
        }
      } catch (err) {
        // Employee-specific schedules still work if no client default exists.
      }
      const employeesByEmpNo = new Map(
        employeeRows
          .filter((emp) => emp && emp.emp_no != null)
          .map((emp) => [String(emp.emp_no).trim(), emp])
      );
      const employeesByEmail = new Map(
        employeeRows
          .filter((emp) => emp && emp.email != null)
          .map((emp) => [String(emp.email).trim().toLowerCase(), emp])
      );

      // Prepare employee rows
      let rows = [];
      const dailyStatuses = [];
      for (let i = 0; i < this.originalItems.length; i++) {
        const item = this.originalItems[i];
        const empItem =
          employeesByEmpNo.get(String(item.emp_no || '').trim()) ||
          employeesByEmail.get(String(item.email || '').trim().toLowerCase()) ||
          employeeRows[i];
        if (!item || !empItem) continue;

        const clDays = new Set(this.parseAbsentDaysToList(item.absentDaysCL).map((v) => Number(v)));
        const slDays = new Set(this.parseAbsentDaysToList(item.absentDaysSL).map((v) => Number(v)));
        const plDays = new Set(this.parseAbsentDaysToList(item.absentDaysPL).map((v) => Number(v)));
        const lopDays = new Set(this.parseAbsentDaysToList(item.absentDaysLOP).map((v) => Number(v)));

        // Attendance per day
        let dailyAttendance = [];
        const weeklyOffDays = Array.isArray(empItem.weeklyOff) && empItem.weeklyOff.length
          ? empItem.weeklyOff
          : configuredWeeklyOff;
        const normalizedWeeklyOff = new Set(weeklyOffDays.map((day) => String(day).trim().toLowerCase()));
        for (let d = 1; d <= totalDaysInMonth; d++) {
          // Determine status: Present, Absent, Weekly Off
          let status = 'P';
          // Weekly off logic
          const date = new Date(parsedYear, parsedMonth, d);
          const dayName = date.toLocaleString('en-US', { weekday: 'long' });
          const isWeeklyOff = normalizedWeeklyOff.has(dayName.toLowerCase());
          if (isWeeklyOff) {
            status = 'W/O';
          }
          // Absent logic
          if (!isWeeklyOff && (clDays.has(d) || slDays.has(d) || plDays.has(d) || lopDays.has(d))) status = 'A';
          dailyAttendance.push(status);
        }
        dailyStatuses.push(dailyAttendance);

        rows.push([
          i + 1,
          item.name || '',
          empItem.fatherHusband_name || '',
          empItem.gender || empItem.sex || '',
          empItem.designation || '',
          ...dailyAttendance,
          item.remark || ''
        ]);
      }

      const dailyTotalRow = (label, status) => {
        const counts = Array.from({ length: totalDaysInMonth }, (_, dayIndex) =>
          dailyStatuses.reduce((total, employeeDays) => total + (employeeDays[dayIndex] === status ? 1 : 0), 0)
        );
        const total = counts.reduce((sum, count) => sum + count, 0);
        return ['', label, '', '', '', ...counts, `${total} total`];
      };

      // Build headers for muster roll
      const headers = [
        'Sr.No.', 'Name of workman', 'Fathers name', 'Gender', 'Nature of work',
        ...Array.from({ length: totalDaysInMonth }, (_, i) => (i + 1).toString()),
        'Remark'
      ];

      // Create workbook and worksheet
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Muster Roll');

      // Calculate total columns for centering
      const totalCols = 5 + totalDaysInMonth + 1;
      const centerCol = Math.floor(totalCols / 2) + 1;

      // Add single title row with both headings combined
      worksheet.addRow([]);
      worksheet.addRow(Array(totalCols).fill(''));
      worksheet.mergeCells(2, 1, 2, totalCols);
      worksheet.getRow(2).getCell(1).value = 'FORM XI [See Rule 29 (5) ]\nMUSTER ROLL';
      worksheet.getRow(2).getCell(1).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      worksheet.getRow(2).height = 50;
      worksheet.getRow(2).font = { bold: true, size: 14 };

      worksheet.addRow([]);
      worksheet.addRow([`Name of Establishment: ${this.user?.name || '—'}`]);
      worksheet.addRow([]);
      worksheet.addRow([`Month: ${monthStart.toLocaleString('en-US', { month: 'long', year: 'numeric' })}`]);
      worksheet.addRow([]);

      // Add headers
      worksheet.addRow(headers);
      // Apply filters to all columns for row 9 (headers)
      worksheet.autoFilter = {
        from: {
          row: 8,
          column: 1
        },
        to: {
          row: 8,
          column: totalCols
        }
      };

      // Add employee rows
      rows.forEach(row => worksheet.addRow(row));
      worksheet.addRow(dailyTotalRow('TOTAL PRESENT', 'P'));
      worksheet.addRow(dailyTotalRow('TOTAL W/O', 'W/O'));
      worksheet.addRow(dailyTotalRow('TOTAL ABSENT', 'A'));

      // Style header row (should be row 8, not 10)
      const headerRow = worksheet.getRow(8);
      headerRow.font = { bold: true };
      headerRow.alignment = { horizontal: 'center', vertical: 'middle' };

      // Style title rows
      worksheet.getRow(2).font = { bold: true, size: 14 };
      worksheet.getRow(4).font = { bold: true, size: 12 };
      worksheet.getRow(6).font = { italic: true };

      // Set column widths
      worksheet.columns = [
        { width: 7 }, // Sr.No.
        { width: 22 }, // Name of workman
        { width: 22 }, // Fathers name
        { width: 7 }, // Sex
        { width: 18 }, // Nature of work
        ...Array(totalDaysInMonth).fill({ width: 8 }), // Increased width for date columns
        { width: 12 } // Remark
      ];

      // Freeze first two columns (Sr.No. and Name of workman)
      worksheet.views = [{ state: 'frozen', xSplit: 2 }];

      // Borders for the heading, employee rows, and totals.
      for (let r = 8; r <= worksheet.rowCount; r++) {
        worksheet.getRow(r).eachCell(cell => {
          cell.border = {
            top: { style: 'thin' },
            left: { style: 'thin' },
            bottom: { style: 'thin' },
            right: { style: 'thin' }
          };
        });
      }
      for (let r = worksheet.rowCount - 2; r <= worksheet.rowCount; r += 1) {
        const row = worksheet.getRow(r);
        row.font = { bold: true };
        row.eachCell((cell) => {
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEAF1FA' } };
        });
      }

      // Save file
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      saveAs(blob, `MusterRoll-${this.monthYear}.xlsx`);
    },

    async handleAddAttendance() {
      this.formAdd.name = this.selectedEmployee.name;
      this.formAdd.emp_id = this.selectedEmployee._id;
      this.formAdd.email = this.selectedEmployee.email;
      this.formAdd.month_year = this.month_year;
      this.formAdd.totalWorkingDays = this.items[0].totalWorkingDays;
      this.formAdd.month = this.items[0].month;
      this.formAdd.year = this.items[0].year;
      this.formAdd.gross = this.selectedEmployee.gross;

      console.log('formAdd', this.formAdd);

      if (this.validateFormAdd() == false) return;

      try {
        const res = await axiosClient.post(
          `/api/v1/attendance/add/single/${this.user._id}`,
          this.formAdd
        );
        //console.log('res.data.data: ', res.data);
        toast.success('Attendance Added Successfully', {
          autoClose: 1500,
        });

        setTimeout(() => {
          this.$router.go(0);
        });

        this.originalItems = res.data.AttendanceData;
        this.items = this.originalItems;
        this.selectedEmployee = '';
      } catch (err) {
        console.log('error: ', err);
        toast.error('Some Thing Went Wrong');
      }
    },

    async updateEmployeeAttendance() {
      const attendancePeriod = this.getAttendancePeriod(
        this.updateEmployee.month_year || this.monthYear
      );
      const normalizeDateField = (value, countValue, label) => {
        const input = String(value ?? '').trim();
        const tokens = input
          ? input.replace(/[;|]+/g, ',').split(',').map((token) => token.trim()).filter(Boolean)
          : [];
        const fullDatePattern = /^(?:\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\/\d{1,2}\/\d{2,4})$/;
        const dates = this.parseAbsentDateList(input, attendancePeriod);
        const count = countValue === '' || countValue == null ? dates.length : Number(countValue);
        if (
          tokens.some((token) => !fullDatePattern.test(token)) ||
          dates.length !== tokens.length ||
          !Number.isFinite(count) ||
          count !== dates.length
        ) {
          toast.error(`${label} count and dates must match. Enter full dates as DD/MM/YYYY.`, { autoClose: 3500 });
          return null;
        }
        return { dates: dates.join(','), count };
      };
      const lop = normalizeDateField(
        this.updateEmployee.absentDaysLOP,
        this.updateEmployee.numberOfLOP,
        'LOP'
      );
      const cl = normalizeDateField(
        this.updateEmployee.absentDaysCL,
        this.updateEmployee.numberOfCL,
        'CL'
      );
      const sl = normalizeDateField(
        this.updateEmployee.absentDaysSL,
        this.updateEmployee.numberOfSL,
        'SL'
      );
      const pl = normalizeDateField(
        this.updateEmployee.absentDaysPL,
        this.updateEmployee.numberOfPL,
        'PL'
      );
      if (!lop || !cl || !sl || !pl) return;
      this.form = {
        name: this.updateEmployee.name,
        present: this.updateEmployee.present,
        totalWorkingDays: this.updateEmployee.totalWorkingDays,
        numberOfLOP: lop.count,
        absentDaysLOP: lop.dates,
        weeklyoff: this.updateEmployee.weeklyoff,
        numberOfCL: cl.count,
        absentDaysCL: cl.dates,
        numberOfPL: pl.count,
        absentDaysPL: pl.dates,
        numberOfSL: sl.count,
        absentDaysSL: sl.dates,
        remark: this.updateEmployee.remark,
      };

      if (this.validateForm() == false) return;
      try {
        const res = await axiosClient.put(
          `/api/v1/attendance/edit/${this.updateEmployee._id}`,
          this.form
        );
        //console.log('res.data.data: ', res.data);
        toast.success('Attendance Updated Successfully', {
          autoClose: 1500,
        });
        for (let i in this.originalItems) {
          if (this.originalItems[i]._id == this.updateEmployee._id) {
            this.originalItems[i].name = this.form.name;
            this.originalItems[i].present = this.form.present;
            this.originalItems[i].totalWorkingDays = this.form.totalWorkingDays;
            this.originalItems[i].remark = this.form.remark;
            this.originalItems[i].numberOfLOP = this.form.numberOfLOP;
            this.originalItems[i].weeklyoff = this.form.weeklyoff;
            this.originalItems[i].numberOfCL = this.form.numberOfCL;
            this.originalItems[i].absentDaysCL = this.formatAbsentDates(this.form.absentDaysCL, attendancePeriod);
            this.originalItems[i].numberOfSL = this.form.numberOfSL;
            this.originalItems[i].absentDaysSL = this.formatAbsentDates(this.form.absentDaysSL, attendancePeriod);
            this.originalItems[i].numberOfPL = this.form.numberOfPL;
            this.originalItems[i].absentDaysPL = this.formatAbsentDates(this.form.absentDaysPL, attendancePeriod);
            this.originalItems[i].absentDaysLOP = this.formatAbsentDates(this.form.absentDaysLOP, attendancePeriod);
          }
        }

        this.items = this.originalItems;
      } catch (err) {
        console.log('error: ', err);
      }
    },

    handleViewEmployee(id) {
      this.$router.push(`/view/employee/${id}`);
    },

    async getCurrent() {
      try {
        const token = await axiosClient.get(`api/v1/user/getCurrent/`);

        this.user = token.data.user;
        if (token.data.user.industry_type) {
          this.role = 'client';
        } else if (token.data.user.designation) {
          this.role = 'employee';
        } else {
          this.role = this.user.roleType.name;
        }
        //this.role = this.user.roleType.name;
        //console.log('user', this.user, ' this.role ', this.role);
        if (!token) {
          this.$router.push('/login');
        }
        this.user = token.data.user;
        //console.log(' this.user : ', this.user);
      } catch (err) {
        console.log('error: ', err);
        this.$router.push('/login');
      }

      return;
    },

    getMonths() {
      const months = [
        { month: 1, days: 31 },
        { month: 2, days: 28 },
        { month: 3, days: 31 },
        { month: 4, days: 30 },
        { month: 5, days: 31 },
        { month: 6, days: 30 },
        { month: 7, days: 31 },
        { month: 8, days: 31 },
        { month: 9, days: 30 },
        { month: 10, days: 31 },
        { month: 11, days: 30 },
        { month: 12, days: 31 },
      ];
      this.months = months;
    },

    validateFormAdd() {
      console.log('validateFormAdd called');
      if (this.formAdd.name == '') {
        toast.info('Please Enter Employee Name', {
          autoClose: 1500,
        });
        return false;
      }

      if (this.formAdd.emp_id == '') {
        toast.info('Please Enter Employee Id', {
          autoClose: 1500,
        });
        return false;
      }

      if (this.formAdd.present == '') {
        toast.info('Please Enter Present', {
          autoClose: 1500,
        });
        return false;
      }

      return true;
    },

    validateForm() {
      console.log('validateFormAdd called');
      if (this.form.name == '') {
        toast.info('Please Enter Employee Name', {
          autoClose: 1500,
        });
        return false;
      }

      if (this.form.present == '') {
        toast.info('Please Enter Present', {
          autoClose: 1500,
        });
        return false;
      }

      return true;
    },
  },
};
</script>
