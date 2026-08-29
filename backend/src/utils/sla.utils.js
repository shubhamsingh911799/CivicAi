const Complaint = require('../models/Complaint');

/**
 * Calculates SLA due date based on complaint priority.
 * High Priority: SLA_HIGH_HOURS (default 24h)
 * Medium Priority: SLA_MEDIUM_HOURS (default 48h)
 * Low Priority: SLA_LOW_HOURS (default 72h)
 */
const calculateSlaDeadline = (priority) => {
  const highHours = Number(process.env.SLA_HIGH_HOURS) || 24;
  const mediumHours = Number(process.env.SLA_MEDIUM_HOURS) || 48;
  const lowHours = Number(process.env.SLA_LOW_HOURS) || 72;

  let hours = mediumHours;
  if (priority === 'high') hours = highHours;
  else if (priority === 'low') hours = lowHours;

  const dueAt = new Date();
  dueAt.setHours(dueAt.getHours() + hours);
  return dueAt;
};

/**
 * Scans active unresolved complaints past dueAt and evaluates SLA breaches.
 * Transitions breached complaints to status: 'escalated' and sla.breached: true.
 */
const evaluateSlaBreaches = async () => {
  try {
    const now = new Date();

    const result = await Complaint.updateMany(
      {
        status: { $nin: ['resolved'] },
        'sla.breached': false,
        'sla.dueAt': { $ne: null, $lt: now }
      },
      {
        $set: {
          'sla.breached': true,
          'sla.breachedAt': now,
          status: 'escalated'
        }
      }
    );

    return result;
  } catch (error) {
    console.error('[SLA Engine] Error evaluating SLA breaches:', error);
    return null;
  }
};

module.exports = {
  calculateSlaDeadline,
  evaluateSlaBreaches
};
