function init() {
  const get = id => document.getElementById(id);
  let english = new URLSearchParams(location.search).get('lang') === 'en';
  const t = (zh, en) => english ? en : zh;
  const translated = [...document.querySelectorAll('[data-en], [data-en-html]')].map(el => ({
    el,
    zhHtml: el.innerHTML,
    enText: el.dataset.en,
    enHtml: el.dataset.enHtml,
  }));
  const metaDesc = document.querySelector('meta[name="description"]');
  const metaDescZh = metaDesc ? metaDesc.getAttribute('content') : '';
  const install = get('quick').textContent;
  const clients = {codex:'Codex', claude:'Claude Code', gemini:'Gemini CLI'};

  function chooseClient() {
    const id = get('clients').querySelector(':checked').value;
    const client = clients[id];
    get('quick').textContent = install + (client ? ' -s -- ' + id : '');
    const deps = id === 'codex' ? 'Codex CLI' : client + t(' 和 Node.js', ' and Node.js');
    get('mode').textContent = client
      ? t('需先安装 ' + deps + '。自动接入用户级 air（默认精简回显、只读零权限），保留已有配置。请重启客户端。',
          'Requires ' + deps + '. Registers user-level air (compact replies, zero file access by default) and keeps existing entries. Restart client.')
      : t('支持 Linux、WSL2、macOS 与 Windows Git Bash。此命令仅安装 AIR，选上方客户端可同时接入 MCP。',
          'Linux, WSL2, macOS or Windows Git Bash. Installs AIR only; pick a client above to connect MCP too.');
    const target = client || t('我正在使用的 AI 客户端', 'my current AI client');
    get('instructions').textContent = t(
      '请在本机安装 AIR Dao 1.2.0，接入' + target + '。先确认系统和客户端，阅读官网安装脚本 https://air.auntie.top/install.sh 再执行。保留已有配置，不授予项目文件权限。如果不支持自动接入，先说明可选方案。\n\n完成后请运行 air-dao --version 与 air-dao --guide native jsonl 确认安装成功，并用 AIR 统计这三笔订单的合计金额（元）12、8、15。告诉我实际调用结果。如果需要重启客户端，请说明重启后怎样验证。',
      'Install AIR Dao 1.2.0 locally and connect it to ' + target + '. Check the system and client first. Review https://air.auntie.top/install.sh before running it. Keep existing configuration and grant no project file access. Explain options first if automatic setup is unavailable.\n\nAfter installing, run air-dao --version and air-dao --guide native jsonl to verify, then use AIR to total these three order amounts (CNY): 12, 8, 15. Report the actual result. If a restart is required, explain how to verify the connection afterwards.');
    resetCopy(get('install-copy'));
  }
  get('clients').addEventListener('change', chooseClient);
  window.addEventListener('pageshow', chooseClient);
  get('assist').onclick = () => get('setup').showModal();

  /* Accessible tablist helper (click + ArrowLeft/ArrowRight/Home/End) */
  function wireTabs(containerId, panelSelector, attrName) {
    const container = get(containerId);
    const tabs = [...container.querySelectorAll('[role="tab"]')];
    const panels = [...document.querySelectorAll(panelSelector)];
    function activate(index, focusTab) {
      const target = tabs[index].dataset[attrName];
      tabs.forEach((b, i) => {
        const selected = i === index;
        b.setAttribute('aria-selected', String(selected));
        b.tabIndex = selected ? 0 : -1;
      });
      for (const p of panels) p.hidden = p.dataset[attrName === 'tab' ? 'panel' : 'osPanel'] !== target;
      if (focusTab) tabs[index].focus();
    }
    tabs.forEach((b, i) => {
      b.onclick = () => activate(i, false);
      b.onkeydown = ev => {
        if (ev.key === 'ArrowRight') { ev.preventDefault(); activate((i + 1) % tabs.length, true); }
        else if (ev.key === 'ArrowLeft') { ev.preventDefault(); activate((i - 1 + tabs.length) % tabs.length, true); }
        else if (ev.key === 'Home') { ev.preventDefault(); activate(0, true); }
        else if (ev.key === 'End') { ev.preventDefault(); activate(tabs.length - 1, true); }
      };
    });
    container.hidden = false;
    activate(0, false);
  }
  wireTabs('stage-tabs', '[data-panel]', 'tab');
  wireTabs('os-switch', '[data-os-panel]', 'os');

  /* Clipboard helper */
  const timers = new Map();
  function resetCopy(button) {
    clearTimeout(timers.get(button));
    if (button && button.dataset.label) button.textContent = button.dataset.label;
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
        button.textContent = t('已复制', 'Copied');
      } catch {
        source.hidden = false;
        getSelection().selectAllChildren(source);
        button.textContent = t('已选中，请手动复制', 'Selected, copy manually');
      }
      timers.set(button, setTimeout(() => resetCopy(button), 2400));
    };
  }

  /* Cross-model handoff recorded results (verified independent AIR sessions) */
  const replay = [
    {missing:'C', extra:'F', results:[['ABD','139.50'], ['AB','120.00'], ['B','100.00']]},
    {missing:'',  extra:'',  results:[['GHJ','94.50'],  ['GH','75.00'],  ['H','50.00']]},
    {missing:'P', extra:'Q', results:[['LN','80.00'],   ['LN','80.00'],  ['L','60.00']]}
  ];
  let cutoff = 0;
  function showReplay() {
    const buttons = [...get('cutoffs').querySelectorAll('button')];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === cutoff)));
    const amount = buttons[cutoff].dataset.amount;
    replay.forEach((row, i) => {
      const [ids, sum] = row.results[cutoff];
      get('sum-' + i).textContent = t(
        ids.length + ' 笔达标 · 差额 ' + sum + ' 元',
        ids.length + (ids.length === 1 ? ' order' : ' orders') + ' · CNY ' + sum + ' short');
      get('detail-' + i).textContent = t(
        '订单 ' + [...ids].join('、') + ' 达标。',
        [...ids].join(', ') + ' met the cutoff. ') +
        (row.missing
          ? t(row.missing + ' 未到账，' + row.extra + ' 无对应订单。', row.missing + ' unpaid, ' + row.extra + ' unmatched.')
          : t('每笔付款均已对齐，无漏付。', 'No missing or unmatched payments.'));
    });
    get('replay-prompt').textContent = t(
      '请把下列三个文件下载到独立临时目录。检查配方后，用 AIR Dao 1.2.0 执行它。依次传入应收表、实收表、门槛 ' + amount + '。报告漏付、无对应订单的付款，以及达到门槛的订单编号和差额合计。不要改动我的项目。',
      'Download the three files below into a fresh temporary folder. Review the recipe and run it in AIR Dao 1.2.0 with the orders file, payments file and ' + amount + ' as positional inputs. Report missing and unmatched payments, qualifying IDs and total shortfall. Leave my project unchanged.') + '\n' +
      ['reconcile.air', 'day1-orders.csv', 'day1-paid.csv'].map(name => 'https://air.auntie.top/docs/demo/' + name).join('\n');
    resetCopy(get('copy-replay'));
  }
  get('cutoffs').querySelectorAll('button').forEach((b, i) => b.onclick = () => { cutoff = i; showReplay(); });

  /* Platform hint */
  let platform = '', arch = '';
  function showPlatform() {
    if (!platform) return;
    const link = document.querySelector('.system a[href*="-' + platform + '-' + arch + '"]');
    if (!link) return;
    link.closest('.system').classList.add('recommended');
    if (arch) link.classList.add('suggested');
    const system = {windows:'Windows', linux:'Linux', macos:'macOS'}[platform];
    const label = system + (arch ? (arch === 'x86_64' ? ' x64' : ' ARM64') : '');
    get('suggest').hidden = false;
    get('suggest').textContent = t(
      '检测到你当前可能使用 ' + label + '，已高亮推荐包（请以目标运行环境为准）。',
      'Your browser suggests ' + label + ' — highlighted below. Confirm your target OS and CPU.') +
      (platform === 'windows' ? t(' WSL2 请选择 Linux 包。', ' Choose Linux for WSL2.') : '');
  }
  async function suggestPlatform() {
    const ua = navigator.userAgent;
    if (/Android|iPhone|iPad|CrOS/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return;
    platform = /Windows/.test(ua) ? 'windows' : /Macintosh/.test(ua) ? 'macos' : /Linux/.test(ua) ? 'linux' : '';
    if (!platform) return;
    try {
      const hints = await navigator.userAgentData?.getHighEntropyValues(['architecture', 'bitness']);
      if (hints?.bitness === '64') arch = ({arm:'aarch64', x86:'x86_64'})[hints.architecture] || '';
    } catch { /* Keep both architectures available. */ }
    showPlatform();
  }

  function render() {
    for (const link of document.querySelectorAll('a[href^="/docs/"], a[href^="https://air.auntie.top/docs/"]')) {
      try {
        const u = new URL(link.getAttribute('href'), location.href);
        if (u.pathname === '/docs/' || u.pathname === '/docs/benchmarks/' || u.pathname === '/docs/reference.html') {
          const base = link.getAttribute('href').startsWith('http') ? u.origin + u.pathname : u.pathname;
          link.setAttribute('href', base + (english ? '?lang=en' : '') + u.hash);
        }
      } catch { /* ignore */ }
    }
    document.documentElement.lang = t('zh-CN', 'en');
    if (metaDesc && metaDesc.dataset.en) metaDesc.setAttribute('content', t(metaDescZh, metaDesc.dataset.en));
    for (const item of translated) {
      if (item.el.tagName === 'META') continue;
      if (english) {
        if (item.enHtml !== undefined) item.el.innerHTML = item.enHtml;
        else item.el.textContent = item.enText;
      } else {
        item.el.innerHTML = item.zhHtml;
      }
    }
    get('language').textContent = t('EN', '中文');
    get('language').lang = t('en', 'zh-CN');
    document.querySelector('nav').setAttribute('aria-label', t('主导航', 'Main navigation'));
    get('clients').setAttribute('aria-label', t('选择 AI 客户端', 'Choose AI client'));
    get('stage-tabs').setAttribute('aria-label', t('切换代码演示', 'Switch code demos'));
    get('os-switch').setAttribute('aria-label', t('选择测试组', 'Switch benchmark suite'));
    document.querySelector('.terminal').setAttribute('aria-label', t('AIR Dao 1.2.0 能力演示', 'AIR Dao 1.2.0 capability demos'));
    for (const button of document.querySelectorAll('[data-copy]')) button.dataset.label = button.textContent;
    chooseClient();
    showReplay();
    showPlatform();
  }

  get('language').onclick = () => {
    english = !english;
    render();
    try {
      const url = new URL(location.href);
      if (english) url.searchParams.set('lang', 'en');
      else url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    } catch { /* file:// preview cannot modify query string via history API */ }
  };
  window.addEventListener('popstate', () => {
    const en = new URLSearchParams(location.search).get('lang') === 'en';
    if (en !== english) { english = en; render(); }
  });

  render();
  for (const id of ['clients', 'language', 'assist', 'cutoffs']) get(id).hidden = false;
  suggestPlatform();
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
