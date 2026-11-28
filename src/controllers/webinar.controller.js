const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/ApiResponse');
const webinarService = require('../services/webinar.service');
const enrollmentService = require('../services/enrollment.service');
const ApiError = require('../utils/ApiError');
const { isAdmin } = require('../middleware/requireAdmin');

// The join link is only for paid students (sent after payment / via /access).
const publicView = (req, webinar) => {
  const obj = webinar.toObject ? webinar.toObject() : { ...webinar };
  if (!isAdmin(req)) delete obj.meetingLink;
  return obj;
};

const createWebinar = asyncHandler(async (req, res) => {
  const webinar = await webinarService.createWebinar(req.body);
  sendSuccess(res, 201, 'Webinar created successfully', { webinar });
});

const getWebinars = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.query.activeOnly === 'true') {
    filter.isActive = true;
  }

  const webinars = await webinarService.getWebinars(filter);
  sendSuccess(res, 200, 'Webinars fetched successfully', {
    webinars: webinars.map((w) => publicView(req, w)),
  });
});

const getWebinarById = asyncHandler(async (req, res) => {
  const webinar = await webinarService.getWebinarById(req.params.id);
  sendSuccess(res, 200, 'Webinar fetched successfully', { webinar: publicView(req, webinar) });
});

const updateWebinar = asyncHandler(async (req, res) => {
  const webinar = await webinarService.updateWebinar(req.params.id, req.body);
  sendSuccess(res, 200, 'Webinar updated successfully', { webinar });
});

const deleteWebinar = asyncHandler(async (req, res) => {
  await webinarService.deleteWebinar(req.params.id);
  sendSuccess(res, 200, 'Webinar deleted successfully');
});

const getWebinarAccess = asyncHandler(async (req, res) => {
  const { email, webinarId } = req.body;

  const enrollment = await enrollmentService.findEnrollmentByEmailAndWebinar(
    email,
    webinarId
  );

  if (!enrollment) {
    throw ApiError.forbidden('Access denied. No enrollment found for this webinar.');
  }

  const webinar = enrollment.webinarId;

  sendSuccess(res, 200, 'Access granted', {
    webinar: {
      id: webinar._id,
      title: webinar.title,
      description: webinar.description,
      speakerName: webinar.speakerName,
      webinarDate: webinar.webinarDate,
      webinarTime: webinar.webinarTime,
      duration: webinar.duration,
      meetingLink: webinar.meetingLink,
    },
    customer: {
      fullName: enrollment.customerId.fullName,
      email: enrollment.customerId.email,
    },
    enrollmentDate: enrollment.enrollmentDate,
  });
});

module.exports = {
  createWebinar,
  getWebinars,
  getWebinarById,
  updateWebinar,
  deleteWebinar,
  getWebinarAccess,
};
