<style scoped>
.page-wrapper { height: 100%; }
.page-header-bar {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0.85rem 1.5rem; border-bottom: 1px solid var(--border-color); background: var(--bg-surface);
}
.page-header-bar h5 { font-weight: 600; color: var(--text-primary); margin: 0; font-size: 1.05rem; }

.form-container {
  width: 100%; max-width: 960px; padding: 2rem; margin: auto;
  background: var(--bg-surface); border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm); border: 1px solid var(--border-color);
}

.form-title {
  font-weight: 600; color: var(--text-primary); font-size: 1.15rem; margin-bottom: 1.5rem;
}

.form-group label {
  font-size: 0.82rem; font-weight: 500; color: var(--text-secondary);
  margin-bottom: 0.25rem; display: block;
}

.btn-submit {
  display: inline-flex; align-items: center; gap: 0.4rem;
  padding: 0.6rem 2rem; font-size: 0.9rem; font-weight: 500;
  border-radius: var(--radius-md); border: none;
  background: var(--primary); color: #fff; cursor: pointer;
  transition: var(--transition-fast);
}
.btn-submit:hover { background: var(--primary-light); transform: translateY(-1px); }

.doc-link {
  color: var(--primary); text-decoration: none; font-size: 0.875rem; font-weight: 500;
}
.doc-link:hover { text-decoration: underline; }

@media (max-width: 576px) {
  .form-container { padding: 1.25rem; }
}
</style>

<template>
  <div class="page-wrapper">
    <div class="page-header-bar">
      <div class="d-flex align-items-center gap-2">
        <button
          v-if="UpdateDocuments"
          type="button"
          class="btn btn-light btn-sm"
          @click="backToClients"
        >
          <i class="bi bi-arrow-left me-1" aria-hidden="true"></i>
          Back to Clients
        </button>
        <h5>Update Client</h5>
      </div>
      <div class="d-flex align-items-center capitalize source-400">
        <div v-auto-animate class="border-end px-2">
          <span
            @click="handleUpdateDocuments(false)"
            class="pointer"
            v-if="UpdateDocuments == true"
          >
            details
          </span>
          <span class="text-secondary opacity-50" v-if="UpdateDocuments == false">details</span>
        </div>
        <div v-auto-animate class="px-2">
          <span
            @click="handleUpdateDocuments(true)"
            class="pointer"
            v-if="UpdateDocuments == false"
          >
            documents
          </span>
          <span class="text-secondary opacity-50" v-if="UpdateDocuments == true">documents</span>
        </div>
      </div>
    </div>

    <div v-auto-animate class="overflow-y-hidden pb-5 h-100">
      <div v-if="UpdateDocuments == false" v-auto-animate class="h-100 overflow-y-auto">
        <div
          v-auto-animate
          class="p-4 d-flex justify-content-center align-items-start align-items-sm-center"
        >
          <form v-if="formPage == 1" v-auto-animate class="form-container">
            <div class="d-flex justify-content-center">
              <div class="w-100">
                <h4 class="text-center form-title">Client Information</h4>
              </div>
            </div>
            <div class="row source-400">
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="name source-500" class="">
                  Name
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.name"
                  type="text"
                  class="form-control border"
                  id="name"
                  placeholder="Enter Name"
                />
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="establishment_name">Establishment name</label>
                <input
                  v-model="form.establishment_name"
                  type="text"
                  class="form-control border"
                  id="establishment_name"
                  placeholder="Defaults to client name"
                />
                <small class="text-muted">Used on wage slips and statutory reports.</small>
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="email" class="mt-2 mt-sm-0">
                  Company Email
                  <span class="text-danger">*</span>
                </label>
                <input
                  :disabled="!isAdmin"
                  v-model="form.email"
                  type="email"
                  autocomplete="email"
                  class="form-control border"
                  id="email"
                  placeholder="Enter Company Email"
                />
                <small v-if="!isAdmin" class="text-muted">Only admins can change the company email.</small>
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="phone_number source-500" class="mt-2 mt-sm-0">
                  WhatsApp Number
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.whatsapp_no"
                  type="number"
                  class="form-control border"
                  id="phone_number"
                  placeholder="Enter WhatsApp Number"
                />
              </div>
              <div v-if="isAdmin" class="form-group col-12 col-sm-6 col-lg-4">
                <label for="notificationDepartment" class="mt-2 mt-sm-0">Notification department</label>
                <select v-model="form.notificationDepartment" class="form-select border" id="notificationDepartment">
                  <option value="">No department assigned</option>
                  <option v-for="department in departments" :key="department._id" :value="department._id">
                    {{ department.name }}
                  </option>
                </select>
                <small class="text-muted">Used to target this client in department broadcasts.</small>
              </div>
              <div v-if="isAdmin" class="form-group col-12 col-sm-6 col-lg-4">
                <label for="notificationRole" class="mt-2 mt-sm-0">Notification role</label>
                <select v-model="form.notificationRole" class="form-select border" id="notificationRole">
                  <option value="">No role assigned</option>
                  <option v-for="role in roles" :key="role._id" :value="role._id">
                    {{ role.name }}
                  </option>
                </select>
                <small class="text-muted">Used to target this client in role broadcasts.</small>
              </div>
              <div v-if="isAdmin" class="form-group col-12 mt-2">
                <button
                  type="button"
                  class="btn btn-outline-primary btn-sm"
                  :disabled="isSavingAudience"
                  @click="saveNotificationAudience"
                >
                  <span v-if="isSavingAudience" class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                  {{ isSavingAudience ? 'Saving audience…' : 'Save notification audience' }}
                </button>
                <small class="text-muted ms-2">Save these assignments without completing the other client details.</small>
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="city" class="mt-2">
                  City
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.city"
                  type="text"
                  class="form-control border"
                  id="city"
                  placeholder="Enter city"
                />
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="state" class="mt-2">
                  State
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.state"
                  type="text"
                  class="form-control border"
                  id="state"
                  placeholder="Enter state"
                />
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="country" class="mt-2">
                  Country
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.country"
                  type="text"
                  class="form-control border"
                  id="country"
                  placeholder="Enter country"
                />
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="address" class="mt-2">
                  Address
                  <span class="text-danger">*</span>
                </label>
                <textarea
                  v-model="form.address"
                  type="text"
                  class="form-control border"
                  id="address"
                  placeholder="Enter address"
                />
              </div>
              <div class="form-group col-12 col-sm-6 col-lg-4">
                <label for="pin_code" class="mt-2">
                  Pin Code
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.pin_code"
                  @input="validatePinCode"
                  type="text"
                  class="form-control border"
                  id="pin_code"
                  placeholder="Enter pin code"
                />
              </div>
            </div>

            <div class="w-100 d-flex justify-content-center align-items-center gap-2">
              <button
                v-if="formPage == 1"
                @click="validateFormPage1"
                type="button"
                class="btn-submit mt-4"
              >
                Next
              </button>
            </div>
          </form>
          <!-- /////////////////////////////////////////////////////////////////////// -->
          <form v-if="formPage == 2" v-auto-animate class="form-container">
            <div class="d-flex justify-content-center">
              <div class="ps-3">
                <i @click="formPage = 1" class="bi bi-arrow-left icon-font-2 pointer"></i>
              </div>
              <div class="w-100 pe-3">
                <h4 class="text-center form-title">Client Details</h4>
              </div>
            </div>

            <div class="row source-400">
              <div class="form-group col-12 col-sm-6">
                <div class="mt-3">
                  <label for="incorporation_type" class="">
                    Incorporation Type
                    <span class="text-danger">*</span>
                  </label>
                  <multiselect
                    class=""
                    v-model="form.incorporation_type"
                    :options="incorporation_typeOptions"
                    placeholder="Select Incorporation Type"
                  ></multiselect>
                </div>
              </div>
              <div class="form-group col-12 col-sm-6">
                <div class="mt-3">
                  <label for="industry_type" class="">
                    Industry Type
                    <span class="text-danger">*</span>
                  </label>
                  <multiselect
                    v-model="form.industry_type"
                    :options="industry_typeOptions"
                    placeholder="Select Industry Type"
                  ></multiselect>
                </div>
              </div>
              <div class="form-group col-12 col-sm-6">
                <label for="pan_card" class="mt-2">
                  Pan Card
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.pan_card"
                  type="text"
                  class="form-control border"
                  id="pan_card"
                  placeholder="Enter Pan Number"
                />
              </div>
              <!-- <div class="form-group col-12 col-sm-6">
                <label for="adhar_card" class="mt-2">
                  Adhar Card
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.adhar_card"
                  type="text"
                  class="form-control border"
                  id="adhar_card"
                  placeholder="Enter Adhar Number"
                />
              </div> -->
              <div class="form-group col-12 col-sm-6">
                <label for="pan_card" class="mt-2">
                  Number Of Employees
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.employee_count_range"
                  type="text"
                  class="form-control border"
                  id="pan_card"
                  placeholder="Enter Number Of Employees"
                />
              </div>
              <div class="form-group col-12 col-sm-6">
                <label for="gst_no" class="mt-2">GST Number</label>
                <input
                  v-model="form.gst_no"
                  type="text"
                  class="form-control border"
                  id="gst_no"
                  placeholder="Enter GST Number"
                />
              </div>

              <div class="form-group col-12 col-sm-6">
                <label for="cin_no" class="mt-2">CIN Number</label>
                <input
                  v-model="form.cin_no"
                  type="text"
                  class="form-control border"
                  id="cin_no"
                  placeholder="Enter CIN Number"
                />
              </div>
              <div class="form-group col-12 col-sm-6">
                <div class="form-check">
                  <input
                    v-model="form.pf_enable"
                    type="checkbox"
                    class="form-check-input"
                    id="pf_enable"
                  />
                  <label class="form-check-label" for="pf_enable">PF Enabled?</label>
                </div>
              </div>
              <div class="form-group col-12 col-sm-6">
                <div class="form-check">
                  <input
                    v-model="form.esic_enable"
                    type="checkbox"
                    class="form-check-input"
                    id="esic_enable"
                  />
                  <label class="form-check-label" for="esic_enable">ESCI Enabled?</label>
                </div>
              </div>
            </div>

            <div class="w-100 d-flex justify-content-center align-items-center">
              <button
                v-if="formPage == 2"
                @click="validateFormPage2"
                type="button"
                class="btn-submit mt-4"
              >
                Next
              </button>
            </div>
          </form>
          <!-- /////////////////////////////////////////////////////////////////////// -->
          <form v-if="formPage == 3" v-auto-animate class="form-container">
            <div class="d-flex justify-content-center">
              <div class="ps-3">
                <i @click="formPage = 2" class="bi bi-arrow-left icon-font-2 pointer"></i>
              </div>
              <div class="w-100 pe-3">
                <h4 class="text-center form-title">Update Contact</h4>
              </div>
            </div>

            <div class="row source-400">
              <div class="form-group col-12 col-md-6">
                <label for="contact_person.name" class="mt-2">
                  Contact Name
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.contact_person.name"
                  type="text"
                  class="form-control border"
                  id="contact_person.name"
                  placeholder="Enter Contact Name"
                />
                <label for="contact_person.contact_no" class="mt-2">
                  Contact Number
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model.number="form.contact_person.contact_no"
                  type="number"
                  class="form-control border"
                  id="contact_person.contact_no"
                  placeholder="Enter Contact Number"
                />
              </div>
              <div class="form-group col-12 col-md-6">
                <label for="contact_person.email" class="mt-2">
                  Contact Email
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.contact_person.email"
                  type="email"
                  class="form-control border"
                  id="contact_person.email"
                  placeholder="Enter Contact Email "
                />
                <label for="contact_person.designation" class="mt-2">
                  Contact Designation
                  <span class="text-danger">*</span>
                </label>
                <input
                  v-model="form.contact_person.designation"
                  type="text"
                  class="form-control border"
                  id="contact_person.designation"
                  placeholder="Enter Pan Number"
                />
              </div>
            </div>

            <div class="w-100 d-flex justify-content-center align-items-center">
              <button
                v-if="formPage == 3"
                @click="handleUpadateClient"
                type="button"
                class="btn-submit mt-4"
              >
                Update Client
              </button>
            </div>
          </form>
        </div>
      </div>
      <div v-if="UpdateDocuments == true" v-auto-animate class="h-100 overflow-y-auto">
        <div class="p-4">
          <div class="form-document rounded">
            <div class="row mb-4">
              <div class="form-group col-12 col-md-6">
                <div class="">
                  <label for="incorporation_type" class="">Select Document Type</label>
                  <multiselect
                    class="text-capitalize"
                    v-model="form.document_type"
                    :options="documentOptions"
                    placeholder="Select Document "
                    :use-teleport="true"
                    :disabled="isUploadingDocument"
                  ></multiselect>
                </div>
              </div>
              <div class="form-group col-12 col-md-6 d-flex justify-content-end">
                <div class="d-flex gap-4 w-100">
                  <div class="d-flex align-items-end w-100">
                    <label for="formFile" class=""></label>
                    <input
                      class="form-control"
                      accept="image/png, image/jpeg, application/pdf"
                      type="file"
                      id="file"
                      ref="file"
                      v-on:change="handleFile()"
                      :disabled="isUploadingDocument"
                    />
                  </div>
                  <div class="d-flex align-items-end">
                    <button
                      @click="uploadFile"
                      type="button"
                      class="btn btn-dark btn-sm"
                      :disabled="isUploadingDocument"
                    >
                      <span v-if="isUploadingDocument">
                        <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                        <span>Uploading…</span>
                      </span>
                      <span v-else>Add</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="isUploadingDocument" class="mb-3" role="status" aria-live="polite">
              <div class="d-flex justify-content-between small mb-1">
                <span>Uploading…</span>
                <span>{{ uploadProgress }}%</span>
              </div>
              <div class="progress" role="progressbar" :aria-valuenow="uploadProgress" aria-valuemin="0" aria-valuemax="100">
                <div class="progress-bar progress-bar-striped progress-bar-animated" :style="{ width: `${Math.max(uploadProgress, 5)}%` }"></div>
              </div>
            </div>
            <div class="">
              <div
                class="d-flex justify-content-around capitalize source-600 animate rounded py-1 pointer px-4 mb-2"
                v-if="client.adhar_proof == true"
              >
                <div>adhar proof</div>
                <div class="d-flex gap-2">
                  <button
                    @click="viewClientDocument('adhar_proof_url')"
                    type="button"
                    class="btn btn-outline-primary btn-sm"
                  >
                    View
                  </button>
                  <button
                    @click="handleDeleteDocument(client.adhar_proof_url_id, 'adhar')"
                    type="button"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="Boolean(deletingDocumentType)"
                  >
                    <span v-if="deletingDocumentType === 'adhar'" role="status" aria-live="polite">
                      <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                      Deleting…
                    </span>
                    <span v-else>Delete</span>
                  </button>
                </div>
              </div>
              <div
                class="d-flex justify-content-around capitalize source-600 animate rounded py-1 pointer px-4 mb-2"
                v-if="client.pan_proof == true"
              >
                <div>pan proof</div>
                <div class="d-flex gap-2">
                  <button
                    @click="viewClientDocument('pan_proof_url')"
                    type="button"
                    class="btn btn-outline-primary btn-sm"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    @click="handleDeleteDocument(client.pan_proof_url_id, 'pan')"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="Boolean(deletingDocumentType)"
                  >
                    <span v-if="deletingDocumentType === 'pan'" role="status" aria-live="polite">
                      <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                      Deleting…
                    </span>
                    <span v-else>Delete</span>
                  </button>
                </div>
              </div>
              <div
                class="d-flex justify-content-around capitalize source-600 animate rounded py-1 pointer px-4 mb-2"
                v-if="client.cin_proof == true"
              >
                <div>cin proof</div>
                <div class="d-flex gap-2">
                  <button
                    @click="viewClientDocument('cin_proof_url')"
                    type="button"
                    class="btn btn-outline-primary btn-sm"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    @click="handleDeleteDocument(client.cin_proof_url_id, 'cin')"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="Boolean(deletingDocumentType)"
                  >
                    <span v-if="deletingDocumentType === 'cin'" role="status" aria-live="polite">
                      <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                      Deleting…
                    </span>
                    <span v-else>Delete</span>
                  </button>
                </div>
              </div>
              <div
                class="d-flex justify-content-around capitalize source-600 animate rounded py-1 pointer px-4 mb-2"
                v-if="client.gst_proof == true"
              >
                <div>gst proof</div>
                <div class="d-flex gap-2">
                  <button
                    @click="viewClientDocument('gst_proof_url')"
                    type="button"
                    class="btn btn-outline-primary btn-sm"
                  >
                    View
                  </button>
                  <button
                    type="button"
                    @click="handleDeleteDocument(client.gst_proof_url_id, 'gst')"
                    class="btn btn-outline-danger btn-sm"
                    :disabled="Boolean(deletingDocumentType)"
                  >
                    <span v-if="deletingDocumentType === 'gst'" role="status" aria-live="polite">
                      <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>
                      Deleting…
                    </span>
                    <span v-else>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import axiosClient from '../../axiosClient';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.css';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import UpdateDocuments from './UpdateDocuments.vue';

export default {
  name: 'SignUp',
  components: {
    Multiselect,
  },
  props: {
    clientId: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      formPage: 1,
      isLoading: false,
      isUploadingDocument: false,
      isSavingDocument: false,
      deletingDocumentType: '',
      isSavingAudience: false,
      uploadProgress: 0,
      file: null,
      isAdmin: false,
      UpdateDocuments: false,
      client: '',
      form: {
        user_id: '',
        name: '',
        establishment_name: '',
        email: '',
        whatsapp_no: '',
        password: '',
        address: '',
        pf_enable: true,
        esic_enable: true,
        pan_card: '',
        adhar_card: '',
        gst_no: '',
        cin_no: '',
        team: '',
        city: '',
        state: '',
        country: '',
        pin_code: '',
        department: '',
        roleType: '',
        notificationDepartment: '',
        notificationRole: '',
        industry_type: '',
        employee_count_range: '',
        incorporation_type: '',
        document_type: '',
        doc_url: '',
        contact_person: {
          name: '',
          email: '',
          contact_no: '',
          designation: '',
        },
      },
      selected_roleType: '',
      selected_team: '',
      selected_department: '',
      departments: [],
      roles: [],
      teams: [],
      /*  documentOptions: ['pan', 'adhar', 'gst', 'cin'], */
      documentOptions: [],
      industry_typeOptions: ['Factories', 'Restaurants', 'Hotels', 'IT Company'],
      incorporation_typeOptions: [
        'Proprietory Firm',
        'Partnership Firm',
        'LLP',
        'Private Limited',
        'Public Limited',
        'Local Bodies / Municipal Corporations',
        'State Govt. Controlled',
        'State Govt. Department',
        'Co-Operative Society',
        'Registered Society',
        'Firms Run by Trust',
      ],
      submitedDocuments: [
        { document_typ: 'pan', uploaded: false },
        { document_typ: 'adhar', uploaded: false },
        { document_typ: 'gst', uploaded: false },
        { document_typ: 'cin', uploaded: false },
      ],
    };
  },

  async created() {
    this.UpdateDocuments = this.$route.query.tab === 'documents';
    await this.getCurrent();
    try {
      const clientRes = await axiosClient.get(`/api/v1/client/get/${this.clientId}`);
      const clientData = clientRes.data?.data?.[0];
      if (!clientData) {
        throw new Error('The client record was not returned by the server.');
      }

      this.client = clientData;
      const contact = clientData.contact_person || {};
      this.form = {
        ...this.form,
        user_id: clientData.user_id || '',
        name: clientData.name ?? '',
        establishment_name: clientData.establishment_name ?? clientData.name ?? '',
        email: clientData.email ?? '',
        notificationDepartment: clientData.notificationDepartment?._id || clientData.notificationDepartment || '',
        notificationRole: clientData.notificationRole?._id || clientData.notificationRole || '',
        whatsapp_no: clientData.whatsapp_no ?? '',
        address: clientData.address ?? '',
        city: clientData.city ?? '',
        state: clientData.state ?? '',
        country: clientData.country ?? '',
        pin_code: clientData.pin_code ?? '',
        pan_card: clientData.pan_card ?? '',
        adhar_card: clientData.adhar_card ?? '',
        gst_no: clientData.gst_no ?? '',
        cin_no: clientData.cin_no ?? '',
        pf_enable: clientData.pf_enable ?? true,
        esic_enable: clientData.esic_enable ?? true,
        industry_type: clientData.industry_type ?? '',
        employee_count_range: clientData.employee_count_range ?? '',
        incorporation_type: clientData.incorporation_type ?? '',
        contact_person: {
          name: contact.name ?? '',
          email: contact.email ?? '',
          contact_no: contact.contact_no ?? '',
          designation: contact.designation ?? '',
        },
      };

      // Older client records may keep address/contact details on the linked user.
      if (clientData.user_id) {
        try {
          const userRes = await axiosClient.get(`/api/v1/user/get/${clientData.user_id}`);
          const userData = userRes.data?.data?.[0];
          if (userData) {
            this.form.email = this.form.email || userData.email || '';
            this.form.whatsapp_no = this.form.whatsapp_no || userData.whatsapp_no || '';
            this.form.address = this.form.address || userData.address || '';
            this.form.city = this.form.city || userData.city || '';
            this.form.state = this.form.state || userData.state || '';
            this.form.country = this.form.country || userData.country || '';
            this.form.pin_code = this.form.pin_code || userData.pin_code || '';
          }
        } catch (err) {
          console.warn('Linked user details could not be loaded:', err.message);
        }
      }
    } catch (err) {
      console.error('Unable to load client for editing:', err.message);
      toast.error(err.response?.data?.message || 'Unable to load client information. Please try again.', {
        autoClose: 2500,
      });
      return;
    }

    try {
      const departments = await axiosClient.get(`/api/v1/department/getall`);
      this.departments = departments.data.data;

      const roles = await axiosClient.get(`/api/v1/role/getall`);
      this.roles = roles.data.data;

      const teams = await axiosClient.get(`/api/v1/team/getall`);
      this.teams = teams.data.data;

      if (this.client.adhar_proof == false) this.documentOptions.push('adhar');
      if (this.client.gst_proof == false) this.documentOptions.push('gst');
      if (this.client.pan_proof == false) this.documentOptions.push('pan');
      if (this.client.cin_proof == false) this.documentOptions.push('cin');
    } catch (err) {
      console.warn('Client detail lookup lists could not be loaded:', err.message);
    }
  },

  mounted() {
    gsap.registerPlugin(ScrollTrigger);
    gsap.from('.form-container', {
      opacity: 0,
      y: 50,
      duration: 0.5,
      scrollTrigger: {
        trigger: '.form-container',
        delay: 0.5,
        start: 'top center',
        toggleActions: 'play none none reverse',
      },
    });
  },

  methods: {
    backToClients() {
      this.$router.push('/manage/clients');
    },

    viewClientDocument(documentField) {
      const clientId = this.client._id || this.clientId;
      const route = this.$router.resolve(`/view/document/${clientId}/${documentField}`);
      window.open(route.href, '_blank', 'noopener,noreferrer');
    },

    async saveNotificationAudience() {
      if (!this.isAdmin || this.isSavingAudience) return;
      this.isSavingAudience = true;
      try {
        const response = await axiosClient.put(`/api/v1/client/update/audience/${this.clientId}`, {
          notificationDepartment: this.form.notificationDepartment || '',
          notificationRole: this.form.notificationRole || '',
        });
        this.client = response.data.data || this.client;
        toast.success('Notification audience saved', { autoClose: 1500 });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to save notification audience', { autoClose: 2000 });
      } finally {
        this.isSavingAudience = false;
      }
    },

    async handleDeleteDocument(document_proof_url, document_type) {
      if (this.deletingDocumentType) return;
      const clientId = this.client.user_id || this.client._id || this.clientId;
      this.deletingDocumentType = document_type;
      try {
        await axiosClient.delete(
          `/api/v1/document/delete/${clientId}/${document_proof_url}/${document_type}`
        );
        this.client = {
          ...this.client,
          [`${document_type}_proof`]: false,
          [`${document_type}_proof_url`]: null,
          [`${document_type}_proof_url_id`]: null,
        };
        this.submitedDocuments = this.submitedDocuments.map((document) =>
          document.document_typ === document_type
            ? { ...document, uploaded: false }
            : document
        );
        if (!this.documentOptions.includes(document_type)) this.documentOptions.push(document_type);
        toast.success('Document deleted successfully', {
          autoClose: 1500,
        });
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to delete document', {
          autoClose: 1500,
        });
      } finally {
        this.deletingDocumentType = '';
      }
    },

    handleUpdateDocuments(e) {
      this.UpdateDocuments = Boolean(e);
      const query = { ...this.$route.query };
      if (this.UpdateDocuments) query.tab = 'documents';
      else delete query.tab;
      this.$router.replace({ path: this.$route.path, query });
    },

    async uploadFile() {
      if (this.isUploadingDocument) return;
      if (this.form.document_type == '') {
        toast.error(`Please select document type`, {
          autoClose: 1500,
        });
        return;
      }
      if (this.file == undefined) {
        toast.error(`Please select file`, {
          autoClose: 1500,
        });
        return;
      }

      const formData = new FormData();
      formData.append('file', this.file);
      const clientId = this.client.user_id || this.client._id || this.clientId;
      const uploadedType = this.form.document_type;

      this.isUploadingDocument = true;
      this.isSavingDocument = false;
      this.uploadProgress = 0;
      try {
        const documentRes = await axiosClient.post(
          `/api/v1/document/upload/${uploadedType}/${clientId}`,
          formData,
          {
            onUploadProgress: (event) => {
              if (event.total) {
                this.uploadProgress = Math.min(100, Math.round((event.loaded * 100) / event.total));
              }
            },
          }
        );
        this.uploadProgress = 100;
        this.isSavingDocument = true;
        this.form.document_url = documentRes.data.location.Location;
        this.form.document_url_id = documentRes.data.file_id;
        const clientUpdateRes = await axiosClient.put(
          `/api/v1/client/update/document/${this.client._id || clientId}`,
          this.form
        );
        this.client = clientUpdateRes.data?.data || {
          ...this.client,
          [`${uploadedType}_proof`]: true,
          [`${uploadedType}_proof_url`]: this.form.document_url,
          [`${uploadedType}_proof_url_id`]: this.form.document_url_id,
        };

        toast.success(`File uploaded successfully`, {
          autoClose: 1500,
        });

        for (let i = 0; i < this.submitedDocuments.length; i++) {
          if (this.submitedDocuments[i].document_typ == uploadedType) {
            this.submitedDocuments[i].uploaded = true;
          }
        }
        this.documentOptions = this.documentOptions.filter(
          (option) => option != uploadedType
        );
        this.documentUploaded = true;
        this.file = null;
        this.form.document_type = '';
        if (this.$refs.file) this.$refs.file.value = '';
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to upload document', {
          autoClose: 2000,
        });
      } finally {
        this.isUploadingDocument = false;
        this.isSavingDocument = false;
        this.uploadProgress = 0;
      }
    },

    handleFile() {
      this.file = this.$refs.file.files[0];

    },

    async validatePinCode() {
      /* if (this.form.pin_code.length >= 6) {
        try {
          const res = await axiosClient.get(`https://dev.apiman.in/pincode/${this.form.pin_code}`);

          if (res.data[0]) {
            // this.form.city = res.data[0].PostOffice[0].name;
            this.form.state = res.data.PostOffice[0].State;
            this.form.country = res.data.PostOffice[0].Country;
          }
        } catch (err) {

        }
      } */
    },

    async handleUpadateClient() {

      if (this.validateFormPage3() == false) {
        return;
      }

      this.isLoading = true;

      try {
        const updateData = { ...this.form };
        if (this.isAdmin) {
          updateData.email = this.form.email.trim().toLowerCase();
        } else {
          delete updateData.email;
        }
        const res = await axiosClient.put(`/api/v1/client/update/${this.clientId}`, updateData);


        if (res) {
          toast.success(`Client Updated Successfully`, {
            autoClose: 1500,
          });
        }

        setTimeout(() => {
          this.$router.push(`/manage/clients`);
        }, 2000);
      } catch (err) {

        if (err.response?.status == 409) {
          toast.error(err.response?.data?.message || `User Already Exist`, {
            autoClose: 1500,
          });
        } else {
          toast.error(err.response?.data?.message || `Something Went Wrong`, {
            autoClose: 1500,
          });
        }
      }

      this.isLoading = false;
    },

    validateFormPage1() {

      if (this.isAdmin && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.form.email.trim())) {
        toast.info(`Enter a valid Company Email`, { autoClose: 1000 });
        return false;
      }
      if (this.form.name == '') {
        toast.info(`Enter Name`, { autoClose: 1000 });
        return false;
      }
      if (this.form.whatsapp_no == '') {
        toast.info(`Enter Number`, { autoClose: 1000 });
        return false;
      }

      if (this.form.whatsapp_no.length < 10) {
        toast.info(`Enter valid Whatsapp Number`, { autoClose: 1000 });
        return false;
      }

      if (this.form.pin_code == '') {
        toast.info(`Enter Pin Code`, { autoClose: 1000 });
        return false;
      }
      if (this.form.city == '') {
        toast.info(`Enter city`, { autoClose: 1000 });
        return false;
      }
      if (this.form.state == '') {
        toast.info(`Enter state`, { autoClose: 1000 });
        return false;
      }
      if (this.form.country == '') {
        toast.info(`Enter country`, { autoClose: 1000 });
        return false;
      }
      if (this.form.address == '' || this.form.address.length < 10) {
        toast.info(`Enter address properly`, { autoClose: 1000 });
        return false;
      }

      this.formPage = 2;
    },

    validateFormPage2() {


      if (!this.form.pan_card || this.form.pan_card.length < 10) {
        toast.info(`Enter Valid Pan Id`, { autoClose: 1000 });
        return;
      }

      /* if (!this.form.adhar_card || this.form.adhar_card.length < 12) {
        toast.info(`Enter Valid Aadhar Number`, { autoClose: 1000 });
        return;
      } */

      /* if (!this.form.cin_no || this.form.cin_no === '') {
        toast.info(`Enter CIN Number`, { autoClose: 1000 });
        return;
      }

      if (!this.form.gst_no || this.form.gst_no === '') {
        toast.info(`Enter GST Number`, { autoClose: 1000 });
        return;
      } */

      if (!this.form.incorporation_type || this.form.incorporation_type === '') {
        toast.info(`Enter Incorporation Type`, { autoClose: 1000 });
        return;
      }

      if (!this.form.industry_type || this.form.industry_type === '') {
        toast.info(`Enter Industry Type`, { autoClose: 1000 });
        return;
      }

      if (!this.form.contact_person) {
        this.form.contact_person = {
          name: '',
          email: '',
          contact_no: '',
          designation: '',
        };
      }

      if (this.client.contact_person) {
        this.form.contact_person.name = this.client.contact_person.name;
        this.form.contact_person.email = this.client.contact_person.email;
        this.form.contact_person.contact_no = this.client.contact_person.contact_no;
        this.form.contact_person.designation = this.client.contact_person.designation;
      }


      this.formPage = 3;

    },

    validateFormPage3() {

      if (this.form.contact_person.name == '') {
        toast.info(`Enter Contact Person Name`, { autoClose: 1000 });
        return false;
      }
      if (this.form.contact_person.email == '') {
        toast.info(`Enter Contact Person Email`, { autoClose: 1000 });
        return false;
      }
      let re =
        /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
      if (!re.test(this.form.contact_person.email)) {
        toast.info(`Enter Valid Contact Person Email`, { autoClose: 1000 });
        return false;
      }
      if (this.form.contact_person.contact_no == '') {
        toast.info(`Enter Contact Person Number`, { autoClose: 1000 });
        return false;
      }
      if (this.form.contact_person.designation == '') {
        toast.info(`Enter Contact Person Designation`, { autoClose: 1000 });
        return false;
      }

      return true;
    },

    nameWithLang({ name }) {

      return `${name} `;
    },

    async getCurrent() {
      try {
        const token = await axiosClient.get(`api/v1/user/getCurrent/`);
        if (!token?.data?.user) {
          this.$router.push('/login');
          return;
        }
        const role = token.data.user.roleType?.name;
        this.isAdmin = ['admin', 'super_admin'].includes(role);
        this.user_id = token.data.user._id;
      } catch (err) {

        this.$router.push('/login');
      }
    },
  },
};
</script>
