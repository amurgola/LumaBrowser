export default class AiActivityTemplates {
  static GROUP = '<div class="ai-activity-model-group">'
    + '<div class="ai-activity-model-header">'
    + '<span class="ai-activity-model-name" res-prop="name"></span>'
    + '<span class="ai-activity-concurrency" res-prop="concurrency"></span>'
    + '</div>'
    + '<div class="ai-activity-tasks" res-prop="tasks" res-use="activityTask" res-empty="activityIdle"></div>'
    + '</div>';

  static TASK = '<div class="ai-activity-task">'
    + '<span class="ai-activity-status-dot" res-style="dot"></span>'
    + '<span class="ai-activity-task-source" res-prop="source"></span>'
    + '<span class="ai-activity-task-status" res-prop="status"></span>'
    + '<span class="ai-activity-task-timer" res-prop="elapsed"></span>'
    + '</div>';

  static IDLE = '<div class="ai-activity-idle">Idle</div>';

  static all() {
    return {
      activityGroup: AiActivityTemplates.GROUP,
      activityTask: AiActivityTemplates.TASK,
      activityIdle: AiActivityTemplates.IDLE,
    };
  }
}
