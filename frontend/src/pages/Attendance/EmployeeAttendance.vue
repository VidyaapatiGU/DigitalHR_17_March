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
          <div class="row g-3">
            <div class="col-6">
              <label for="add-other-allowance" class="form-label source-400">Other Allowance (₹)</label>
              <input id="add-other-allowance" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.otherAllowance" />
            </div>
            <div class="col-6">
              <label for="add-ot-earnings" class="form-label source-400">Overtime (₹)</label>
              <input id="add-ot-earnings" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.otEarnings" />
            </div>
            <div class="col-6">
              <label for="add-incentives" class="form-label source-400">Incentives (₹)</label>
              <input id="add-incentives" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.incentives" />
            </div>
            <div class="col-6">
              <label for="add-reimbursement" class="form-label source-400">Reimbursement (₹)</label>
              <input id="add-reimbursement" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.reimbursement" />
            </div>
            <div class="col-6">
              <label for="add-advances" class="form-label source-400">Advances (₹)</label>
              <input id="add-advances" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.advances" />
            </div>
            <div class="col-6">
              <label for="add-tds-other" class="form-label source-400">Other Deductions (₹)</label>
              <input id="add-tds-other" type="number" min="0" step="0.01" class="form-control" v-model.number="formAdd.tdsOther" />
            </div>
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
              <div class="col-md-6">
                <label class="form-label fw-bold">Other Allowance (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.otherAllowance" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Overtime Earnings (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.otEarnings" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Incentives (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.incentives" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Reimbursement (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.reimbursement" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Advances (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.advances" />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-bold">Other Deductions (₹)</label>
                <input type="number" min="0" step="0.01" class="form-control" v-model.number="updateEmployee.tdsOther" />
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
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.css';
import EasyDataTable from 'vue3-easy-data-table';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import axiosClient from '../../axiosClient';
import { calculatePayroll, calculatePayableDays, isEsiCovered } from '../../utils/payroll';
import { buildMusterRollData, getScheduledDaysForEmployee } from '../../utils/musterRoll';
import { buildSalarySheetWorkbook } from '../../utils/salarySheet';
import { createWorkbook, downloadWorkbook } from '../../utils/spreadsheet';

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
      clientRecord: null,
      role: '',
      renderKey: 0,
      attendance_id: '',
      employees: [],
      selectedEmployee: '',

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
        otherAllowance: 0,
        otEarnings: 0,
        incentives: 0,
        reimbursement: 0,
        advances: 0,
        tdsOther: 0,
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
    await this.getCurrent();
    this.getMonths();
    if (!this.user?._id) return;

    try {
      const resClient = await axiosClient.get(
        `/api/v1/employee/client/${this.user._id}?includeInactive=true`
      );
      this.clientEmp = resClient.data;
      this.employees = Array.isArray(resClient.data?.data) ? resClient.data.data : [];
      const clientReference = this.user.roleType?.name === 'client'
        ? this.user._id
        : this.employees[0]?.client_id;
      if (clientReference) {
        try {
          const companyResponse = await axiosClient.get(`/api/v1/client/get/${clientReference}`);
          this.clientRecord = companyResponse.data?.data?.[0] || null;
        } catch {
          // Keep the attendance report available when company profile lookup is unavailable.
          this.clientRecord = null;
        }
      }
    } catch (err) {
      this.employees = [];
      this.clientEmp = { data: [] };
      toast.error('Unable to load employees for this attendance period.', { autoClose: 3000 });
    }

    try {
      const resHolidayAssignments = await axiosClient.get(
        `/api/v1/settings/holiday/to_from/${this.user._id}`
      );
      if (Array.isArray(resHolidayAssignments.data?.data) && resHolidayAssignments.data.data.length) {
        this.employeeHolidayAssignments = resHolidayAssignments.data.data[0].employeeHolidayAssignments || [];
      }
    } catch {
      this.employeeHolidayAssignments = [];
    }

    try {
      const res = await axiosClient.get(`/api/v1/attendance/get/${this.user._id}/${this.monthYear}`);
      this.data = this.normalizeAttendanceItems(res.data?.AttendanceData || res.data?.data || res.data);
      this.attendance_id = res.data?._id || '';
      this.originalItems = Array.isArray(this.data) ? this.data : [];
      if (this.originalItems.length) {
        const normalizedMonth = String(this.originalItems[0].month_year || '').slice(0, 10);
        this.month_year = normalizedMonth;
        this.month = normalizedMonth.split('-')[1] || '';
      } else {
        toast.info(`No attendance records found for ${this.monthYear}.`, { autoClose: 2500 });
      }
      this.renderKey++;
    } catch (err) {
      this.originalItems = [];
      this.data = [];
      if (err.response?.status === 404) {
        toast.info(`No attendance records found for ${this.monthYear}.`, { autoClose: 2500 });
      } else {
        toast.error('Unable to load attendance. Please try again.', { autoClose: 3000 });
      }
    }
    this.items = [...this.originalItems];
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

    scheduledWorkingDays(employee, period = this.monthYear) {
      const { year, month } = this.getAttendancePeriod(period);
      if (!year || month < 1 || month > 12) return 0;
      return getScheduledDaysForEmployee({
        employee,
        year,
        month,
        employeeHolidayAssignments: this.employeeHolidayAssignments,
      }).length;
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
        pfEligible: (this.clientRecord || this.user)?.pf_enable !== false,
        esiEligible: Boolean(pESI) && (this.clientRecord || this.user)?.esic_enable !== false,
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




      this.CalculatePayableWage(basic, hra, DA, conveyance, FoodAllow);
    },

    async downloadSalarySheet() {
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
          payableDays: calculatePayableDays({
            periodDays: Number(item.totalWorkingDays) || 0,
            present: item.present,
            numberOfLOP: item.numberOfLOP,
            numberOfCL: item.numberOfCL,
            numberOfSL: item.numberOfSL,
            numberOfPL: item.numberOfPL,
            leaveBalances: employee.leaves,
          }),
          pfEligible: (this.clientRecord || this.user)?.pf_enable !== false,
          esiEligible: isEsiCovered(employee, this.clientRecord || this.user),
          lwfEligible: Boolean(employee.lwf),
          otEarnings: item.otEarnings,
          incentives: item.incentives,
          reimbursement: item.reimbursement,
          advances: item.advances,
          tdsOther: item.tdsOther,
          monthYear: item.month_year,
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

      const workbook = await createWorkbook();
      const worksheet = workbook.addWorksheet('Salary Sheet');
      worksheet.columns = Object.keys(tempItems[0] || {}).map((key) => ({ header: key, key, width: 20 }));
      worksheet.addRows(tempItems);
      worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
      worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D3764' } };
      worksheet.views = [{ state: 'frozen', ySplit: 1 }];
      if (worksheet.columnCount) worksheet.autoFilter = { from: 'A1', to: `${worksheet.getColumn(worksheet.columnCount).letter}1` };
      await downloadWorkbook(workbook, `SalarySheet-${this.items[0]?.month_year || this.monthYear}.xlsx`);
    },

    async downloadSalarySheet2() {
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
          employeesByEmail.get(String(item.email || '').trim().toLowerCase());

        if (!empItem) {
          toast.error(`Could not match ${item.name || 'an employee'} to an employee profile. Salary sheet was not downloaded.`, { autoClose: 3500 });
          return;
        }



        const days = Math.max(0, Number(item.totalWorkingDays) || 0);
        const workedDays = calculatePayableDays({
          periodDays: days,
          present: item.present,
          numberOfLOP: item.numberOfLOP,
          numberOfCL: item.numberOfCL,
          numberOfSL: item.numberOfSL,
          numberOfPL: item.numberOfPL,
          leaveBalances: empItem.leaves,
        });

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
          pfEligible: (this.clientRecord || this.user)?.pf_enable !== false,
          esiEligible: isEsiCovered(empItem, this.clientRecord || this.user),
          lwfEligible: Boolean(empItem.lwf),
          otEarnings: item.otEarnings,
          incentives: item.incentives,
          reimbursement: item.reimbursement,
          advances: item.advances,
          tdsOther: item.tdsOther,
          monthYear: item.month_year,
        });

        tempItems.push({
          name: item.name,
          fatherHusband_name: empItem.fatherHusband_name,
          designation: empItem.designation,
          uan_no: empItem.uan_no || '',
          pf_no: empItem.pf_no || '',
          esic_no: empItem.esic_no || empItem.ip_number || '',
          minimum_basic: payroll.minimumBasic,
          minimum_hra: payroll.minimumHra,
          minimum_DA: payroll.minimumDA,
          minimum_conveyance: payroll.minimumConveyance,
          minimum_FoodAllow: payroll.minimumFoodAllow,
          minimum_otherAllowance: Number(item.otherAllowance) || 0,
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
          employerEsi: payroll.employerEsi,
          pf: payroll.pf,
          lwf: payroll.lwf,
          advances: payroll.advances,
          tdsOther: payroll.tdsOther,
          totalDeduction: payroll.totalDeduction,
          netWages: payroll.netWages,
        });
      }

      const workbook = await buildSalarySheetWorkbook(tempItems);
      await downloadWorkbook(workbook, `SalarySheet-${this.items[0]?.month_year || this.monthYear}.xlsx`);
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
      const musterRoll = buildMusterRollData({
        attendanceRows: this.originalItems,
        employees: employeeRows,
        year: parsedYear,
        month: parsedMonth + 1,
        daysInMonth: totalDaysInMonth,
        weeklyOffDays: configuredWeeklyOff,
        employeeHolidayAssignments: this.employeeHolidayAssignments,
      });
      const unmatchedAttendance = musterRoll.rows.find((row) => !row.employee);
      if (unmatchedAttendance) {
        toast.error(
          `Muster roll was not downloaded because ${unmatchedAttendance.attendance.name || 'an attendance row'} could not be matched to an employee profile.`,
          { autoClose: 4000 }
        );
        return;
      }
      const inconsistentAttendance = musterRoll.rows.find((row) => row.validationErrors.length);
      if (inconsistentAttendance) {
        const details = inconsistentAttendance.validationErrors.join('; ');
        toast.error(
          `Muster roll was not downloaded because ${inconsistentAttendance.attendance.name || 'an employee'} has inconsistent attendance: ${details}.`,
          { autoClose: 5000 }
        );
        return;
      }
      const rows = musterRoll.rows.map(({
        attendance,
        employee,
        dailyAttendance,
        totalPresent,
        totalWeeklyOff,
        totalAbsent,
      }, index) => [
        index + 1,
        attendance.name || '',
        employee?.fatherHusband_name || 'Not recorded',
        employee?.gender || employee?.sex || 'Not recorded',
        employee?.designation || 'Not recorded',
        ...dailyAttendance,
        totalPresent,
        totalWeeklyOff,
        totalAbsent,
        attendance.remark || '',
      ]);
      const dailyTotalRow = (label, status) => [
        '', label, '', '', '',
        ...musterRoll.dailyCounts.map((day) => day[status]),
        status === 'P' ? musterRoll.statusTotals.P : 0,
        status === 'W/O' ? musterRoll.statusTotals['W/O'] : 0,
        status === 'A' ? musterRoll.statusTotals.A : 0,
        '',
      ];

      // Build headers for muster roll
      const headers = [
        'Sr.No.', 'Name of workman', 'Fathers name', 'Gender', 'Nature of work',
        ...Array.from({ length: totalDaysInMonth }, (_, i) => (i + 1).toString()),
        'Present Total', 'W/O Total', 'Absent Total', 'Remark'
      ];

      // Create workbook and worksheet
      const ExcelJS = (await import('exceljs')).default;
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Muster Roll');

      // Calculate total columns for centering
      const totalCols = 9 + totalDaysInMonth;

      // Add single title row with both headings combined
      worksheet.addRow([]);
      worksheet.addRow(Array(totalCols).fill(''));
      worksheet.mergeCells(2, 1, 2, totalCols);
      worksheet.getRow(2).getCell(1).value = 'FORM XI [See Rule 29 (5) ]\nMUSTER ROLL';
      worksheet.getRow(2).getCell(1).alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
      worksheet.getRow(2).height = 50;
      worksheet.getRow(2).font = { bold: true, size: 14 };

      worksheet.addRow([]);
      worksheet.addRow([`Name of Establishment: ${this.clientRecord?.establishment_name || this.clientRecord?.name || this.user?.name || '—'}`]);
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
        { width: 12 }, // Total present
        { width: 10 }, // Weekly off total
        { width: 10 }, // Absent total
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
      await downloadWorkbook(workbook, `MusterRoll-${this.monthYear}.xlsx`);
    },

    async handleAddAttendance() {
      this.formAdd.name = this.selectedEmployee.name;
      this.formAdd.emp_id = this.selectedEmployee._id;
      this.formAdd.email = this.selectedEmployee.email;
      const { year, month } = this.getAttendancePeriod(this.monthYear);
      this.formAdd.month_year = `${year}-${String(month).padStart(2, '0')}-01`;
      this.formAdd.totalWorkingDays = this.scheduledWorkingDays(this.selectedEmployee);
      this.formAdd.month = this.months[month - 1]?.name || '';
      this.formAdd.year = String(year);
      this.formAdd.gross = this.selectedEmployee.gross;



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
        otherAllowance: Number(this.updateEmployee.otherAllowance) || 0,
        otEarnings: Number(this.updateEmployee.otEarnings) || 0,
        incentives: Number(this.updateEmployee.incentives) || 0,
        reimbursement: Number(this.updateEmployee.reimbursement) || 0,
        advances: Number(this.updateEmployee.advances) || 0,
        tdsOther: Number(this.updateEmployee.tdsOther) || 0,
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
            this.originalItems[i].otherAllowance = this.form.otherAllowance;
            this.originalItems[i].otEarnings = this.form.otEarnings;
            this.originalItems[i].incentives = this.form.incentives;
            this.originalItems[i].reimbursement = this.form.reimbursement;
            this.originalItems[i].advances = this.form.advances;
            this.originalItems[i].tdsOther = this.form.tdsOther;
          }
        }

        this.items = this.originalItems;
      } catch (err) {
        toast.error('Unable to save attendance changes. Please try again.', { autoClose: 2500 });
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
