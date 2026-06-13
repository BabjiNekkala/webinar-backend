const Webinar = require('../models/Webinar');
const ApiError = require('../utils/ApiError');

const createWebinar = async (data) => {
  return Webinar.create(data);
};

const getWebinars = async (filter = {}) => {
  return Webinar.find(filter).sort({ webinarDate: 1 });
};

const getWebinarById = async (id) => {
  const webinar = await Webinar.findById(id);

  if (!webinar) {
    throw ApiError.notFound('Webinar not found');
  }

  return webinar;
};

const getActiveWebinarById = async (id) => {
  const webinar = await getWebinarById(id);

  if (!webinar.isActive) {
    throw ApiError.badRequest('Webinar is not available for enrollment');
  }

  return webinar;
};

const updateWebinar = async (id, data) => {
  const webinar = await Webinar.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!webinar) {
    throw ApiError.notFound('Webinar not found');
  }

  return webinar;
};

const deleteWebinar = async (id) => {
  const webinar = await Webinar.findByIdAndDelete(id);

  if (!webinar) {
    throw ApiError.notFound('Webinar not found');
  }

  return webinar;
};

module.exports = {
  createWebinar,
  getWebinars,
  getWebinarById,
  getActiveWebinarById,
  updateWebinar,
  deleteWebinar,
};
