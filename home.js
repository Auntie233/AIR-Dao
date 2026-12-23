const get = id => document.getElementById(id);
let english = new URLSearchParams(location.search).get('lang') === 'en';
const t = (zh, en) => english ? en : zh;
const translated = [...document.querySelectorAll('[data-en]')].map(el => [el, el.textContent]);
const install = get('quick').textContent;
const clients = {codex:'Codex', claude:'Claude Code', gemini:'Gemini CLI'};
function chooseClient() {
  const id = get('clients').querySelector(':checked').value;
  const client = clients[id];
  get('quick').textContent = install + (client ? ' -s -- ' + id : '');
  const deps = id === 'codex' ? 'Codex CLI' : client + t(' 和 Node.js',' and Node.js');
  get('mode').textContent = client
    ? t('需先安装 ' + deps + '。安装后自动接入，保留已有同名配置。请重启客户端。Windows 用 Git Bash。',
        'Requires ' + deps + '. Registers AIR and keeps existing entries. Restart the client. Use Git Bash on Windows.')
    : t('仅安装 AIR。选上方客户端可同时接入。支持 Linux、WSL2、macOS 和 Windows Git Bash。',
        'Installs AIR only. Select a client to connect it too. Linux, WSL2, macOS or Windows Git Bash.');
  const target = client || t('我正在使用的 AI 客户端','my current AI client');
  get('instructions').textContent = t(
    '请在本机安装 AIR Dao 1.1.0，接入' + target + '。先确认系统和客户端，阅读官网安装脚本 https://air.auntie.top/install.sh 再执行。保留已有配置，不授予项目文件权限。如果不支持自动接入，先说明可选方案。\n\n完成后请用 AIR 统计这三笔订单的合计金额（元） 12、8、15。告诉我实际调用结果。如果需要重启客户端，请说明重启后怎样验证。',
    'Install AIR Dao 1.1.0 locally and connect it to ' + target + '. Check the system and client first. Review https://air.auntie.top/install.sh before running it. Keep existing configuration and grant no project file access. Explain options first if automatic setup is unavailable.\n\nUse AIR to total these three order amounts (CNY) 12, 8, 15. Report the actual result. If a restart is required, explain how to verify the connection afterwards.');
  resetCopy(get('install-copy'));
}
get('clients').addEventListener('change', chooseClient);
window.addEventListener('pageshow', chooseClient);
get('assist').onclick = () => get('setup').showModal();

const timers = new Map();
function resetCopy(button) {
  clearTimeout(timers.get(button));
  button.textContent = button.dataset.label;
}
for (const button of document.querySelectorAll('[data-copy]')) {
  button.hidden = false;
  button.onclick = async () => {
    const source = get(button.dataset.copy);
    const value = source.textContent;
    resetCopy(button);
    try {
      await navigator.clipboard.writeText(value);
      if (source.textContent !== value) return;
      button.textContent = t('已复制','Copied');
    } catch {
      source.hidden = false;
      getSelection().selectAllChildren(source);
      button.textContent = t('已选中，请手动复制','Selected, copy manually');
    }
    timers.set(button, setTimeout(() => resetCopy(button), 2400));
  };
}

// Recorded outputs from the shared recipe in three clean AIR 1.1.0 sessions per batch.
const replay = [
  {agent:'Codex',missing:'C',extra:'F',results:[['ABD','139.50'],['AB','120.00'],['B','100.00']]},
  {agent:'Gemini CLI',missing:'',extra:'',results:[['GHJ','94.50'],['GH','75.00'],['H','50.00']]},
  {agent:'Claude Code',missing:'P',extra:'Q',results:[['LN','80.00'],['LN','80.00'],['L','60.00']]}
];
let day = 1, cutoff = 0, task = 0;
function select(group, index) {
  [...get(group).querySelectorAll('button')].forEach((b,i) => b.setAttribute('aria-pressed',String(i === index)));
}
function showReplay() {
  select('batches',day-1);
  select('cutoffs',cutoff);
  const {agent,missing,extra,results} = replay[day-1];
  const [ids,sum] = results[cutoff];
  const amount = get('cutoffs').querySelectorAll('button')[cutoff].dataset.amount;
  get('actor').textContent = agent;
  get('question').textContent = day === 1
    ? t('帮我查漏付和无对应订单的付款，列出少付至少 '+amount+' 元的订单。把核对方法存下来。',
        'Flag missing or unmatched payments and shortfalls of at least CNY '+amount+'. Save the steps.')
    : t('用之前的配方核对今天的账，少付至少 '+amount+' 元才计入差额。',
        'Use the saved recipe on today’s orders. Count shortfalls of at least CNY '+amount+'.');
  get('sum').textContent = t(ids.length+' 笔达到门槛，合计差 '+sum+' 元',
    ids.length+(ids.length===1?' order':' orders')+' short by CNY '+sum+' in total');
  get('orders').textContent = t('订单 '+[...ids].join('、')+' 达到门槛。',[...ids].join(', ')+' met the cutoff. ') +
    (missing ? t(missing+' 未到账，'+extra+' 找不到订单。',missing+' is unpaid. '+extra+' has no order.') :
      t('每笔付款都能对上订单，没有漏付。','No missing or unmatched payments.'));
  get('status').textContent = day === 1 ? t('已提取对账配方','Recipe saved') : t('已复用同一份配方','Same recipe reused');
  const orders='day'+day+'-orders.csv', paid='day'+day+'-paid.csv';
  get('due').href='/docs/demo/'+orders;
  get('paid').href='/docs/demo/'+paid;
  get('command').textContent = t(
    '请把下列三个文件下载到独立临时目录。检查配方后，用 AIR Dao 1.1.0 执行它。依次传入应收表、实收表、门槛 '+amount+'。报告漏付、无对应订单的付款，以及达到门槛的订单编号和差额合计。不要改动我的项目。',
    'Download the three files below into a fresh temporary folder. Review the recipe and run it in AIR Dao 1.1.0 with the orders file, payments file and '+amount+' as positional inputs. Report missing and unmatched payments, qualifying IDs and total shortfall. Leave my project unchanged.') + '\n' +
    ['reconcile.air', orders, paid].map(name => 'https://air.auntie.top/docs/demo/' + name).join('\n');
  resetCopy(get('copy'));
}
get('batches').querySelectorAll('button').forEach((b,i) => b.onclick = () => {day=i+1;showReplay()});
get('cutoffs').querySelectorAll('button').forEach((b,i) => b.onclick = () => {cutoff=i;showReplay()});

function showCheck() {
  select('checks',task);
  const [question,answer] = [
    [t('哪些文件还在引用旧接口 /v1/cart？请给出行号。','Which files reference /v1/cart? Include line numbers.'),
     t('web.txt 和 test.txt 的第 2 行。','Line 2 in web.txt and test.txt.')],
    [t('对比 web.txt 和 api.txt。购物车接口和字段分别哪里没对上？','Compare web.txt and api.txt. Which route and field names differ?'),
     t('前端用 /v1/cart 和 phone，后端用 /v2/cart 和 mobile。','The client uses /v1/cart and phone. The server uses /v2/cart and mobile.')],
    [t('把 1.3 更新到 1.4。只预览补丁，别应用。','Preview a patch from 1.3 to 1.4 without applying it.'),
     t('只改 web.txt 和 api.txt 的第一行，test.txt 已经是 1.4。','Only line 1 in web.txt and api.txt changes. test.txt is already at 1.4.')]
  ][task];
  get('challenge').textContent = question;
  get('job').textContent = t('请在临时目录创建这三个模拟文件（方括号内是文件名），用 AIR 检查。','Create these files in a temporary folder (bracketed names are headings) and check them with AIR. ')+question+'\n\n'+get('samples').textContent;
  get('expected').textContent = t('参考答案　','Expected answer · ')+answer;
  resetCopy(document.querySelector('[data-copy="job"]'));
}
get('checks').querySelectorAll('button').forEach((b,i) => b.onclick = () => {task=i;showCheck()});

let platform = '', arch = '';
function showPlatform() {
  if (!platform) return;
  const link = document.querySelector('.system a[href*="-'+platform+'-'+arch+'"]');
  if (!link) return;
  link.parentElement.classList.add('recommended');
  if (arch) link.classList.add('suggested');
  const system = {windows:'Windows',linux:'Linux',macos:'macOS'}[platform];
  const label = system+(arch ? (arch==='x86_64'?' x64':' ARM64') : '');
  get('suggest').hidden=false;
  get('suggest').textContent = t('浏览器提示你可能使用 '+label+'，请确认目标系统和芯片型号。','Your browser suggests '+label+'. Check the target OS and processor.')+
    (platform==='windows'?t('使用 WSL2 时请选择 Linux 包。',' Choose Linux for WSL2.'):'');
}
async function suggestPlatform() {
  const ua=navigator.userAgent;
  if (/Android|iPhone|iPad|CrOS/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1)) return;
  platform=/Windows/.test(ua)?'windows':/Macintosh/.test(ua)?'macos':/Linux/.test(ua)?'linux':'';
  if (!platform) return;
  try {
    const hints=await navigator.userAgentData?.getHighEntropyValues(['architecture','bitness']);
    if (hints?.bitness==='64') arch=({arm:'aarch64',x86:'x86_64'})[hints.architecture]||'';
  } catch { /* Keep both architectures available. */ }
  showPlatform();
}
function render() {
  for (const link of document.querySelectorAll('a[href^="/docs/"]')) {
    if (link.pathname === "/docs/" || link.pathname === "/docs/benchmarks/" || link.pathname === "/docs/reference.html") link.setAttribute('href', link.pathname + (english ? '?lang=en' : '') + link.hash);
  }
  document.documentElement.lang=t('zh-CN','en');
  for(const [node,zh] of translated) node.textContent=t(zh,node.dataset.en);
  get('language').textContent=t('EN','中文');
  get('language').lang=t('en','zh-CN');
  document.querySelector('.ring').setAttribute('aria-label',t('看看 AI 如何接力','Watch a recipe change hands'));
  document.querySelector('nav').setAttribute('aria-label',t('主导航','Main navigation'));
  for (const button of document.querySelectorAll('[data-copy]')) button.dataset.label=button.textContent;
  chooseClient();
  showReplay();
  showCheck();
  showPlatform();
}
get('language').onclick = () => {
  english = !english;
  render();
  const url=new URL(location.href);
  if (english) url.searchParams.set('lang','en');
  else url.searchParams.delete('lang');
  history.replaceState(null,'',url);
};
window.addEventListener("popstate", () => {
  const en = new URLSearchParams(location.search).get("lang") === "en";
  if (en !== english) { english = en; render(); }
});
render();
for(const id of ['clients','language','assist','checks','batches','cutoffs'])get(id).hidden=false;
suggestPlatform();
