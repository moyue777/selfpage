document.addEventListener('DOMContentLoaded', ()=>{
  try{
    // 播放启动动画并在短暂延时后隐藏
    showBootScreen().then(()=>{
      const boot = document.getElementById('boot-screen');
      if(boot) boot.classList.add('hidden');
      // 背景淡入特效
      const wallpaper = document.getElementById('wallpaper');
      if(wallpaper){
        // 小延时以便动画更自然
        setTimeout(()=>{ wallpaper.style.opacity = '1'; }, 180);
      }
    });
    // 图标双击打开窗口
    document.querySelectorAll('.icon').forEach(icon=>{
      icon.addEventListener('dblclick', ()=>{
        const id = icon.dataset.target;
        openWindow(id);
      });
    });
    // 方便性：对幻想对话图标也允许单击打开
    document.getElementById('galgame-icon')?.addEventListener('click', ()=> openWindow('galgame-window'));

    // 特殊：单击穿越火线图标直接打开（玩笑）
    document.getElementById('prank-icon')?.addEventListener('click', ()=> openWindow('prank-window'));

    // start 按钮
    const startBtn = document.getElementById('start-button');
    const startMenu = document.getElementById('start-menu');
    startBtn?.addEventListener('click', ()=>{
      startMenu?.classList.toggle('hidden');
    });

    // start 菜单项
    document.getElementById('open-about')?.addEventListener('click', ()=> openWindow('about-window'));
    document.getElementById('open-experience')?.addEventListener('click', ()=> openWindow('experience-window'));
    document.getElementById('open-pet')?.addEventListener('click', ()=> toggleToy('pet'));
    document.getElementById('open-tictactoe')?.addEventListener('click', ()=> toggleToy('tictactoe'));
    document.querySelectorAll('[data-target="documents-window"]').forEach(el=> el.addEventListener('dblclick', ()=> openWindow('documents-window')));
    document.querySelectorAll('[data-target="browser-window"]').forEach(el=> el.addEventListener('dblclick', ()=> openWindow('browser-window')));
    document.getElementById('toggle-fullscreen')?.addEventListener('click', ()=>{
      if(!document.fullscreenElement) document.documentElement.requestFullscreen(); else document.exitFullscreen();
    });

    // 点击 "我的文档" 图标直接触发文件上传（惊喜行为）
    const docsIcon = document.querySelector('[data-target="documents-window"]');
    docsIcon?.addEventListener('click', (e)=>{
      e.preventDefault(); const fileInput = document.getElementById('file-input'); if(fileInput) fileInput.click();
    });

    // 窗口关闭按钮
    document.querySelectorAll('.win .close').forEach(btn=>{
      btn.addEventListener('click',(e)=>{
        const win = e.target.closest('.win'); if(win) win.style.display='none';
      });
    });

    // 允许通过单击图标也打开
    document.querySelectorAll('.icon').forEach(icon=>{
      icon.addEventListener('click', ()=>{
        // 单击选中效果
        document.querySelectorAll('.icon').forEach(i=>i.classList.remove('selected'));
        icon.classList.add('selected');
      })
    });

    // 使窗口可拖拽（简单实现）
    document.querySelectorAll('.win').forEach(win=> makeDraggable(win));
  }catch(ex){ console.error('初始化桌面时发生错误：', ex); }
});

async function showBootScreen(){
  const boot = document.getElementById('boot-screen');
  if(!boot) return;
  boot.classList.remove('hidden');
  const bar = boot.querySelector('.progress-bar');
  // 模拟加载进度
  for(let p of [12,28,46,68,84,100]){
    await new Promise(r => setTimeout(r, 500));
    bar.style.width = p + '%';
  }
  // 可选：播放音效（浏览器允许的情况下）
  try{
    const audio = new Audio('./assets/xp-startup.mp3');
    audio.volume = 0.25; audio.play().catch(()=>{});
  }catch(e){}
  await new Promise(r => setTimeout(r, 400));
}

function openWindow(id){
  console.debug('[openWindow] requested id=', id);
  const w = document.getElementById(id);
  if(!w) return;
  w.style.display='block';
  w.style.zIndex = 1000;
  // 当打开浏览器窗口时，显示恶搞提示
  if(id === 'browser-window'){
    setTimeout(()=>{
      try{ alert('出门右转，按 Ctrl+T 自己搜不行吗？'); }catch(e){}
    }, 300);
  }
  // 当打开 galgame 窗口时，设置背景并重置对话状态
  if(id === 'galgame-window'){
    const bgEl = document.querySelector('#galgame-window .gal-bg');
    if(bgEl){
      if(typeof GAL_WINDOW_BG !== 'undefined' && GAL_WINDOW_BG) bgEl.style.backgroundImage = `url('${GAL_WINDOW_BG}')`; else bgEl.style.backgroundImage = '';
      // prepare for fade-in
      bgEl.style.opacity = '0'; bgEl.style.transform = 'translateY(6px)';
      setTimeout(()=>{ try{ bgEl.style.opacity = '1'; bgEl.style.transform = 'translateY(0)'; }catch(e){} }, 50);
    }
    _gal_index = -1; const sp = document.getElementById('gal-speaker'); const ln = document.getElementById('gal-line'); if(sp) sp.textContent=''; if(ln) ln.textContent='';
  }
}

/* ----------------- Galgame (可配置对话) ----------------- */
// 简化版 galgame：仅展示一系列文本，点击“显示下一条”显示下一条文本。
// 开发时只需编辑下面的 `GAL_LINES` 数组即可定制展示内容（每项可包含 speaker 与 text）。
// 全局窗口背景：在此指定背景图片（或留空使用默认黑色）。
const GAL_WINDOW_BG = './assets/gal_bg.jpeg';
const GAL_LINES = [
  { speaker: '旁白', text: '视觉小说的精髓在意境，私以为。' },
  { speaker: '旁白', text: '所以核心是美术和脚本的艺术水平' },
  { speaker: '旁白', text: '所以galgame的程序不应该出风头，忠实地服务别人就可以了' },
  { speaker: '旁白', text: '所以应该考虑使用excel等任何人都可以轻松上手的工具来进行配置' },
  { speaker: '加藤惠', text: '剩下的就交给女主角吧！' }
];

let _gal_index = -1;
function renderGalLineSimple(){
  const idx = _gal_index;
  if(idx < 0 || idx >= GAL_LINES.length){
    // out of range: clear
    const sp = document.getElementById('gal-speaker'); const ln = document.getElementById('gal-line');
    if(sp) sp.textContent = '';
    if(ln) ln.textContent = '';
    return;
  }
  const item = GAL_LINES[idx] || { speaker:'', text:'' };
  const sp = document.getElementById('gal-speaker'); const ln = document.getElementById('gal-line');
  if(sp) sp.textContent = item.speaker || '';
  if(ln) ln.textContent = item.text || '';
}
function galShowNext(){
  // advance index; if we've shown all lines, close the gal window instead of looping
  _gal_index = _gal_index + 1;
  if(_gal_index < GAL_LINES.length){
    renderGalLineSimple();
  }else{
    // finished: fade out background then hide the window and reset state
    const galWin = document.getElementById('galgame-window');
    const bgEl = document.querySelector('#galgame-window .gal-bg');
    if(bgEl){ try{ bgEl.style.opacity = '0'; bgEl.style.transform = 'translateY(6px)'; }catch(e){} }
    setTimeout(()=>{
      if(galWin) galWin.style.display = 'none';
      _gal_index = -1;
      // clear texts
      const sp = document.getElementById('gal-speaker'); const ln = document.getElementById('gal-line'); if(sp) sp.textContent=''; if(ln) ln.textContent='';
      console.debug('[gal] reached end of lines, window closed');
    }, 620);
  }
}

// 绑定按钮（DOM loaded）
document.addEventListener('DOMContentLoaded', ()=>{
  try{
    document.getElementById('gal-next')?.addEventListener('click', galShowNext);
    // 打开窗口时不自动播放任何条目，用户点击按钮即可显示下一条
    const galIcon = document.getElementById('galgame-icon'); if(galIcon){
      galIcon.addEventListener('dblclick', ()=>{
        // 重置为未显示状态
        _gal_index = -1;
        const sp = document.getElementById('gal-speaker'); const ln = document.getElementById('gal-line'); if(sp) sp.textContent=''; if(ln) ln.textContent='';
      });
      // also log clicks for debugging
      galIcon.addEventListener('click', ()=> console.debug('[galIcon] click'));
    }
  }catch(err){ console.error('gal bind error', err); }
});

// （已将 galgame 背景设置与重置逻辑合并到主 openWindow 实现，避免重复定义）

// 点击窗口任意区域显示下一条（仅当窗口可见时）
document.addEventListener('click', (e)=>{
  const galWin = document.getElementById('galgame-window'); if(!galWin) return;
  // 如果点击发生在 galgame 窗口内部并且窗口可见，则显示下一条
  if(galWin.style.display === 'block' && galWin.contains(e.target)){
    // 避免点击控制按钮触发（例如关闭按钮）
    if(e.target.closest('.controls')) return;
    galShowNext();
  }
});


function makeDraggable(el){
  const title = el.querySelector('.titlebar');
  let isDown=false, startX=0, startY=0, origX=0, origY=0;
  title.style.cursor='move';
  title.addEventListener('mousedown', (e)=>{
    isDown=true; startX=e.clientX; startY=e.clientY;
    const rect = el.getBoundingClientRect(); origX=rect.left; origY=rect.top;
    el.style.transition='none';
  });
  document.addEventListener('mousemove', (e)=>{
    if(!isDown) return;
    const dx = e.clientX - startX; const dy = e.clientY - startY;
    el.style.left = (origX + dx) + 'px'; el.style.top = (origY + dy) + 'px';
  });
  document.addEventListener('mouseup', ()=>{ isDown=false; el.style.transition=''; });
}

/* Toy helpers */
function toggleToy(id){
  const el = document.getElementById(id);
  if(!el) return;
  if(el.style.display === 'block') el.style.display='none'; else el.style.display='block';
}

// Pixel pet
const pet = { mood: 'idle' };
document.addEventListener('click', (e)=>{
  // click pet sprite
  const petEl = document.getElementById('pet-sprite');
  if(e.target === petEl){
    petEl.style.animation = 'pet-bounce 520ms linear';
    setTimeout(()=> petEl.style.animation = '', 520);
    pet.mood = (pet.mood === 'idle' ? 'happy' : 'idle');
    petEl.textContent = pet.mood === 'happy' ? "(^_^)" : "(>'-')>";
  }
});
document.getElementById('pet-feed')?.addEventListener('click', ()=>{
  const el = document.getElementById('pet-sprite'); el.textContent='(=^.^=)'; el.style.animation='pet-bounce 520ms linear'; setTimeout(()=>el.style.animation='',520);
});
document.getElementById('pet-play')?.addEventListener('click', ()=>{
  const el = document.getElementById('pet-sprite'); el.textContent='(^o^)'; el.style.animation='pet-bounce 520ms linear'; setTimeout(()=>el.style.animation='',520);
});

// Tic-Tac-Toe simple
let ttt = { board: Array(9).fill(null), turn: 'x', over:false };
function resetTtt(){ ttt.board = Array(9).fill(null); ttt.turn='x'; ttt.over=false; document.querySelectorAll('#ttt-board .cell').forEach(c=>{ c.className='cell'; c.textContent=''; }); }
document.getElementById('ttt-reset')?.addEventListener('click', resetTtt);
document.querySelectorAll('#ttt-board .cell').forEach(cell=>{
  cell.addEventListener('click', ()=>{
    const i = Number(cell.dataset.i); if(ttt.over || ttt.board[i]) return; ttt.board[i]=ttt.turn; cell.classList.add(ttt.turn); cell.textContent = ttt.turn.toUpperCase();
    if(checkWin(ttt.board, ttt.turn)){ ttt.over=true; setTimeout(()=>alert(ttt.turn.toUpperCase()+ ' 胜利！'), 50); return; }
    if(ttt.board.every(Boolean)){ ttt.over=true; setTimeout(()=>alert('平局'),50); return; }
    ttt.turn = ttt.turn === 'x' ? 'o' : 'x';
  });
});
function checkWin(b, p){ const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]; return lines.some(l=> l.every(i=> b[i]===p)); }

// CRT toggle (adds class to body)
let crtOn=false;
function toggleCrt(){ crtOn = !crtOn; document.documentElement.classList.toggle('crt-on', crtOn); }

// 绑定一个快捷键：按 C 切换 CRT
document.addEventListener('keydown', (e)=>{ if(e.key.toLowerCase()==='c') toggleCrt(); });
// Wallpaper is fixed via CSS to assets/wallpaper.jpg; upload/reset removed.

/* --- 增强桌面真实感：时钟、开始搜索、右键菜单、图标拖拽、个人资料编辑 --- */
// 时钟
function updateClock(){
  const el = document.getElementById('clock'); if(!el) return;
  const d = new Date(); const hh = String(d.getHours()).padStart(2,'0'); const mm = String(d.getMinutes()).padStart(2,'0'); el.textContent = hh + ':' + mm;
}
updateClock(); setInterval(updateClock, 1000);

// Start 菜单搜索
const startSearch = document.getElementById('start-search');
if(startSearch){
  startSearch.addEventListener('input', ()=>{
    const q = startSearch.value.trim().toLowerCase();
    document.querySelectorAll('#start-menu-list li').forEach(li=>{
      li.style.display = li.textContent.toLowerCase().includes(q) ? '' : 'none';
    });
  });
}

// taskbar icons 打开窗口
document.querySelectorAll('.tb-icon').forEach(tb=> tb.addEventListener('click', ()=> openWindow(tb.dataset.target)));

// 桌面右键菜单
const ctx = document.getElementById('desktop-context');
document.getElementById('desktop')?.addEventListener('contextmenu', (e)=>{
  e.preventDefault(); if(!ctx) return; ctx.style.left = e.clientX + 'px'; ctx.style.top = e.clientY + 'px'; ctx.style.display='block';
});
document.addEventListener('click', (e)=>{ if(ctx && !ctx.contains(e.target)) ctx.style.display='none'; });
document.getElementById('ctx-refresh')?.addEventListener('click', ()=> location.reload());
document.getElementById('ctx-personalize')?.addEventListener('click', ()=> openWindow('about-window'));

// 桌面图标不可拖拽（拖拽逻辑已移除以保持真实桌面体验）

// 个人资料编辑（localStorage 保存）
const PROFILE_KEY = 'xp_profile';
function loadProfile(){
  try{ const raw = localStorage.getItem(PROFILE_KEY); if(!raw) return; const p = JSON.parse(raw);
    document.getElementById('profile-name').textContent = p.name || '你好，我是（你的姓名）';
    document.getElementById('profile-title').textContent = p.title || '(你的头衔 / 简短介绍)';
    document.getElementById('profile-bio').textContent = p.bio || '';
    const list = document.getElementById('profile-list'); if(p.items && Array.isArray(p.items)){
      list.innerHTML = ''; p.items.forEach(it=>{ const li = document.createElement('li'); li.textContent = it; list.appendChild(li); });
    }
  }catch(e){}
}
function saveProfileFromForm(){
  const name = document.getElementById('input-name').value;
  const title = document.getElementById('input-title').value;
  const bio = document.getElementById('input-bio').value;
  const p = { name, title, bio, items: Array.from(document.querySelectorAll('#profile-list li')).map(li=>li.textContent) };
  try{ localStorage.setItem(PROFILE_KEY, JSON.stringify(p)); }catch(e){}
  loadProfile(); toggleProfileForm(false);
}
function toggleProfileForm(show){
  const form = document.getElementById('profile-form'); if(!form) return;
  if(show){ form.style.display='block'; document.getElementById('input-name').value = document.getElementById('profile-name').textContent || '';
    document.getElementById('input-title').value = document.getElementById('profile-title').textContent || '';
    document.getElementById('input-bio').value = document.getElementById('profile-bio').textContent || ''; }
  else form.style.display='none';
}
document.getElementById('edit-profile')?.addEventListener('click', ()=> toggleProfileForm(true));
document.getElementById('cancel-profile')?.addEventListener('click', ()=> toggleProfileForm(false));
document.getElementById('save-profile')?.addEventListener('click', saveProfileFromForm);
// Load profile at startup
setTimeout(loadProfile, 100);

// 强制 16:9 屏幕适配（裁切填充 cover）
function fitScreen(){
  const screen = document.getElementById('screen'); if(!screen) return;
  const vw = window.innerWidth; const vh = window.innerHeight;
  const aspect = 16/9;
  let tw = vw; let th = Math.round(vw / aspect);
  if(th > vh){ th = vh; tw = Math.round(vh * aspect); }
  screen.style.width = tw + 'px'; screen.style.height = th + 'px';
}
window.addEventListener('resize', fitScreen);
document.addEventListener('DOMContentLoaded', ()=>{ fitScreen(); }, { once:true });

// 文件上传与展示（仅在浏览器内，不访问主机文件系统）
const uploadBtn = document.getElementById('upload-files');
const fileInput = document.getElementById('file-input');
const filesList = document.getElementById('files-list');
const clearBtn = document.getElementById('clear-files');
if(uploadBtn && fileInput && filesList){
  uploadBtn.addEventListener('click', ()=> fileInput.click());
  fileInput.addEventListener('change', (ev)=>{
    const files = ev.target.files; if(!files) return;
    for(const f of files){
      const entry = document.createElement('div'); entry.style.display='flex'; entry.style.alignItems='center'; entry.style.gap='8px';
      const name = document.createElement('div'); name.textContent = f.name; name.style.flex='1';
      const size = document.createElement('div'); size.textContent = (f.size/1024).toFixed(1)+'KB';
      const openBtn = document.createElement('button'); openBtn.textContent='打开';
      openBtn.addEventListener('click', ()=>{
        // 显示预览（图片）或下载
        if(f.type.startsWith('image/')){
          const reader = new FileReader(); reader.onload = ()=>{
            const img = document.createElement('img'); img.src = reader.result; img.style.maxWidth='100%'; img.style.marginTop='8px';
            // 弹出小预览
            const win = document.getElementById('documents-window'); const content = win.querySelector('.content');
            // remove previous preview
            const prev = content.querySelector('.file-preview'); if(prev) prev.remove();
            const box = document.createElement('div'); box.className='file-preview'; box.appendChild(img); content.appendChild(box);
          }; reader.readAsDataURL(f);
        }else{
          // 触发下载
          const url = URL.createObjectURL(f); const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); setTimeout(()=> URL.revokeObjectURL(url), 1000);
        }
      });
      entry.appendChild(name); entry.appendChild(size); entry.appendChild(openBtn);
      filesList.appendChild(entry);
    }
    fileInput.value = '';
  });
  clearBtn.addEventListener('click', ()=>{ filesList.innerHTML=''; const content = document.getElementById('documents-window').querySelector('.content'); const prev = content.querySelector('.file-preview'); if(prev) prev.remove(); });
}
