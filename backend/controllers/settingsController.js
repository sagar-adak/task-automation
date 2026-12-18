import AppSettings from '../models/AppSettings.js';

/**
 * Ensures the singleton `global` settings document exists in MongoDB Atlas.
 */
export async function getOrCreateGlobalSettings() {
  let doc = await AppSettings.findOne({ key: 'global' });
  if (!doc) {
    doc = await AppSettings.create({ key: 'global' });
  }
  return doc;
}

/**
 * GET /api/settings
 * Returns global automation & office schedule settings stored in MongoDB Atlas.
 */
export async function getGlobalSettings(req, res, next) {
  try {
    const doc = await getOrCreateGlobalSettings();
    return res.status(200).json({
      success: true,
      settings: {
        reminderMinutesBefore: doc.reminderMinutesBefore,
        hourlyUpdateEnabled: doc.hourlyUpdateEnabled,
        hourlyUpdateIntervalMinutes: doc.hourlyUpdateIntervalMinutes,
        workingDays: doc.workingDays,
        officeStartTime: doc.officeStartTime,
        officeEndTime: doc.officeEndTime,
      },
    });
  } catch (error) {
    return next(error);
  }
}

/**
 * PATCH /api/settings
 * Admin-only endpoint to update global automation timing and company office hours.
 */
export async function updateGlobalSettings(req, res, next) {
  try {
    const doc = await getOrCreateGlobalSettings();

    if (req.body?.reminderMinutesBefore !== undefined) {
      doc.reminderMinutesBefore = Math.max(0, Number(req.body.reminderMinutesBefore) || 0);
    }
    if (req.body?.hourlyUpdateEnabled !== undefined) {
      doc.hourlyUpdateEnabled = Boolean(req.body.hourlyUpdateEnabled);
    }
    if (req.body?.hourlyUpdateIntervalMinutes !== undefined) {
      doc.hourlyUpdateIntervalMinutes = Math.max(
        15,
        Number(req.body.hourlyUpdateIntervalMinutes) || 60,
      );
    }
    if (Array.isArray(req.body?.workingDays)) {
      doc.workingDays = req.body.workingDays;
    }
    if (typeof req.body?.officeStartTime === 'string' && req.body.officeStartTime) {
      doc.officeStartTime = req.body.officeStartTime.trim();
    }
    if (typeof req.body?.officeEndTime === 'string' && req.body.officeEndTime) {
      doc.officeEndTime = req.body.officeEndTime.trim();
    }

    await doc.save();

    return res.status(200).json({
      success: true,
      message: 'Global settings updated.',
      settings: {
        reminderMinutesBefore: doc.reminderMinutesBefore,
        hourlyUpdateEnabled: doc.hourlyUpdateEnabled,
        hourlyUpdateIntervalMinutes: doc.hourlyUpdateIntervalMinutes,
        workingDays: doc.workingDays,
        officeStartTime: doc.officeStartTime,
        officeEndTime: doc.officeEndTime,
      },
    });
  } catch (error) {
    return next(error);
  }
}
