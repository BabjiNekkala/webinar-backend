const Customer = require('../models/Customer');
const { buildPaginationMeta, parsePagination } = require('../utils/helpers');

const findCustomerByEmailOrPhone = async (email, phone) => {
  return Customer.findOne({
    $or: [{ email: email.toLowerCase() }, { phone }],
  });
};

const upsertCustomer = async ({ fullName, email, phone, city, state, country }) => {
  const normalizedEmail = email.toLowerCase();
  const existingCustomer = await findCustomerByEmailOrPhone(normalizedEmail, phone);

  if (existingCustomer) {
    existingCustomer.fullName = fullName;
    existingCustomer.email = normalizedEmail;
    existingCustomer.phone = phone;

    if (city) existingCustomer.city = city;
    if (state) existingCustomer.state = state;
    if (country) existingCustomer.country = country;

    await existingCustomer.save();
    return existingCustomer;
  }

  return Customer.create({
    fullName,
    email: normalizedEmail,
    phone,
    city: city || '',
    state: state || '',
    country: country || '',
  });
};

const getCustomers = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

  if (query.email) {
    filter.email = query.email.toLowerCase();
  }

  if (query.phone) {
    filter.phone = query.phone;
  }

  const [customers, total] = await Promise.all([
    Customer.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Customer.countDocuments(filter),
  ]);

  return {
    customers,
    pagination: buildPaginationMeta(page, limit, total),
  };
};

module.exports = {
  findCustomerByEmailOrPhone,
  upsertCustomer,
  getCustomers,
};
