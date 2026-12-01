/** The foot's navigation name. */
export const SITE_LINKS = '站点链接';
/** Opens the extra links when the complete row does not fit. */
export const MORE_LINKS = '更多链接';
/** Links at the end of each tab. */
export const FOOT_LINKS = [
  { label: '文档', href: '/docs', external: false },
  { label: 'GitHub', href: 'https://github.com/framerslab/paracosm', external: true },
  { label: 'npm', href: 'https://www.npmjs.com/package/paracosm', external: true },
  { label: '隐私', href: '/#privacy', external: false },
] as const;
/** Credits and licence in the foot. */
export const LICENCE_LINE = 'Paracosm · Apache-2.0 · Frame.dev';
/** The heading of the saved runs in Library. */
export const SAVED_RUNS = '已保存的运行';
/** What Saved runs says while the browser keeps none. */
export const NO_SAVED_RUNS = '暂无已保存的运行。';
/** The heading over the runs this browser keeps. */
export const LOCAL_RUNS = '保存在此浏览器中';
/** The key that puts a kept run back on screen. */
export const RESTORE_RUN = '恢复';
/** The key that clears the runs this browser keeps. */
export const CLEAR_LIST = '清除此列表';
/** The question Clear this list asks before it clears anything. */
export const CLEAR_LIST_QUESTION = '清除此浏览器中的运行吗？\n\n' +
  "这也会清除当前显示的运行及缓存事件，并让浏览器退出服务器上的运行。若仿真仍在进行，它将停止。\n\n" +
  '服务器上的运行记录、已保存的回放和输出文件仍可使用。';
/** The question Restore asks while another run is on screen. */
export const REPLACE_RUN = '用此运行替换当前显示的运行吗？';
/** Why Restore waits: a live run's events would join the kept run's. */
export const RESTORE_WAITS = '当前运行结束后可恢复。';
/** Studio's dashboard file picker. */
export const OPEN_RUN_FILE = '打开运行文件';
/** The line under Open a run file: which file it opens. */
export const OPEN_RUN_FILE_HINT = '打开通过运行操作菜单保存的 .json 文件。';
/** Settings group for resetting dashboard and server data. */
export const STORED_DATA = '已保存的数据';

/**
 * The header's words, the visitor's states and the tabs' names come from the
 * one header of every page (assets/site-header.js), which the landing page
 * and the API docs show too.
 */
export { MORE_TAB_LINES, NO_FREE_RUNS, OWN_KEYS, SERVER_KEYS, TAB_NAMES, freeRuns } from '../../../../../assets/site-header.js';

/** Watch your last run again, and a failed tab's Try again key with its busy label. */
export { WATCH_LAST_RUN, TRY_AGAIN, trying as TRYING } from '../quickstart/first-screen/words';
/** The link from an empty Watch or Reports to the Run tab. */
export const GO_TO_RUN = '前往运行';
/** Watch's title with no run. */
export const EMPTY_WATCH_TITLE = '暂无运行。';
/** Watch's line with no run: how a run gets there. */
export const EMPTY_WATCH_BODY = '在“运行”页设置仿真并点击“开始”，即可在此逐回合观看。';
/** Reports' title with no run. */
export const EMPTY_REPORTS_TITLE = '暂无报告。';
/** Reports' line with no run: when a report is written. */
export const EMPTY_REPORTS_BODY = '运行结束后生成报告。两位决策者时给出结论，三位及以上时按四分位列出排名。';
/** What a tab says when its module did not load. */
export const TAB_FAILED = '该页面未能加载。';
/** What a tab says when it cannot load because the page is offline. */
export const TAB_OFFLINE = '当前处于离线状态。恢复网络后将加载该页面。';
/** What a loading tab says to a screen reader. */
export const TAB_LOADING = '正在加载页面…';
