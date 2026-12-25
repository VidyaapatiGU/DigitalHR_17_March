<style scoped>
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 10px; }
::-webkit-scrollbar-thumb:hover { background: #94a3b8; }

.page-wrapper { height: 100%; }
.page-header-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0.85rem 1.5rem; border-bottom: 1px solid var(--border-color); background: var(--bg-surface);
}
.page-header-bar h5 { font-weight: 600; color: var(--text-primary); margin: 0; font-size: 1.05rem; }

.content-section {
  padding: 1.5rem;
}

.section-card {
  background: var(--bg-surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color); padding: 1.5rem; margin-bottom: 1.25rem;
}

.section-card h5, .section-card h4 {
  font-weight: 600; color: var(--text-primary); margin-bottom: 1rem;
}

.btn-submit {
  display: inline-flex; align-items: center; gap: 0.4rem;
  padding: 0.6rem 2rem; font-size: 0.9rem; font-weight: 500;
  border-radius: var(--radius-md); border: none;
  background: var(--primary); color: #fff; cursor: pointer;
  transition: var(--transition-fast);
}
.btn-submit:hover { background: var(--primary-light); transform: translateY(-1px); }

.btn-action {
  display: inline-flex; align-items: center; gap: 0.4rem;
  padding: 0.45rem 0.9rem; font-size: 0.82rem; font-weight: 500;
  border-radius: var(--radius-md); border: 1px solid var(--border-color);
  background: var(--bg-surface); color: var(--text-primary); cursor: pointer; transition: var(--transition-fast); white-space: nowrap;
}
.btn-action:hover { background: var(--bg-body); border-color: var(--primary); color: var(--primary); }

.form-group label {
  font-size: 0.82rem; font-weight: 500; color: var(--text-secondary);
  margin-bottom: 0.25rem; display: block;
}

.customize-table {
  --easy-table-border: none;
  --easy-table-row-border: 1px solid var(--border-light);
  --easy-table-header-font-size: 13px;
  --easy-table-header-font-color: var(--text-secondary);
  --easy-table-header-background-color: var(--bg-muted);
  --easy-table-header-height: 44px;
  --easy-table-body-row-height: 52px;
  --easy-table-body-row-font-size: 13px;
  --easy-table-body-row-font-color: var(--text-primary);
  --easy-table-body-row-hover-background-color: var(--bg-muted);
  --easy-table-footer-background-color: var(--bg-muted);
  --easy-table-footer-font-color: var(--text-secondary);
  --easy-table-footer-font-size: 13px;
  --easy-table-footer-height: 44px;
}

.table-container {
  background: var(--bg-surface); border-radius: var(--radius-lg); box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-color); overflow: hidden;
}

.slip-container {
  width: 100%; max-width: 1000px; margin: auto;
  background: var(--bg-surface); border: 1px solid var(--border-color);
  border-radius: var(--radius-lg); overflow: hidden;
}

@media (max-width: 768px) {
  .content-section { padding: 1rem; }
  .section-card { padding: 1rem; }
}

@media print {
  .page-header-bar { display: none; }
}
</style>

<template>
  <div
    class="modal fade"
    id="exampleModal"
    tabindex="-1"
    aria-labelledby="exampleModalLabel"
    aria-hidden="true"
  >
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header">
          <h1 class="modal-title fs-5 mooli text-capitalize" id="exampleModalLabel">
            Update Password For {{ updateUser.name }}
          </h1>
          <button
            type="button"
            class="btn-close"
            data-bs-dismiss="modal"
            aria-label="Close"
          ></button>
        </div>
        <div class="modal-body">
          <div class="">
            <input
              type="text"
              class="form-control"
              placeholder="Enter New Password"
              aria-label="Enter New Password"
              aria-describedby="addon-wrapping"
              v-model="newPassword"
            />
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
          <button @click="handleChangePassword" type="button" class="btn btn-primary">
            Update
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- /////////////////////////////////////////////////////////////////////////////////////////////////////////// -->
  <div class="page-wrapper hind-regular h-100 scroll">
    <div class="page-header-bar">
      <h5>Wage Slip</h5>
    </div>

    <div class="overflow-y-hidden pb-5 h-100">
      <div class="h-100 overflow-y-auto">
        <div class="content-section">
          <div class="mb-1 mt-5 d-flex justify-content-center gap-2 py-3" id="slip">
              <div class="slip-container overflow-hidden">
              <div class="py-1 border-bottom border-dark text-center source-700 font18">
                Wage Slip
              </div>
              <div class="py-1 border-bottom border-dark text-center source-700 font18">
                Form IX (Rule 29 (2))
              </div>
              <div class="py-1 border-bottom border-dark text-center source-700 font18">
                Name of the Establishment - {{ client.name }}
              </div>
              <div
                class="py-1 border-bottom border-dark text-center source-700 font18"
                style="font-size: 15px; font-weight: 400"
              >
                {{
                  (client.city ? client.city + ', ' : '') +
                  (client.address ? client.address + ', ' : '') +
                  (client.state ? client.state + ', ' : '') +
                  (client.country ? client.country + ', ' : '') +
                  (client.pin_code ? client.pin_code : '')
                }}
              </div>
              <div class="border-bottom border-dark"></div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Name of Employee
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ attendance.name }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    UAN No
                  </div>
                  <div class="col-3 d-flex align-items-center source-500">
                    {{ employee.uan_no ? employee.uan_no : '-' }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Fathers/Husbands Name
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ employee.fatherHusband_name }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    PF No
                  </div>
                  <div class="col-3 d-flex align-items-center source-500 font12">
                    {{ employee.pf_no ? employee.pf_no : '-' }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Designation
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ employee.designation ? employee.designation : '-' }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    ESIC No
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ employee.esic_no ? employee.esic_no : '-' }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Wage Period
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{
                      month && month <= months.length
                        ? months[month - 1].short + '-' + year.slice(2, 4)
                        : ''
                    }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Bank A/C No
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ employee.bank_ac_no }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Days in Month
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    <!--  {{ months[month - 1]?.days }} -->
                    {{ attendance.totalWorkingDays }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Days Present
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ attendance.present }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark" style="padding: 0 11px">
                <div class="row">
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    Payable Days
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ payableDays }}
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-700">
                    LOP Days
                  </div>
                  <div class="border-end border-dark col-3 d-flex align-items-center source-500">
                    {{ attendance.numberOfLOP || 0 }}
                  </div>
                </div>
              </div>
              <div class="border-bottom border-dark"></div>
              <div class="" style="padding: 0 11px">
                <div class="row">
                  <div class="col-5 border-end border-dark" style="padding: 0 11px">
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        PF Basic
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ pfBasic }}</div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Basic
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">
                        {{ payableBasic }}
                      </div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        D.A
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ payableDA }}</div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        HRA
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ payableHra }}</div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Food Allow
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">
                        {{ payableFoodAllow }}
                      </div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Conveyance
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">
                        {{ payableConveyance }}
                      </div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div class="border-end border-dark col-7 d-flex align-items-center source-700">
                        Other Allowance
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ payableOtherAllowance }}</div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Reimbursement
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">
                        {{ reimbursement }}
                      </div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Overtime Wages
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ otEarnings }}</div>
                    </div>
                    <div class="row border-bottom border-dark">
                      <div class="border-end border-dark col-7 d-flex align-items-center source-700">
                        Incentives
                      </div>
                      <div class="col-5 d-flex align-items-center source-500">{{ incentives }}</div>
                    </div>
                    <div class="row">
                      <div
                        class="border-end border-dark col-7 d-flex align-items-center source-700"
                      >
                        Gross Wages
                      </div>
                      <div class="col-5 d-flex align-items-center source-700">
                        {{ grossSalary }}
                      </div>
                    </div>
                  </div>
                  <div class="col-7" style="padding: 0 11px">
                    <div class="row">
                      <div
                        class="border-end border-bottom border-dark col-6"
                        style="padding: 0 11px"
                      >
                        <div class="row">
                          <div class="border-bottom border-dark col-12 source-700 text-center">
                            Employee's Contribution
                          </div>

                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            EPF
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ pf }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            ESIC
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ esi }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            LWF
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ lwf }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            Advances
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ advances }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            Other Ded
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ tdsOther }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            Total Ded
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-700"
                          >
                            {{ totalDeduction }}
                          </div>
                          <div
                            class="border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            Net Wages
                          </div>
                          <div class="border-dark col-5 d-flex align-items-center source-700">
                            {{ netWages }}
                          </div>
                        </div>
                      </div>
                      <div class="col-6" style="padding: 0 11px">
                        <div class="row border-bottom border-dark">
                          <div class="border-bottom border-dark col-12 source-700 text-center">
                            Employer's Contribution
                          </div>

                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            E_EPF
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ e_pf }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            E_ESIC
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ e_esic }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            E_LWF
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-500"
                          >
                            {{ e_lfw }}
                          </div>
                          <div
                            class="border-bottom border-end border-dark col-7 d-flex align-items-center source-700"
                          >
                            Total
                          </div>
                          <div
                            class="border-bottom border-dark col-5 d-flex align-items-center source-700"
                          >
                            {{ e_pf + e_esic + e_lfw }}
                          </div>
                          <div class="col-12 source-700 text-center" style="height: 99px">
                            Employee's Signature
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div class="border-top border-dark text-center source-700">
                This is a computer generated slip, seal & signature not required.
              </div>
            </div>
          </div>
          <div class="mt-4 mb-2 px-5 d-flex justify-content-center">
            <button
              type="button"
              class="btn-submit"
              @click="handleDownload"
            >
              Download
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ////////////////////////////////////////Modal////////////////////////////////////////////// -->
  </div>
</template>

<script>
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import axiosClient from '../../axiosClient';
import { calculatePayroll, calculatePayableDays, roundCurrency } from '../../utils/payroll';

export default {
  name: 'WageSlip',
  components: {},

  props: {
    attandanceId: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
    },
  },

  data() {
    return {
      months: [
        { month: 1, name: 'January', short: 'Jan', days: 31 },
        { month: 2, name: 'February', short: 'Feb', days: 28 },
        { month: 3, name: 'March', short: 'Mar', days: 31 },
        { month: 4, name: 'April', short: 'Apr', days: 30 },
        { month: 5, name: 'May', short: 'May', days: 31 },
        { month: 6, name: 'June', short: 'Jun', days: 30 },
        { month: 7, name: 'July', short: 'Jul', days: 31 },
        { month: 8, name: 'August', short: 'Aug', days: 31 },
        { month: 9, name: 'September', short: 'Sep', days: 30 },
        { month: 10, name: 'October', short: 'Oct', days: 31 },
        { month: 11, name: 'November', short: 'Nov', days: 30 },
        { month: 12, name: 'December', short: 'Dec', days: 31 },
      ],
      user: '',
      client: '',
      month: '',
      year: '',
      attendance: '',
      attendanceData: '',
      employee: '',
      columns: [
        { title: 'Name', field: 'name', sortable: true },
        { title: 'Actions', field: 'actions', sortable: false, slot: 'actions' },
      ],
      form: {
        name: '',
      },
      newPassword: '',
      updateUser: {},
      showDeleteModal: false,

      search: '',
      entries: 0,
      entriesPerPage: 5,
      entriesPerPageOptions: [5, 10, 15, 20],
      page: 1,
      items: [],
      originalItems: [],

      minimum_basic: '',
      minimum_hra: '',
      minimum_da: '',
      minimum_FoodAllow: '',
      minimum_ConveyanceAllow: '',
      otherAllowance: '',
      pfBasic: '',
      pf: '',
      payableBasic: '',
      payableDA: '',
      payableHra: '',
      payableConveyance: '',
      payableFoodAllow: '',
      payableOtherAllowance: '',
      otEarnings: '',
      incentives: 0,
      reimbursement: '',
      grossSalary: '',
      payableDays: 0,
      esi: '',
      lwf: '',
      e_pf: 0,
      e_esic: 0,
      e_lfw: 30,
      tdsOther: '',
      totalDeduction: '',
      netWages: '',

      advances: 0,

      headers: [
        { text: 'Name', value: 'name', sortable: true },
        { text: 'Email', value: 'email' },
        { text: 'Department', value: 'department.name' },
        { text: 'Team', value: 'team.name' },
        { text: 'Role', value: 'roleType.name' },
        { text: 'Actions', value: 'actions', sortable: false },
      ],
    };
  },

  async created() {
    //  console.log(this.attandanceId, this.email);
    this.getCurrent();
    this.getMonths();

    try {
      const res = await axiosClient.post(`/api/v1/attendance/get/employee/${this.attandanceId}`);
      this.attendance = res.data;
      console.log('attendance: ', res.data);

      /*   
      const attendance = await axiosClient.get(`/api/v1/attendance/get/${this.attandanceId}`);
    //  console.log('attendanceData: ', this.attendanceData);
      this.attendanceData = attendance.data;
      this.attandanceData = this.attendanceData.month_year.slice(0, 10);
      */

      console.log(this.email);
      const employee = await axiosClient.get(`/api/v1/employee/get/by/email/${this.email}`);
      console.log(employee);
      this.employee = employee.data.data;
      console.log('employee: ', this.employee);

      const client = await axiosClient.get(`/api/v1/client/get/${this.employee.client_user_id}`);
      this.client = client.data.data[0];
      console.log('client: ', this.client);

      this.attendance.month_year = this.attendance.month_year.slice(0, 10);

      const split = this.attendance.month_year.split('-');

      this.month = parseInt(split[1]);
      this.year = split[0];

      console.log('wage slip');
      console.log(this.attendance);
      const calAtendence = calculatePayableDays({
        periodDays: this.attendance.totalWorkingDays,
        present: this.attendance.present,
        numberOfLOP: this.attendance.numberOfLOP,
        numberOfCL: this.attendance.numberOfCL,
        numberOfSL: this.attendance.numberOfSL,
        numberOfPL: this.attendance.numberOfPL,
        leaveBalances: this.employee.leaves,
      });
      console.log(calAtendence);
      console.log(this.employee.gross);
      this.calculateSalary(this.employee.gross, this.attendance.totalWorkingDays, calAtendence, this.attendance);

      //  console.log('employee: ', this.employee);
      //  console.log('attendance: ', this.attendance);
    } catch (err) {
      //  console.log('error: ', err);
    }

    //console.log(this.items);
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
    calculateSalary(gross, days, attendance, monthlyInputs = {}) {
      const payroll = calculatePayroll({
        components: {
          basic: this.employee.basic,
          hra: this.employee.hra,
          da: this.employee.da,
          conveyance: this.employee.conveyance,
          foodAllow: this.employee.food_allow,
          otherAllowance: monthlyInputs.otherAllowance,
        },
        periodDays: days,
        payableDays: attendance,
        pfEligible: this.client?.pf_enable !== false,
        esiEligible: Boolean(this.employee.esi) && this.client?.esic_enable !== false,
        lwfEligible: this.employee.lwf === true,
        otEarnings: monthlyInputs.otEarnings,
        incentives: monthlyInputs.incentives,
        reimbursement: monthlyInputs.reimbursement,
        advances: monthlyInputs.advances,
        tdsOther: monthlyInputs.tdsOther,
        monthYear: this.attendance?.month_year,
      });

      Object.assign(this, {
        minimum_basic: payroll.minimumBasic,
        minimum_hra: payroll.minimumHra,
        minimum_da: payroll.minimumDA,
        minimum_FoodAllow: payroll.minimumFoodAllow,
        minimum_ConveyanceAllow: payroll.minimumConveyance,
        otherAllowance: payroll.payableOtherAllowance,
        payableDays: payroll.payableDays,
        incentives: payroll.incentives,
        pfBasic: payroll.pfBasic,
        pf: payroll.pf,
        e_pf: roundCurrency(payroll.pfBasic * 0.12),
        e_esic: payroll.employerEsi,
        e_lwf: 30,
        payableBasic: payroll.payableBasic,
        payableDA: payroll.payableDA,
        payableHra: payroll.payableHra,
        payableConveyance: payroll.payableConveyance,
        payableFoodAllow: payroll.payableFoodAllow,
        payableOtherAllowance: payroll.payableOtherAllowance,
        otEarnings: payroll.otEarnings,
        reimbursement: payroll.reimbursement,
        grossSalary: payroll.grossSalary,
        esi: payroll.esi,
        lwf: payroll.lwf,
        tdsOther: payroll.tdsOther,
        totalDeduction: payroll.totalDeduction,
        netWages: payroll.netWages,
      });
    },

    async handleDownload() {
      const element = document.getElementById('slip');
      const canvas = await html2canvas(element, {
        scale: 2, // Higher scale for better resolution
      });
      const imgData = canvas.toDataURL('image/png');

      // Get element's width and height in pixels
      const elementWidth = canvas.width;
      const elementHeight = canvas.height;

      // A4 paper size dimensions in mm (portrait)
      const a4Width = 210;
      const a4Height = 297;

      // Calculate the aspect ratio of the element
      const aspectRatio = elementWidth / elementHeight;

      // Calculate PDF width and height based on A4 dimensions and the element's aspect ratio
      let pdfWidth = a4Width;
      let pdfHeight = a4Width / aspectRatio;

      // If the calculated height is larger than A4, adjust to fit within A4
      if (pdfHeight > a4Height) {
        pdfHeight = a4Height;
        pdfWidth = a4Height * aspectRatio;
      }

      // Create a PDF with A4 format and portrait orientation
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4', // Standard A4 format
      });

      // Add the image to the PDF, centered within the A4 dimensions
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save('file.pdf');
    },

    getMonths() {
      const months = [
        { month: 1, name: 'January', short: 'Jan', days: 31 },
        { month: 2, name: 'February', short: 'Feb', days: 28 },
        { month: 3, name: 'March', short: 'Mar', days: 31 },
        { month: 4, name: 'April', short: 'Apr', days: 30 },
        { month: 5, name: 'May', short: 'May', days: 31 },
        { month: 6, name: 'June', short: 'Jun', days: 30 },
        { month: 7, name: 'July', short: 'Jul', days: 31 },
        { month: 8, name: 'August', short: 'Aug', days: 31 },
        { month: 9, name: 'September', short: 'Sep', days: 30 },
        { month: 10, name: 'October', short: 'Oct', days: 31 },
        { month: 11, name: 'November', short: 'Nov', days: 30 },
        { month: 12, name: 'December', short: 'Dec', days: 31 },
      ];

      this.months = months;
    },

    async getCurrent() {
      try {
        const token = await axiosClient.get(`api/v1/user/getCurrent/`);
        //  console.log('Token : ', token);
        if (!token) {
          this.$router.push('/login');
        }
        this.user = token.data.user;
      } catch (err) {
        //  console.log('error: ', err);
        this.$router.push('/login');
      }

      try {
      } catch (err) {}
    },
  },
};
</script>
