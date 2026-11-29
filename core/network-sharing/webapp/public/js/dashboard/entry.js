import RemoteIpc from './RemoteIpc.js';
import DashboardApiShim from './DashboardApiShim.js';

window[DashboardApiShim.GLOBAL_NAME] = DashboardApiShim.build(new RemoteIpc({ win: window }));
