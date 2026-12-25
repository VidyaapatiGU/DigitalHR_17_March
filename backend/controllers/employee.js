const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

const dotenv = require("dotenv").config();
const { validationResult, matchedData } = require("express-validator");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Client = require("../models/Client");
const Employee = require("../models/Employee");
const Role = require("../models/Role");
const logger = require("../config/logger.js");

const secret = process.env.ACCESS_TOKEN_SECERT;
const defaultPassword = process.env.DEFAULT_PASSWORD;

const getRoleName = (user) =>
  String(user?.roleType?.name || user?.role || "").trim().toLowerCase();

const isAdminUser = (user) => ["admin", "super_admin"].includes(getRoleName(user));

const getActiveClientByReference = async (reference) => {
  if (!reference) return null;
  const referenceId = String(reference);
  const conditions = [{ user_id: referenceId }];
  if (mongoose.Types.ObjectId.isValid(referenceId)) conditions.push({ _id: referenceId });

  return Client.findOne({
    $or: conditions,
    active: { $ne: false },
    deletedAt: null,
  }).select("_id user_id").lean();
};

const getClientReferenceIds = (client) =>
  [client?._id, client?.user_id].filter(Boolean).map((reference) => String(reference));

const canReadEmployee = async (user, employee) => {
  if (!user || !employee) return false;
  if (isAdminUser(user)) return true;
  if (user.active === false || user.approved === false) return false;

  const userId = String(user._id || "");
  const roleName = getRoleName(user);
  if (roleName === "employee") {
    return String(employee._id) === userId || String(employee.user_id || "") === userId;
  }

  const client = roleName === "client"
    ? await getActiveClientByReference(user._id)
    : user.client_id
      ? await getActiveClientByReference(user.client_id)
      : null;
  if (!client) return false;

  const clientIds = new Set(getClientReferenceIds(client));
  const employeeClientIds = [employee.client_id, employee.client_user_id, employee.user_id]
    .filter(Boolean)
    .map((reference) => String(reference));
  return employeeClientIds.some((reference) => clientIds.has(reference));
};

const sanitizeEmployee = (employee) => {
  if (!employee) return employee;
  const safeEmployee = employee.toObject ? employee.toObject() : { ...employee };
  delete safeEmployee.password;
  return safeEmployee;
};

//@desc Test Employee API
//@route GET /api/v1/employee
//@access Private: Needs Login
const testEmployeeAPI = async (req, res) => {
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const user = req.user;

  if (user) {
    logger.info(
      `${ip}: API /api/v1/employee | User:  ${user.name}| responnded with "Employee API Test Successfully" `
    );
    return res.status(200).send("Employee API Test Successfully");
  } else {
    logger.error(
      `${ip}: API /api/v1/employee | User: ${user.name} | responnded with Employee is not Autherized `
    );
    return res.status(401).send({ message: "Employee is not Autherized" });
  }
};

//@desc Create New Employee
//@route POST /api/v1/employee/add
//@access Private: Needs Login
const createEmployee = async (req, res) => {
  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const user = req.user;
  const data = matchedData(req);

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/add | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (!user) {
    logger.error(
      `${ip}: API /api/v1/user/add | User: ${user.name} | responnded with Employee is not Autherized `
    );
    return res.status(401).send({ message: "User is not Autherized" });
  }

  try {
    /* const existingUser = await User.findOne({ adhar_card: data.adhar_card });
    if (existingUser) {
      logger.error(
        `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Employee already registered! for email: ${data.email}`
      );
      return res.status(409).json({ message: "User already registered!" });
    } */

    /* var existingEmployee = await Employee.findOne({ email: data.email });
    if (existingEmployee) {
      logger.error(
        `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Employee already registered! for user: ${data.email}`
      );
      return res.status(409).json({ message: "Employee already registered!" });
    } */

    /* var existingEmployee = await Employee.findOne({
      adhar_card: data.adhar_card,
    });
    if (existingEmployee) {
      logger.error(
        `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Employee already registered! for user: ${data.email}`
      );
      return res.status(409).json({ message: "Employee already registered!" });
    } */

    const existingClient = await Client.findOne({
      _id: data.client_user_id,
    });

    if (!existingClient) {
      return res.status(400).json({ message: "Client not found for employee" });
    }

    const duplicateEmployee = await Employee.findOne({
      $or: [
        { email: data.email },
        { adhar_card: Number(data.adhar_card) },
      ],
    }).select("_id");
    if (duplicateEmployee) {
      return res.status(409).json({ message: "An employee with this email or Aadhaar number already exists" });
    }

    let lastCount = 0;

    if (existingClient) {
    const latestEmployee = await Employee.findOne({
      client_user_id: data.client_user_id,
      active: true,
    }).sort({ last_emp_no: -1 });

      lastCount = latestEmployee ? latestEmployee.last_emp_no : 0;
      console.log("lastCount", lastCount);
      console.log("existingClient", existingClient.name.slice(0, 4));
    }
    let parts = existingClient.name.split(" ");
    let cunstructedEmpNo = parts[0] + `${lastCount + 1}`;

    const formattedClientNo = (lastCount + 1).toString().padStart(3, "0");
    let conEmpCode =
      existingClient.client_code.toString() + formattedClientNo.toString();

    const salt = await bcrypt.genSalt(10);
    let securedPass = "";
    if (data.password) {
      securedPass = await bcrypt.hash(data.password, salt);
    } else {
      securedPass = await bcrypt.hash("123456789", salt);
    }

    /* const newUser = await User.create({
      name: data.name,
      email: data.email,
      password: securedPass,
      whatsapp_no: data.whatsapp_no,
      city: data.city,
      adhar_card: data.adhar_card,
      address: data.address,
      country: data.country,
      state: data.state,
      pin_code: data.pin_code,
      team: data.team,
      roleType: data.roleType,
      department: data.department,
    }); */

    const newEmployee = await Employee.create({
      user_id: user._id,
      client_id: existingClient._id || data.client_id,
      client_user_id: data.client_user_id,
      emp_no: conEmpCode,
      username: cunstructedEmpNo,
      last_emp_no: lastCount + 1,
      password: securedPass,

      name: data.name,
      fatherHusband_name: data.fatherHusband_name,
      gender: data.gender,
      email: data.email,
      whatsapp_no: data.whatsapp_no,
      designation: data.designation,

      date_of_joining: data.date_of_joining,

      address: data.address,
      city: data.city,
      country: data.country,
      state: data.state,
      pin_code: data.pin_code,
      adhar_card: data.adhar_card,
      gross: data.gross,
      uan_no: data.uan_no,
      pf_no: data.pf_no,
      esic_no: data.esic_no,
      bank_name: data.bank_name,
      bank_ac_no: data.bank_ac_no,
      bank_ifsc: data.bank_ifsc,
      ip_number: data.ip_number,

      pf_basic: data.pf_basic,
      basic: data.basic,
      da: data.da,
      hra: data.hra,
      food_allow: data.food_allow,
      conveyance: data.conveyance,
      epf: data.epf,
      esic: data.esic ?? data.e_esic ?? 0,
      lwf: data.lwf || false,
      esi: data.esi || false,
      e_epf: data.e_epf,
      e_esic: data.e_esic ?? data.esic ?? 0,
      weeklyOff: data.weeklyOff || [],
    });

    logger.info(
      `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Success`
    );
    const employeeResponse = newEmployee.toObject();
    delete employeeResponse.password;
    return res.status(201).json(employeeResponse);
  } catch (err) {
    logger.error(
      `${ip}: API /api/v1/employee/add | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    console.log(err);
    return res.status(500).json({ error: "Error", message: err.message });
  }
};

//@desc Create New Employee
//@route POST /api/v1/employee/add
//@access Private: Needs Login
const createEmployeesByExcel = async (req, res) => {
  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const user = req.user;
  const data = matchedData(req);

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/add | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (!user) {
    logger.error(
      `${ip}: API /api/v1/user/add | User: ${user.name} | responnded with Employee is not Autherized `
    );
    return res.status(401).send({ message: "User is not Autherized" });
  }

  let existingUsers = [];
  let newUsers = [];
  let Errors = [];
  let lastCount = 0;

  const roleName = getRoleName(user);
  const isAdmin = isAdminUser(user);
  const isClientOwner = roleName === "client" || Boolean(user.industry_type);

  // Client accounts always import into their own workspace, regardless of
  // any client identifier sent by the browser. Admins can target a client.
  let existingClient = null;
  if (isClientOwner) {
    existingClient = await Client.findOne({ _id: user._id, active: { $ne: false }, deletedAt: null });
  } else if (isAdmin) {
    const clientReference = data.client_user_id || data.client_id;
    if (clientReference) {
      existingClient = await Client.findOne({ _id: clientReference, active: { $ne: false }, deletedAt: null });
    }
  } else {
    return res.status(403).json({ message: "Only administrators or the client owner can upload employees" });
  }
  if (!existingClient) {
    logger.error(
      `${ip}: API /api/v1/employee/add/employees/excel | User: ${
        user?.name || "Guest"
      } | Responded with Client Not Found`
    );
    return res.status(400).json({ message: "Client not found for upload" });
  }

  // Ensure client_user_id is set consistently
  data.client_user_id = existingClient._id;

  const latestEmployee = await Employee.findOne({
    client_user_id: data.client_user_id,
    active: true,
  }).sort({ last_emp_no: -1 });
  lastCount = latestEmployee ? latestEmployee.last_emp_no : 0;
  // If all employees were deleted, restart numbering
  if (!latestEmployee) {
    lastCount = 0;
  }

  for (let i in data.employeeData) {
    const employeeRow = data.employeeData[i];
    const existingUser = await User.findOne({
      $or: [
        { email: employeeRow.email },
        { adhar_card: employeeRow.adhar_card },
      ],
    }).select("_id");

    const existingEmployee = await Employee.findOne({
      $or: [
        { email: employeeRow.email },
        { adhar_card: employeeRow.adhar_card },
      ],
    }).select("_id");

    if (existingUser || existingEmployee) {
      logger.error(
        `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Employee already registered! for email: ${data.email}`
      );
      existingUsers.push(data.employeeData[i]);
    } else {
      try {
        const ownerId = user?.industry_type ? user._id : existingClient._id;
        const salt = await bcrypt.genSalt(10);
        let securedPass = "";
        if (data.employeeData[i].password) {
          securedPass = await bcrypt.hash(
            data.employeeData[i].password.toString(),
            salt
          );
        } else {
          securedPass = await bcrypt.hash("123456789", salt);
        }
        let parts = existingClient.name.split(" ");
        let cunstructedEmpNo = parts[0] + `${lastCount + 1}`;

        const formattedClientNo = (lastCount + 1).toString().padStart(3, "0");
        let conEmpCode =
          existingClient.client_code.toString() + formattedClientNo.toString();

        lastCount = lastCount + 1;

        const newEmployee = await Employee.create({
          user_id: ownerId,
          client_id: existingClient._id || data.client_id,
          client_user_id: data.client_user_id,
          emp_no: conEmpCode,
          username: cunstructedEmpNo,
          password: securedPass,
          last_emp_no: lastCount,
          name: data.employeeData[i].name,

          fatherHusband_name: data.employeeData[i].fatherHusband_name || "",
          gender: data.employeeData[i].gender || "Other",
          email: data.employeeData[i].email,
          whatsapp_no: data.employeeData[i].whatsapp_no,
          city: data.employeeData[i].city,
          designation: data.employeeData[i].designation,

          date_of_joining: data.employeeData[i].date_of_joining,
          address: data.employeeData[i].address,
          country: data.employeeData[i].country,
          state: data.employeeData[i].state,
          pin_code: data.employeeData[i].pin_code,

          adhar_card: data.employeeData[i].adhar_card,
          uan_no: data.employeeData[i].uan_no || "",
          pf_no: data.employeeData[i].pf_no || "",
          esic_no: data.employeeData[i].esic_no || "",
          bank_name: data.employeeData[i].bank_name || "",
          bank_ac_no: data.employeeData[i].bank_ac_no || "",
          bank_ifsc: data.employeeData[i].bank_ifsc || "",
          pf_basic: data.employeeData[i].pf_basic || "",
          gross: data.employeeData[i].gross || "",
          basic: data.employeeData[i].basic || "",
          da: data.employeeData[i].da || "",
          hra: data.employeeData[i].hra || "",
          food_allow: data.employeeData[i].food_allow || 0,
          conveyance: data.employeeData[i].conveyance || 0,
          epf: data.employeeData[i].epf || "",
          esic:
            data.employeeData[i].esic ??
            data.employeeData[i].e_esic ??
            "",
          ip_number: (() => {
            const ip = data.employeeData[i].ip_number;
            if (ip && /^\d{10}$/.test(String(ip).trim())) return String(ip).trim();
            const esic = data.employeeData[i].esic_no;
            if (esic && /^\d{10}$/.test(String(esic).trim())) return String(esic).trim();
            return undefined;
          })(),
          lwf: data.employeeData[i].lwf || false,
          esi: data.employeeData[i].esi || false,
          e_epf: data.employeeData[i].e_epf || "",
          e_esic:
            data.employeeData[i].e_esic ??
            data.employeeData[i].esic ??
            "",
        });

        newUsers.push({
          _id: newEmployee._id,
          name: newEmployee.name,
          email: newEmployee.email,
          emp_no: newEmployee.emp_no,
          username: newEmployee.username,
          designation: newEmployee.designation,
          adhar_card: newEmployee.adhar_card,
        });

        logger.info(
          `${ip}: API /api/v1/employee/add | User: ${user.name} | Responded with Success`
        );
      } catch (err) {
        logger.error(
          `${ip}: API /api/v1/employee/add | User: ${
            user?.name || "Guest"
          } | Responded with Error`
        );
        console.log(err);
        Errors.push(err.message);
      }
    }
  }
  return res.status(201).json({ existingUsers, newUsers, Errors });
};

//@desc Update Newly Created Employee
//@route POST /api/v1/employee/update/created
//@access Private: Needs Login
const updateCreatedEmployee = async (req, res) => {
  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const user = req.user;
  const data = matchedData(req);

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/add | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (!user) {
    logger.error(
      `${ip}: API /api/v1/user/add | User: ${user.name} | responnded with Employee is not Autherized `
    );
    return res.status(401).send({ message: "User is not Autherized" });
  }

  try {
    const newUser = await User.findOneAndUpdate(
      { _id: data.user_id },
      {
        name: data.name,

        password: data.password,
        whatsapp_no: data.whatsapp_no,
        city: data.city,
        address: data.address,
        country: data.country,
        state: data.state,
        pin_code: data.pin_code,
        team: data.team,
        roleType: data.roleType,
        department: data.department,
        weeklyOff: data.weeklyOff,
      },
      { returnDocument: "after" }
    );

    const newEmployee = await Employee.findOneAndUpdate(
      { user_id: data.user_id },
      {
        name: data.name,
        email: data.email,
        whatsapp_no: data.whatsapp_no,
        city: data.city,
        designation: data.designation,

        date_of_joining: data.date_of_joining,
        address: data.address,
        country: data.country,
        state: data.state,
        pin_code: data.pin_code,
        esi: data.esi,
        lwf: data.lwf,
        weeklyOff: data.weeklyOff,
      },
      {
        returnDocument: "after",
      }
    );

    logger.info(
      `${ip}: API /api/v1/employee/add | User: ${newUser.name} | Responded with Success`
    );
    const userResponse = newUser?.toObject?.() || newUser;
    if (userResponse) delete userResponse.password;
    return res.status(201).json(userResponse);
  } catch (err) {
    logger.error(
      `${ip}: API /api/v1/employee/add | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    console.log(err);
    return res.status(500).json({ error: "Error", message: err.message });
  }
};
//@desc Add Client Details
//@route PUT /api/v1/client/add/details/:id
//@access Private: Needs Login
const AddClientDetails = async (req, res) => {
  const user = req.user;
  const id = req.params.id;
  const data = matchedData(req);

  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/client/add/details/:${id} | User: ${
        user?.name || "Guest"
      } | Responded with Validation Error`
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (!user) {
    logger.error(
      `${ip}: API /api/v1/client/add/details/:${id} | User: ${user.name} | responnded with Client is not Autherized `
    );
    return res.status(401).send({ message: "User is not Autherized" });
  }

  try {
    const client = await Client.findOneAndUpdate(
      { user_id: id },
      {
        pan_card: data.pan_card,
        adhar_card: data.adhar_card,
        gst_no: data.gst_no,
        cin_no: data.cin_no,
        industry_type: data.industry_type,
        employee_count_range: data.employee_count_range,
        incorporation_type: data.incorporation_type,
        contact_person: {
          name: data.contact_person.name,
          email: data.contact_person.email,
          contact_no: data.contact_person.contact_no,
          designation: data.contact_person.designation,
        },
      },
      {
        returnDocument: "after",
      }
    );

    if (!client) {
      logger.error(
        `${ip}: API /api/v1/client/add/details/:${id} | User: ${user.name} | Responded with Client Not Found `
      );
      return res.status(404).json({ message: "Client Not Found" });
    }

    logger.info(
      `${ip}: API /api/v1/client/add/details/:${id} | User: ${user.name} | Responded with Success`
    );
    return res.status(200).json(client);
  } catch (err) {
    logger.error(
      `${ip}: API /api/v1/client/add/details/:${id} | User: ${
        user?.name || "Guest"
      } | Responded with Error`
    );
    return res.status(500).json({ error: "Error", message: err.message });
  }
};

//@desc Get all Employees
//@route GET /api/v1/employees/client/:client_id
//@access Private: Needs Login
const getClientEmployees = async (req, res) => {
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const requestedClientId = String(req.params.client_id || "");
  const user = req.user;
  const roleName = getRoleName(user);

  try {
    if (!user) return res.status(401).json({ message: "User is not authorized" });

    let client;
    if (isAdminUser(user)) {
      client = await getActiveClientByReference(requestedClientId);
    } else {
      if (user.active === false || user.approved === false) {
        return res.status(403).json({ message: "This account cannot access employee data" });
      }
      const ownClientReference = roleName === "client" ? user._id : user.client_id;
      client = ownClientReference
        ? await getActiveClientByReference(ownClientReference)
        : null;

      if (!client) {
        return res.status(403).json({ message: "You are not linked to an active client" });
      }
      if (!getClientReferenceIds(client).includes(requestedClientId)) {
        return res.status(403).json({ message: "You can only view employees in your client workspace" });
      }
    }

    if (!client) return res.status(404).json({ message: "Client not found" });

    const clientIds = [client._id, client.user_id].filter(Boolean);
    const activeFilter = req.query.includeInactive === "true" ? {} : { active: true };
    const employees = await Employee.find({
      ...activeFilter,
      $or: [
        { client_id: { $in: clientIds } },
        { client_user_id: { $in: clientIds } },
        { user_id: { $in: clientIds } },
      ],
    }).select("-password");

    logger.info(
      `${ip}: API /api/v1/employees/client/${requestedClientId} | User: ${user.name} | returned ${employees.length} employee record(s)`
    );
    return res.status(200).json({
      data: employees,
      message: "Employees retrieved successfully",
    });
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employees/client/${requestedClientId} | User: ${user?.name || "Unknown"} | Error: ${error.message}`
    );
    return res.status(500).json({ message: "Something went wrong" });
  }
};


//@desc Get all Employees
//@route GET /api/v1/employee/getall
//@access Private: Needs Login
const getAllEmployees = async (req, res) => {
  const user = req.user;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  try {
    if (user && ["super_admin", "admin"].includes(user.roleType?.name)) {
      const activeClients = await Client.find(
        { active: { $ne: false }, deletedAt: null },
        { _id: 1, user_id: 1 }
      ).lean();
      const activeClientIds = [
        ...new Map(
          activeClients
            .flatMap((client) => [client._id, client.user_id].filter(Boolean))
            .map((id) => [String(id), id])
        ).values(),
      ];
      const employees = activeClientIds.length
        ? await Employee.find({
            active: true,
            $or: [
              { client_id: { $in: activeClientIds } },
              { client_user_id: { $in: activeClientIds } },
              { user_id: { $in: activeClientIds } },
            ],
          }).select("-password")
        : [];

      logger.info(
        `${ip}: API /api/v1/employee/getall | User: ${user.name} | responnded with Success `
      );
      return res
        .status(200)
        .json({ data: employees, message: "employees retrived successfully" });
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/getall | User: ${user.name} | responnded with Client is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/getall | User: ${user.name} | responnded with Error `
    );
    return res.status(500).json({ message: "Something went wrong" });
  }
};

//@desc Get Employee with id
//@route GET /api/v1/employee/get/:id
//@access Private: Needs Login
const getEmployee = async (req, res) => {
  const loggedin_user = req.user;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const { id } = req.params;

  try {
    if (loggedin_user) {
      let employee = await Employee.findOne({
        _id: id,
      }).select("-password");

      if (!employee || employee.length <= 0) {
        employee = await Employee.findOne({
          user_id: id,
        }).select("-password");
      }

      if (employee) {
        if (!(await canReadEmployee(loggedin_user, employee))) {
          return res.status(403).json({
            message: "You can only view employee records in your workspace",
          });
        }
        logger.info(
          `${ip}: API /api/v1/employee/get/:${id} | User: ${loggedin_user.name} | responnded with Success `
        );
        return await res.status(200).json({
          data: employee,
          message: "Employee retrived successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/get/:${id} | User: ${loggedin_user.name} | responnded Empty i.e. Employee was not found `
        );
        return await res.status(200).json({
          message: "Employee Not Found",
        });
      }
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/get/:${id} | User: ${loggedin_user.name} | responnded with Employee is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/get/:id | User: ${loggedin_user.name} | responnded with Error `
    );
    return res.status(500).json({ message: "Something went wrong" });
  }
};

//@desc Get Employee by email
//@route GET /api/v1/employee/get/by/email/:email
//@access Private: Needs Login
const getEmployeeByEmail = async (req, res) => {
  const loggedin_user = req.user;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;
  const { email } = req.params;

  try {
    if (loggedin_user) {
      let emp = await Employee.findOne({
        email,
      }).select("-password");

      if (emp) {
        if (!(await canReadEmployee(loggedin_user, emp))) {
          return res.status(403).json({
            message: "You can only view employee records in your workspace",
          });
        }
        logger.info(
          `${ip}: API /api/v1/employee/getbyemail/:${email} | User: ${loggedin_user.name} | responnded with Success `
        );
        return await res.status(200).json({
          data: emp,
          message: "Employee retrived successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/getbyemail/:${email} | User: ${loggedin_user.name} | responnded Empty i.e. Employee was not found `
        );
        return await res.status(200).json({
          message: "Employee Not Found",
        });
      }
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/getbyemail/:${email} | User: ${loggedin_user.name} | responnded with Employee is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/getbyemail/:email | User: ${loggedin_user.name} | responnded with Error `
    );
    return res.status(500).json({ message: "Something went wrong" });
  }
};
//@desc Update Employee with id
//@route PUT /api/v1/employee/update/:_id
//@access Private: Needs Login
const updateEmployee = async (req, res) => {
  const loggedin_user = req.user;
  const { id } = req.params;
  
  // Log the id received from the URL:
  logger.info(`ID from URL: ${id}`);

  const data = matchedData(req);

  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/update/:${id} | User: ${loggedin_user.name} | responnded with Validation Error `
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (loggedin_user) {
    try {
      const oldUser = await Employee.findOne({ _id: id });
      if (oldUser) {
        const updates = {};
        const setIf = (field, key = field) => {
          if (data[field] !== undefined) updates[key] = data[field];
        };

        // If either ESIC value provided, update both to keep parity between employee/employer
        const esicValue =
          data.esic !== undefined
            ? data.esic
            : data.e_esic !== undefined
            ? data.e_esic
            : undefined;
        if (esicValue !== undefined) {
          updates.esic = esicValue;
          updates.e_esic = esicValue;
        }

        [
          "name",
          "fatherHusband_name",
          "gender",
          "whatsapp_no",
          "city",
          "designation",
          "address",
          "country",
          "state",
          "pin_code",
          "uan_no",
          "pf_no",
          "esic_no",
          "ip_number",
          "bank_name",
          "bank_ac_no",
          "bank_ifsc",
          "gross",
          "pf_basic",
          "basic",
          "da",
          "hra",
          "food_allow",
          "conveyance",
          "epf",
          "esi",
          "lwf",
          "e_epf",
          "weeklyOff",
        ].forEach((f) => setIf(f));

        updates.updated_at = Date.now();

        const result = await Employee.findOneAndUpdate(
          { _id: id },
          updates,
          {
            returnDocument: "after",
          }
        );

        // Update linked User document if it exists
        const userUpdate = {};
        ["name", "whatsapp_no", "city", "address", "country", "state", "pin_code", "weeklyOff"].forEach((f) => {
          if (data[f] !== undefined) userUpdate[f] = data[f];
        });
        if (
          Object.keys(userUpdate).length > 0 &&
          oldUser.user_id &&
          String(oldUser.user_id) !== String(oldUser.client_user_id)
        ) {
          await User.findOneAndUpdate({ _id: oldUser.user_id }, userUpdate);
        }

        logger.info(
          `${ip}: API /api/v1/employee/update/:${id} | User: ${loggedin_user.name} | responnded with Success `
        );
        return res.status(200).json({
          data: sanitizeEmployee(result),
          message: "Employee Updated Successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/update/:${id} | User: ${loggedin_user.name} | responnded with Employee Not Found `
        );
        return res.status(200).json({ message: "Employee Not Found" });
      }
    } catch (error) {
      logger.error(
        `${ip}: API /api/v1/employee/update/:${id} | User: ${loggedin_user.name} | responnded with Error `
      );
      return res
        .status(500)
        .json({ data: error, message: "Something went wrong" });
    }
  } else {
    logger.error(
      `${ip}: API /api/v1/employee/update/:${id} | User: ${loggedin_user.name} | responnded with Employee is not Autherized `
    );
    return res.status(401).send({ message: "Employee is not Autherized" });
  }
};


//@desc Update Employee Leaves using emp_code
//@route PUT /api/v1/employee/updateempwithcode/:id
//@access Private: Needs Login
const updateEmployeeWithEmpCode = async (req, res) => {
  const loggedin_user = req.user;
  // Here, "id" represents the employee's emp_code (stored in emp_no)
  const { id } = req.params;
  
  // Log the emp_code received from the URL:
  logger.info(`Emp Code from URL: ${id}`);

  // Extract only the validated data from the request body
  const data = matchedData(req);

  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/updateempwithcode/${id} | User: ${loggedin_user.name} | responded with Validation Error`
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (loggedin_user) {
    try {
      // Find employee by emp_code (stored in emp_no)
      const employee = await Employee.findOne({ emp_no: id });
      if (employee) {
        // Update only the leaves field using data.leaves
        const result = await Employee.findOneAndUpdate(
          { emp_no: id },
          {
            leaves: data.leaves,
            updated_at: Date.now(),
          },
          { returnDocument: "after" }
        );

        logger.info(
          `${ip}: API /api/v1/employee/updateempwithcode/${id} | User: ${loggedin_user.name} | responded with Success (Leaves Updated)`
        );
        return res.status(200).json({
          data: sanitizeEmployee(result),
          message: "Employee Leaves Updated Successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/updateempwithcode/${id} | User: ${loggedin_user.name} | responded with Employee Not Found`
        );
        return res.status(200).json({ message: "Employee Not Found" });
      }
    } catch (error) {
      logger.error(
        `${ip}: API /api/v1/employee/updateempwithcode/${id} | User: ${loggedin_user.name} | responded with Error`,
        { error: error.message }
      );
      return res
        .status(500)
        .json({ data: error, message: "Something went wrong" });
    }
  } else {
    logger.error(
      `${ip}: API /api/v1/employee/updateempwithcode/${id} | User: ${loggedin_user.name} | responded with Employee is not Authorized`
    );
    return res.status(401).send({ message: "Employee is not Authorized" });
  }
};


//@desc Delete Employee with id (hard delete employee + linked user)
//@route DELETE /api/v1/employee/delete/:id
//@access Private: Needs Login
const deleteEmployee = async (req, res) => {
  const loggedin_user = req.user;
  const { id } = req.params;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  try {
    if (loggedin_user) {
      const employee = await Employee.findOne({ _id: id });
      if (employee) {
        const employeeRes = await Employee.findOneAndDelete({ _id: id });
        // Client-created employees currently share the client's user_id placeholder.
        // Never cascade-delete the organization login when removing one employee.
        const linkedUserId = employee.user_id &&
          String(employee.user_id) !== String(employee.client_user_id)
          ? employee.user_id
          : null;
        if (linkedUserId) {
          await User.findOneAndDelete({ _id: linkedUserId });
        }

        logger.info(
          `${ip}: API /api/v1/employee/delete/:${id} | User: ${loggedin_user.name} | responnded with Success `
        );
        return res.status(200).json({
          data: sanitizeEmployee(employeeRes),
          message: "User Deleted Successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/delete/:${id} | User: ${loggedin_user.name} | responnded with Employee Not Found `
        );
        return res.status(404).json({ message: "User Not Found" });
      }
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/delete/:${id} | User: ${loggedin_user.name} | responnded with Employee is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/delete/:${id} | User: ${loggedin_user.name} | responnded with Error `
    );
    return res
      .status(500)
      .json({ data: error, message: "Something went wrong" });
  }
};

//@desc Update Employee approved with id (we are updating active to false )
//@route PUT /api/v1/employee/app_dis/:id
//@access Private: Needs Login
const AppDisEmployee = async (req, res) => {
  const loggedin_user = req.user;
  const { id } = req.params;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  try {
    if (loggedin_user) {
      // Try multiple identifiers: user_id, _id, emp_no
      let oldUser = await Employee.findOne({
        $or: [{ user_id: id }, { _id: id }, { emp_no: id }],
      });

      if (oldUser) {
        if (oldUser.approved) {
          const updatedEmployee = {
            approved: false,
            active: false,
          };
          const updatedUser = {
            approved: false,
          };

          const employeeRes = await Employee.findOneAndUpdate(
            { _id: oldUser._id },
            updatedEmployee,
            {
              returnDocument: "after",
            }
          );

          if (oldUser.user_id && String(oldUser.user_id) !== String(oldUser.client_user_id)) {
            await User.findOneAndUpdate(
              { _id: oldUser.user_id },
              updatedUser,
              { returnDocument: "after" }
            );
          }

          logger.info(
            `${ip}: API /api/v1/employee/app_dis/:${id} | User: ${loggedin_user.name} | responnded with Success `
          );
          return res.status(200).json({
            data: sanitizeEmployee(employeeRes),
            message: "User Approved/Disapproved Successfully",
          });
        } else {
          const updatedEmployee = {
            approved: true,
            active: true,
          };
          const updatedUser = {
            approved: true,
          };
          const employeeRes = await Employee.findOneAndUpdate(
            { _id: oldUser._id },
            updatedEmployee,
            {
              returnDocument: "after",
            }
          );
          if (oldUser.user_id && String(oldUser.user_id) !== String(oldUser.client_user_id)) {
            await User.findOneAndUpdate(
              { _id: oldUser.user_id },
              updatedUser,
              { returnDocument: "after" }
            );
          }

          logger.info(
            `${ip}: API /api/v1/employee/app_dis/:${id} | User: ${loggedin_user.name} | responnded with Success `
          );
          return res.status(200).json({
            data: sanitizeEmployee(employeeRes),
            message: "User Approved/Disapproved Successfully",
          });
        }
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/app_dis/:${id} | User: ${loggedin_user.name} | responnded with Employee Not Found `
        );
        return res.status(200).json({ message: "User Not Found" });
      }
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/app_dis/:${id} | User: ${loggedin_user.name} | responnded with Employee is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/app_dis/:${id} | User: ${loggedin_user.name} | responnded with Error `
    );
    return res
      .status(500)
      .json({ data: error, message: "Something went wrong" });
  }
};

//@desc Change password of Client with id
//@route PUT /api/v1/employee/change/pass/:id
//@access Private: Needs Login
const changePass = async (req, res) => {
  const loggedin_user = req.user;
  const { id } = req.params;
  const { password } = req.body;
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/employee/change/pass/:${id} | User: ${loggedin_user.name} | responnded with Validation Error `
    );
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    if (loggedin_user) {
      const oldemployee = await Employee.findOne({ _id: id });
      const salt = await bcrypt.genSalt(10);
      const securedPass = await bcrypt.hash(password, salt);
      if (oldemployee) {
        const updatedUser = {
          password: securedPass,
        };
        const result = await Employee.findByIdAndUpdate(id, updatedUser, {
          returnDocument: "after",
        });
        logger.info(
          `${ip}: API /api/v1/employee/change/pass/:${id} | User: ${loggedin_user.name} | responnded with Success `
        );
        return res.status(200).json({
          data: sanitizeEmployee(result),
          message: "Employee Password Changed Successfully",
        });
      } else {
        logger.info(
          `${ip}: API /api/v1/employee/change/pass/:${id} | User: ${loggedin_user.name} | responnded with Client Not Found `
        );
        return res.status(200).json({ message: "Employee Not Found" });
      }
    } else {
      logger.error(
        `${ip}: API /api/v1/employee/change/pass/:${id} | User: ${loggedin_user.name} | responnded with Client is not Autherized `
      );
      return res.status(401).send({ message: "User is not Autherized" });
    }
  } catch (error) {
    logger.error(
      `${ip}: API /api/v1/employee/change/pass/:${id} | User: ${loggedin_user.name} | responnded with Error `
    );
    return res
      .status(500)
      .json({ data: error, message: "Something went wrong" });
  }
};

//@desc Update Client with id
//@route PUT /api/v1/employee/update/document/:id
//@access Private: Needs Login
const updateDocument = async (req, res) => {
  const loggedin_user = req.user;
  const { id } = req.params;

  const data = matchedData(req);

  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  if (!errors.isEmpty()) {
    logger.error(
      `${ip}: API /api/v1/client/update/:${id} | User: ${loggedin_user.name} | responnded with Validation Error `
    );
    return res.status(400).json({ errors: errors.array() });
  }

  if (loggedin_user) {
    try {
      const oldUser = await Employee.findOne({ user_id: id });
      if (oldUser) {
        let client = "";

        if (data.document_type == "adhar") {
          const res = await Employee.findOneAndUpdate(
            { user_id: id },
            {
              adhar_proof_url: data.document_url,
              adhar_proof: true,
              adhar_proof_url_id: data.document_url_id,
            },
            {
              returnDocument: "after",
            }
          );
          client = res;
        }

        if (data.document_type == "asci") {
          const res = await Employee.findOneAndUpdate(
            { user_id: id },
            {
              asci_proof_url: data.document_url,
              asci_proof: true,
              asci_proof_url_id: data.document_url_id,
            },
            {
              returnDocument: "after",
            }
          );
          client = res;
        }

        if (data.document_type == "bank") {
          const res = await Employee.findOneAndUpdate(
            { user_id: id },
            {
              bank_proof_url: data.document_url,
              bank_proof: true,
              bank_proof_url_id: data.document_url_id,
            },
            {
              returnDocument: "after",
            }
          );
          client = res;
        }

        logger.info(
          `${ip}: API /api/v1/client/update/:${id} | User: ${loggedin_user.name} | responnded with Success `
        );
        return res
          .status(200)
          .json({ data: sanitizeEmployee(client), message: "User Updated Successfully" });
      } else {
        logger.info(
          `${ip}: API /api/v1/client/update/:${id} | User: ${loggedin_user.name} | responnded with Client Not Found `
        );
        return res.status(200).json({ message: "User Not Found" });
      }
    } catch (error) {
      logger.error(
        `${ip}: API /api/v1/client/update/:${id} | User: ${loggedin_user.name} | responnded with Error `
      );
      return res
        .status(500)
        .json({ data: error, message: "Something went wrong" });
    }
  } else {
    logger.error(
      `${ip}: API /api/v1/client/update/:${id} | User: ${loggedin_user.name} | responnded with Client is not Autherized `
    );
    return res.status(401).send({ message: "User is not Autherized" });
  }
};

//@desc User Login with email and password
//@route POST /api/v1/user/login/
//@access PUBLIC
const logIn = async (req, res) => {
  const errors = validationResult(req);
  const ip = req.headers["x-forwarded-for"] || req.connection.remoteAddress;

  if (!errors.isEmpty()) {
    logger.error(`${ip}: API /api/v1/employee/login responnded with Error `);
    return res.status(400).json({ errors: errors.array() });
  }
  const data = matchedData(req);

  //const email = data.email;
  const username = data.username;
  const password = data.password;

  try {
    const oldUser = await Employee.findOne({ username });

    if (!oldUser) {
      logger.error(
        `${ip}: API /api/v1/employee/login responnded with User Not Found for the user: ${username}`
      );
      return res
        .status(404)
        .json({ message: "Employee Not Found, Please Signup" });
    }

    if (!oldUser.active) {
      logger.error(
        `${ip}: API /api/v1/employee/login responnded with User Deleted for the user: ${username}`
      );
      return res.status(404).json({ message: "User Deleted" });
    }

    if (!oldUser.approved) {
      logger.error(
        `${ip}: API /api/v1/employee/login responnded with user Disabled: ${username}`
      );
      return res.status(402).json({ status: 402, message: "User Disabled" });
    }
    const isPasswordCorrect = await bcrypt.compare(password, oldUser.password);

    if (!isPasswordCorrect) {
      logger.error(
        `${ip}: API /api/v1/employee/login responnded with Incorrect Password for the user: ${username}`
      );
      return res
        .status(401)
        .json({ status: 401, message: "Incorrect Password" });
    }

    // Keep JWT compact; only send essentials
    const tokenPayload = {
      _id: oldUser._id,
      username: oldUser.username,
      email: oldUser.email,
      designation: oldUser.designation,
      roleType: { name: "employee" },
      active: oldUser.active,
      approved: oldUser.approved,
    };

    const token = jwt.sign({ user: tokenPayload }, secret, {
      expiresIn: "48hr",
    });
    //console.log(token);
    logger.info(
      `${ip}: API /api/v1/employee/login responnded with Login Successfull for the user: ${username}`
    );
    return res.status(200).json({
      data: sanitizeEmployee(oldUser),
      token,
      message: "Login Successfull",
    });
  } catch (error) {
    logger.info(`${ip}: API /api/v1/employee/login responnded with error`);
    console.log(error);
    return res.status(500).json({ message: "Something went wrong" });
  }
};

module.exports = {
  testEmployeeAPI,
  createEmployee,
  createEmployeesByExcel,

  getAllEmployees,
  getClientEmployees,
  getEmployeeByEmail,
  getEmployee,

  updateEmployee,
  updateEmployeeWithEmpCode,
  deleteEmployee,

  AppDisEmployee,
  updateDocument,
  changePass,
  logIn,
};
