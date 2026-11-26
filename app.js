(() => {
  'use strict';
  const KEY = 'ledger-expenses-v1';
  const CATEGORIES = [
    { name: 'Food & dining', icon: '☕', color: '#e7a16d', bg: '#fbf1e9' },
    { name: 'Transport', icon: '↗', color: '#7295c0', bg: '#edf2f8' },
    { name: 'Shopping', icon: '◇', color: '#9a83bb', bg: '#f3eff8' },
    { name: 'Bills & utilities', icon: '⌂', color: '#d1aa59', bg: '#f9f5e9' },
    { name: 'Entertainment', icon: '♫', color: '#d17e88', bg: '#faeff0' },
    { name: 'Health', icon: '✚', color: '#65a08b', bg: '#edf6f2' },
    { name: 'Travel', icon: '✈', color: '#669fa4', bg: '#edf6f6' },
    { name: 'Other', icon: '•', color: '#8e978c', bg: '#f0f2ef' }
  ];
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let expenses = load(), toastTimer;
  const now = new Date();
  const fmt = (n) => new Intl.NumberFormat(undefined,{style:'currency',currency:'USD'}).format(n);
  const cat = (name) => CATEGORIES.find(c => c.name === name) || CATEGORIES.at(-1);
  function load(){ try { const x=JSON.parse(localStorage.getItem(KEY)||'[]'); return Array.isArray(x)?x.filter(e=>e&&typeof e.description==='string'&&Number.isFinite(+e.amount)&&e.date):[]; } catch { return []; } }
  function save(){ try { localStorage.setItem(KEY,JSON.stringify(expenses)); } catch { notify('Could not save. Browser storage may be full.'); } }
  function monthKey(date){return date.slice(0,7)}
  function currentMonth(){return `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`}
  function dateLabel(value){const d=new Date(`${value}T12:00:00`);return Number.isNaN(+d)?value:new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',year:'numeric'}).format(d)}
  function notify(text){const el=$('#toast');el.textContent=text;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
  function render(){
    const monthExpenses=expenses.filter(e=>monthKey(e.date)===currentMonth());
    const total=monthExpenses.reduce((s,e)=>s+Number(e.amount),0);
    $('#totalSpent').textContent=fmt(total);$('#monthSpent').textContent=fmt(total);$('#monthNote').textContent=`${monthExpenses.length} ${monthExpenses.length===1?'transaction':'transactions'}`;$('#totalNote').textContent=new Intl.DateTimeFormat(undefined,{month:'long',year:'numeric'}).format(now);
    const totals={};monthExpenses.forEach(e=>totals[e.category]=(totals[e.category]||0)+Number(e.amount));const top=Object.entries(totals).sort((a,b)=>b[1]-a[1])[0];$('#topCategory').textContent=top?top[0]:'—';$('#topNote').textContent=top?`${fmt(top[1])} this month`:'Your spending patterns';
    renderCategories(totals);renderChart();renderRows();
  }
  function renderCategories(totals){const entries=Object.entries(totals).sort((a,b)=>b[1]-a[1]);const host=$('#categoryList');if(!entries.length){host.innerHTML='<div class="cat-empty"><strong>No categories yet</strong><span>Add expenses to see your breakdown.</span></div>';return}const max=entries[0][1];host.innerHTML=entries.map(([name,value])=>{const c=cat(name);return `<div class="category-row"><span class="cat-icon" style="color:${c.color};background:${c.bg}">${c.icon}</span><div><div class="cat-name">${esc(name)}</div><div class="cat-sub">${fmt(value)} <span class="cat-bar"><span style="width:${value/max*100}%;background:${c.color}"></span></span></div></div><strong class="cat-amount">${totalThisMonth()?Math.round(value/totalThisMonth()*100):0}%</strong></div>`}).join('')}
  function totalThisMonth(){return expenses.filter(e=>monthKey(e.date)===currentMonth()).reduce((s,e)=>s+Number(e.amount),0)}
  function renderChart(){const count=Number($('#chartPeriod').value),base=new Date(now.getFullYear(),now.getMonth()-count+1,1);const months=Array.from({length:count},(_,i)=>new Date(base.getFullYear(),base.getMonth()+i,1));const values=months.map(d=>expenses.filter(e=>{const x=new Date(`${e.date}T12:00:00`);return x.getFullYear()===d.getFullYear()&&x.getMonth()===d.getMonth()}).reduce((s,e)=>s+Number(e.amount),0));const host=$('#chartWrap');if(!expenses.length){host.innerHTML='<div class="chart-empty"><span class="empty-chart-icon">⌁</span><strong>Your spending story starts here</strong><span>Add an expense to see your monthly overview.</span></div>';return}
    const w=700,h=205,left=46,right=12,top=14,bottom=30,plotH=h-top-bottom,plotW=w-left-right,max=Math.max(...values,1),step=plotW/count,grid=[0,.5,1];let svg=`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Monthly expense chart">`;
    grid.forEach(t=>{const y=top+plotH*(1-t);svg+=`<line x1="${left}" y1="${y}" x2="${w-right}" y2="${y}" stroke="#eef0ec" stroke-dasharray="3 4"/><text x="${left-9}" y="${y+3}" text-anchor="end" fill="#a3aaa1" font-size="9" font-family="DM Sans">${fmt(max*t).replace(/\.\d\d$/,'')}</text>`});
    let points=[];values.forEach((v,i)=>{const x=left+step*i+step/2,y=top+plotH-(v/max)*plotH;points.push(`${x},${y}`);const barH=Math.max(0,top+plotH-y);const label=new Intl.DateTimeFormat(undefined,{month:'short'}).format(months[i]);svg+=`<rect x="${x-step*.22}" y="${y}" width="${step*.44}" height="${barH}" rx="4" fill="${i===count-1?'#4f8460':'#c6d9c8'}"/><text x="${x}" y="${h-7}" text-anchor="middle" fill="#9ba39a" font-size="9" font-family="DM Sans">${label}</text>`});
    svg+='</svg>';host.innerHTML=svg;$('#chartSubtitle').textContent=`${count} month${count>1?'s':''} of your activity`;
  }
  function renderRows(){const term=$('#searchInput').value.trim().toLowerCase(),filter=$('#categoryFilter').value;const list=[...expenses].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id)).filter(e=>(filter==='all'||e.category===filter)&&(!term||`${e.description} ${e.category} ${e.date}`.toLowerCase().includes(term)));const body=$('#transactionRows'),empty=$('#transactionEmpty'),table=$('.table-scroll'),footer=$('#tableFooter');
    $('#categoryFilter').innerHTML='<option value="all">All categories</option>'+CATEGORIES.filter(c=>expenses.some(e=>e.category===c.name)).map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');if(filter!=='all')$('#categoryFilter').value=filter;
    table.style.display=list.length?'block':'none';empty.style.display=list.length?'none':'block';if(!expenses.length){empty.querySelector('strong').textContent='No expenses yet';empty.querySelector('p').innerHTML='When you add an expense, it will show up here.<br>Start by recording your first one.'}else if(!list.length){empty.querySelector('strong').textContent='No matching expenses';empty.querySelector('p').textContent='Try a different search or category filter.';empty.querySelector('.button').style.display='none'}else empty.querySelector('.button').style.display='inline-flex';
    body.innerHTML=list.map(e=>{const c=cat(e.category);return `<tr><td><div class="description-cell"><span class="transaction-icon" style="color:${c.color};background:${c.bg}">${c.icon}</span>${esc(e.description)}</div></td><td><span class="category-pill">${esc(e.category)}</span></td><td>${dateLabel(e.date)}</td><td class="align-right amount-cell">${fmt(Number(e.amount))}</td><td><div class="row-actions"><button class="row-action" data-edit="${esc(e.id)}" title="Edit expense" aria-label="Edit ${esc(e.description)}">✎</button><button class="row-action" data-delete="${esc(e.id)}" title="Delete expense" aria-label="Delete ${esc(e.description)}">×</button></div></td></tr>`}).join('');footer.textContent=list.length?`Showing ${list.length} ${list.length===1?'expense':'expenses'}`:'';
  }
  function openForm(item){const form=$('#expenseForm');form.reset();$('#expenseForm').dataset.edit=item?.id||'';$('#expenseDialog h2').textContent=item?'Edit expense':'Add an expense';$('#description').value=item?.description||'';$('#amount').value=item?.amount??'';$('#category').value=item?.category||CATEGORIES[0].name;$('#date').value=item?.date||new Date().toISOString().slice(0,10);$('#expenseDialog').showModal();setTimeout(()=>$('#description').focus(),50)}
  function csv(){if(!expenses.length){notify('Add an expense before exporting.');return}const rows=[['Description','Category','Date','Amount'],...expenses.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.description,e.category,e.date,Number(e.amount).toFixed(2)])];const content=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\r\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/csv;charset=utf-8'}));a.download=`ledger-expenses-${currentMonth()}.csv`;a.click();URL.revokeObjectURL(a.href);notify('Your CSV export is ready.')}
  $('#todayLabel').textContent=new Intl.DateTimeFormat(undefined,{weekday:'short',month:'short',day:'numeric'}).format(now);$('#category').innerHTML=CATEGORIES.map(c=>`<option value="${esc(c.name)}">${esc(c.name)}</option>`).join('');
  ['#addTop','#addMobile','#emptyAdd'].forEach(s=>$(s).addEventListener('click',()=>openForm()));$('#chartPeriod').addEventListener('change',renderChart);$('#searchInput').addEventListener('input',renderRows);$('#categoryFilter').addEventListener('change',renderRows);$('#exportBtn').addEventListener('click',csv);$('#settingsBtn').addEventListener('click',()=>$('#settingsDialog').showModal());document.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>b.closest('dialog').close()));
  $('#expenseForm').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget,id=f.dataset.edit;const entry={id:id||`${Date.now()}-${Math.random().toString(36).slice(2,8)}`,description:$('#description').value.trim(),amount:Math.round(Number($('#amount').value)*100)/100,category:$('#category').value,date:$('#date').value};if(!entry.description||!Number.isFinite(entry.amount)||entry.amount<=0||!entry.date){notify('Check the details and try again.');return}if(id)expenses=expenses.map(x=>x.id===id?entry:x);else expenses.push(entry);save();render();$('#expenseDialog').close();notify(id?'Expense updated.':'Expense saved.')});
  $('#transactionRows').addEventListener('click',e=>{const edit=e.target.closest('[data-edit]'),del=e.target.closest('[data-delete]');if(edit){const item=expenses.find(x=>x.id===edit.dataset.edit);if(item)openForm(item)}if(del){expenses=expenses.filter(x=>x.id!==del.dataset.delete);save();render();notify('Expense deleted.')}});
  $('#clearData').addEventListener('click',()=>{if(!expenses.length){notify('There are no expenses to delete.');return}if(confirm('Delete all expenses saved in this browser? This cannot be undone.')){expenses=[];save();render();$('#settingsDialog').close();notify('All expenses deleted.')}});
  render();
})();
