const AssistantTable = require('../AssistantTable');
const RecurringTask = require('../models/RecurringTask');

class RecurringTaskRepository extends AssistantTable {
  static TABLE = 'hub_assistant_recurring';
  static MODEL = RecurringTask;
  static COLUMNS = {
    id: 'id', title: 'title', contextId: 'context_id', daysOfMonth: 'days_of_month', lastDayOfMonth: 'last_day_of_month',
    leadDays: 'lead_days', enabled: 'enabled', lastCreatedFor: 'last_created_for', createdAt: 'created_at',
  };
  static JSON_FIELDS = ['daysOfMonth'];
  static FLAG_FIELDS = ['lastDayOfMonth', 'enabled'];

  listEnabled() {
    return this._select('enabled = 1', [], { order: 'id ASC' });
  }

  listAll() {
    return this._select('', [], { order: 'id ASC' });
  }

  markCreated(id, date) {
    return this.update(id, { lastCreatedFor: date });
  }
}

module.exports = RecurringTaskRepository;
