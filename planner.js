"use strict";
// Dates are calendar dates, not timestamps. UTC arithmetic avoids DST drift.
const dateMs=d=>Date.parse(d+"T00:00:00Z");
const goodDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(dateMs(d))&&new Date(dateMs(d)).toISOString().slice(0,10)===d;
const addDays=(d,n)=>new Date(dateMs(d)+n*86400000).toISOString().slice(0,10);
const daysBetween=(a,b)=>Math.round((dateMs(b)-dateMs(a))/86400000);
const weekDay=d=>new Date(dateMs(d)).getUTCDay();
const monday=d=>addDays(d,-((weekDay(d)+6)%7));
const repeatLabels={none:"Does not repeat",daily:"Every day",weekdays:"Weekdays",weekly:"Every week",monthly:"Every month"};
function repeatMode(t){return Object.hasOwn(repeatLabels,t.repeat)?t.repeat:"none"}
function datesInPeriod(p){let start=p.length===4?p+"-01-01":p+"-01",next=p.length===4?(+p+1)+"-01-01":new Date(Date.UTC(+p.slice(0,4),+p.slice(5,7),1)).toISOString().slice(0,10);return Array.from({length:Math.max(0,daysBetween(start,next))},(_,i)=>addDays(start,i))}
function lastDayOfMonth(d){return new Date(Date.UTC(+d.slice(0,4),+d.slice(5,7),0)).getUTCDate()}
function taskOccurs(t,d){
 if(!goodDate(t.date)||!goodDate(d)||d<t.date)return false;
 const mode=repeatMode(t);
 if(mode==="none")return d===t.date;
 if(goodDate(t.repeatUntil)&&d>t.repeatUntil)return false;
 if(Array.isArray(t.skippedDates)&&t.skippedDates.includes(d))return false;
 if(mode==="daily")return true;
 if(mode==="weekdays")return weekDay(d)>0&&weekDay(d)<6;
 if(mode==="weekly")return daysBetween(t.date,d)%7===0;
 return +d.slice(8)===Math.min(+t.date.slice(8),lastDayOfMonth(d));
}
function taskOccurrence(t,d){
 const repeating=repeatMode(t)!=="none",due=goodDate(t.dueDate)?(repeating?addDays(d,daysBetween(t.date,t.dueDate)):t.dueDate):"";
 return {...t,date:d,seriesStart:t.date,occurrence:d,repeating,dueDate:due,done:repeating?!!t.completions?.[d]:!!t.done}
}
function tasksFor(d=day){return state.tasks.filter(t=>taskOccurs(t,d)).map(t=>taskOccurrence(t,d))}
function periodTasks(p){return datesInPeriod(p).flatMap(tasksFor)}
function tasksDueOn(d){let result=[];for(let t of state.tasks){if(!goodDate(t.date)||!goodDate(t.dueDate))continue;const occurrence=repeatMode(t)==="none"?t.date:addDays(d,-daysBetween(t.date,t.dueDate));if(taskOccurs(t,occurrence)){const obj=taskOccurrence(t,occurrence);if(obj.dueDate===d)result.push(obj)}}return result}
function dueTasks(p){return datesInPeriod(p).flatMap(tasksDueOn)}
function taskCompletion(id,d,checked){
 const t=state.tasks.find(x=>x.id===id);if(!t||!taskOccurs(t,d))return false;
 if(repeatMode(t)==="none")t.done=checked;
 else{if(!t.completions||typeof t.completions!=="object")t.completions={};if(checked)t.completions[d]=true;else delete t.completions[d]}
 return true
}
function taskRow(t){
 const key=esc(t.id+"-"+t.date),g=state.goals.find(g=>g.id===t.goalId),due=t.dueDate?'<span class="task-due '+(!t.done&&t.dueDate<now?'overdue':'')+'">Due '+esc(dayLabel(t.dueDate))+'</span>':"";
 return `<div class="task planner-task ${t.done?"done":""}"><input type="checkbox" id="t-${key}" data-task="${esc(t.id)}" data-occurrence="${esc(t.date)}" aria-label="Complete ${esc(t.title)}" ${t.done?"checked":""}><label for="t-${key}">${esc(t.title)}${g?'<small>'+esc(g.title)+'</small>':""}${t.repeating||due?'<span class="task-details">'+(t.repeating?'<span class="repeat-label" title="Repeating task">↻ '+esc(repeatLabels[repeatMode(t)])+'</span>':"")+due+'</span>':""}</label><button class="icon-btn" type="button" data-action="edit-task" data-id="${esc(t.id)}" data-occurrence="${esc(t.date)}" aria-label="Edit ${esc(t.title)}">···</button></div>`
}
function taskList(tasks){return tasks.length?tasks.map(taskRow).join(""):`<div class="empty planner-empty">Nothing planned yet.</div>`}
function taskQuickForm(){return `<form class="add-row" id="quickTask"><input name="title" required maxlength="120" placeholder="Add a task" aria-label="New task"><button type="submit" class="primary">+ Add</button></form>`}
let plannerMode="day",deskTab="planner",dueExpanded=false;
function plannerDateBar(label){return `<div class="planner-date-bar"><button type="button" data-action="planner-prev" aria-label="Previous ${plannerMode}">‹</button><div class="planner-date-text"><strong>${esc(label)}</strong><input type="date" id="dayPicker" value="${esc(day)}" aria-label="Task date"></div><button type="button" data-action="planner-next" aria-label="Next ${plannerMode}">›</button><button type="button" class="small-control" data-action="planner-today">Today</button></div>`}
function note(detailed=false){
 const t=tasksFor();
 return `<div class="notebook ${detailed?"planner-notebook":"home-daily"}">${detailed?`<div class="section-head planner-heading"><h2>My planner</h2><button class="primary" data-action="new-task">+ Plan task</button></div>${plannerTabs()}${plannerDateBar(dayLabel(day))}`:`<div class="note-top"><span class="note-date">${dayLabel(day)}</span><input type="date" id="dayPicker" value="${day}" aria-label="Task date"></div><h2>To do</h2>`}
 ${progress(t.filter(x=>x.done).length,t.length)}<div class="task-list">${taskList(t)}</div>${taskQuickForm()}${detailed?'':'<button class="open-planner" data-action="open-planner">Open my planner</button>'}</div>`
}
function plannerTabs(){return `<div class="scope-switch planner-tabs" aria-label="Planner view">${[["day","Daily"],["week","Weekly"],["month","Monthly"]].map(([v,n])=>`<button class="option ${plannerMode===v?"active":""}" data-action="planner-mode" data-value="${v}" aria-pressed="${plannerMode===v}">${n}</button>`).join("")}</div>`}
function weekPlanner(){
 const start=monday(day),end=addDays(start,6),days=Array.from({length:7},(_,i)=>addDays(start,i)),weekTasks=days.flatMap(tasksFor);
 return `<div class="notebook planner-notebook"><div class="section-head planner-heading"><h2>My planner</h2><button class="primary" data-action="new-task">+ Plan task</button></div>${plannerTabs()}${plannerDateBar(dayLabel(start)+" – "+dayLabel(end))}${progress(weekTasks.filter(t=>t.done).length,weekTasks.length)}<div class="week-list">${days.map(d=>{const tasks=tasksFor(d),deadlines=tasksDueOn(d).filter(t=>t.date!==d&&!t.done);return `<section class="week-day ${d===now?"current-day":""}"><div class="week-day-head"><button data-action="planner-date" data-value="${d}" class="date-link">${dayLabel(d)}</button><button data-action="plan-on-date" data-value="${d}" class="small-control" aria-label="Add task for ${dayLabel(d)}">+ Add</button></div>${tasks.length?'<div class="task-list">'+tasks.map(taskRow).join("")+'</div>':'<p class="week-empty">No tasks planned.</p>'}${deadlines.length?'<div class="week-deadline">Due: '+deadlines.map(x=>esc(x.title)).join(", ")+'</div>':""}</section>`}).join("")}</div></div>`
}
function monthPlanner(){
 const first=period+"-01",start=monday(first),days=datesInPeriod(period),count=Math.ceil((days.length+daysBetween(start,first))/7)*7;
 const total=periodTasks(period);
 return `<div class="notebook planner-notebook"><div class="section-head planner-heading"><h2>My planner</h2><button class="primary" data-action="new-task">+ Plan task</button></div>${plannerTabs()}${plannerDateBar(monthLabel(period))}${progress(total.filter(t=>t.done).length,total.length)}<div class="month-calendar"><div class="calendar-weekdays">${["M","T","W","T","F","S","S"].map(x=>'<span>'+x+'</span>').join("")}</div><div class="calendar-days">${Array.from({length:count},(_,i)=>{let d=addDays(start,i),ts=tasksFor(d),ds=tasksDueOn(d).filter(t=>!t.done),done=ts.filter(t=>t.done).length;return `<button class="calendar-day ${d.slice(0,7)!==period?"outside":""} ${d===day?"selected":""} ${d===now?"today":""}" data-action="planner-date" data-value="${d}" aria-label="${dayLabel(d)}, ${ts.length} planned, ${done} complete, ${ds.length} due"><strong>${+d.slice(8)}</strong>${ts.length?`<small class="calendar-task-count">${done}/${ts.length} <span>done</span></small>`:""}${ds.length?`<small class="calendar-due-count">${ds.length} due</small>`:""}</button>`}).join("")}</div></div><div class="calendar-key"><span><i></i> Planned tasks</span><span><i></i> Due dates</span></div><p class="help">Choose any date to open its daily planner.</p></div>`
}
function duePanel(){
 const due=dueTasks(period).filter(t=>!t.done).sort((a,b)=>a.dueDate.localeCompare(b.dueDate)),list=dueExpanded?due:due.slice(0,7);
 return `<section class="panel due-panel"><div class="section-head"><div><h2>Due dates</h2><span class="due-month">${monthLabel(period)}</span></div><button class="primary" data-action="new-task">+ Plan task</button></div>${list.length?`<div class="deadline-list">${list.map(t=>`<button class="deadline-row" data-action="edit-task" data-id="${esc(t.id)}" data-occurrence="${esc(t.date)}"><span class="deadline-date ${t.dueDate<now?"overdue":""}"><strong>${+t.dueDate.slice(8)}</strong><small>${months[+t.dueDate.slice(5,7)-1]?.slice(0,3)}</small></span><span><strong>${esc(t.title)}</strong><small>${t.dueDate<now?"Overdue · ":""}${t.date!==t.dueDate?"Planned "+esc(dayLabel(t.date)):"Planned for due date"}</small></span></button>`).join("")}</div>${due.length>7?`<button class="small-control due-more" data-action="due-more">${dueExpanded?"Show fewer":"Show all "+due.length+" due dates"}</button>`:""}`:'<div class="empty planner-empty"><strong>Nothing due this month.</strong>Add a due date when planning a task.</div>'}</section>`
}
function setPlannerDate(d,mode){
 if(!goodDate(d))return;day=d;period=d.slice(0,7);archiveYear=+period.slice(0,4);if(mode)plannerMode=mode;dueExpanded=false;save();render()
}
function movePlanner(amount){if(plannerMode==="month"){const d=new Date(Date.UTC(+period.slice(0,4),+period.slice(5,7)-1+amount,1));setPlannerDate(d.toISOString().slice(0,10))}else setPlannerDate(addDays(day,amount*(plannerMode==="week"?7:1)))}
function taskModal(id,goalId,occurrenceDate=day){
 const t=state.tasks.find(x=>x.id===id),mode=t?repeatMode(t):"none",repeating=t&&mode!=="none",date=t?.date||occurrenceDate||day;
 modal(t?(repeating?"Edit repeating task":"Edit task"):"Plan a task",`<form><label class="field">Task<input name="title" required maxlength="120" value="${esc(t?.title||"")}" placeholder="What do you need to do?"></label><div class="form-pair"><label class="field">Planned date<input type="date" name="date" required value="${esc(date)}"></label><label class="field">Due date (optional)<input type="date" name="dueDate" value="${esc(t?.dueDate||"")}"></label></div><label class="field">Repeat<select name="repeat" id="taskRepeat">${Object.entries(repeatLabels).map(([v,l])=>`<option value="${v}" ${v===mode?"selected":""}>${l}</option>`).join("")}</select></label><div id="repeatOptions" class="${mode==="none"?"hidden":""}"><label class="field">Repeat until (optional)<input type="date" name="repeatUntil" value="${esc(t?.repeatUntil||"")}"></label><p class="help">Each occurrence has its own checkbox. A due date repeats at the same offset from its planned date.</p></div>${goalSelect(t?.goalId||goalId)}${repeating?`<p class="help">Changes apply to the entire repeating task. You can skip just this occurrence instead.</p><button type="button" data-action="skip-occurrence" data-id="${esc(t.id)}" data-occurrence="${esc(occurrenceDate)}" class="small-control skip-task">Skip ${dayLabel(occurrenceDate)}</button>`:""}${formEnd(t?"delete-task":null,id)}`,f=>{
 const title=String(f.get("title")||"").trim(),d=f.get("date"),due=f.get("dueDate"),repeat=f.get("repeat"),until=repeat==="none"?"":f.get("repeatUntil");
 if(!title)throw Error("Enter a task.");if(!goodDate(d))throw Error("Choose a planned date.");if(due&&(!goodDate(due)||due<d))throw Error("The due date must be on or after the planned date.");if(until&&(!goodDate(until)||until<d))throw Error("Repeat must end on or after the planned date.");
 let completions=t?.completions||{};if(t&&mode==="none"&&repeat!=="none"&&t.done)completions={...completions,[t.date]:true};
 const obj={id:t?.id||uid(),title,date:d,goalId:f.get("goalId")||"",dueDate:due||"",repeat:repeatLabels[repeat]?repeat:"none",repeatUntil:until||"",done:repeat==="none"?(mode==="none"?!!t?.done:!!completions[d]):false,completions,skippedDates:t?.skippedDates||[]};
 if(t)Object.assign(t,obj);else state.tasks.push(obj);toast("Task saved.")
 })
}
function skipOccurrence(id,d){
 const t=state.tasks.find(x=>x.id===id);if(!t||repeatMode(t)==="none"||!taskOccurs(t,d))return;
 modal("Skip this occurrence?",`<p class="sub">Skip “${esc(t.title)}” on ${dayLabel(d)}? The rest of the repeating task will stay on your planner.</p><div class="button-row" style="justify-content:flex-end;margin-top:20px"><button data-action="close-modal">Cancel</button><button class="danger-button" data-action="confirm-skip" data-id="${esc(id)}" data-occurrence="${esc(d)}">Skip this date</button></div>`)
}
function confirmSkip(id,d){let t=state.tasks.find(x=>x.id===id);if(!t)return;t.skippedDates=Array.from(new Set([...(t.skippedDates||[]),d]));$("#modal").close();save();render();toast("Only this occurrence was skipped.")}

function goalTerm(g){return g.term==="short"||g.term==="long"?g.term:g.period?.length===4?"long":"short"}
function goalDone(g){return typeof g.completed==="boolean"?g.completed:!!g.milestones?.length&&g.milestones.every(m=>m.done)}
function goalModal(id,pinId){
 let g=state.goals.find(x=>x.id===id),v=pinId?boardData().vision.find(x=>x.id===pinId):null,term=g?goalTerm(g):v&&boardScope==="year"||goalScope==="long"?"long":"short";
 modal(g?"Edit goal":"Plant a new goal",`<form><label class="field">Goal<input name="title" required maxlength="100" value="${esc(g?.title||v?.title||"")}" placeholder="What would you like to accomplish?"></label><div class="form-pair"><label class="field">Timeframe<select name="term"><option value="short" ${term==="short"?"selected":""}>Short-term</option><option value="long" ${term==="long"?"selected":""}>Long-term</option></select></label><label class="field">Target date (optional)<input type="date" name="targetDate" value="${esc(g?.targetDate||"")}"></label></div><label class="field">Why do you want this?<textarea name="why" placeholder="My reason, in my own words">${esc(g?.why||v?.text||"")}</textarea></label><label class="field">Steps, one per line<textarea name="milestones" placeholder="The first thing to do\nThe next thing">${esc(g?.milestones.map(m=>m.title).join("\n")||"")}</textarea></label><p class="help">Each step you check off makes the dandelion grow.</p>${formEnd(g?"delete-goal":null,id)}`,f=>{
 let title=String(f.get("title")||"").trim();if(!title)throw Error("Enter a goal.");let ms=String(f.get("milestones")||"").split("\n").map(s=>s.trim()).filter(Boolean).map(s=>g?.milestones.find(m=>m.title===s)||{id:uid(),title:s,done:false}),targetDate=f.get("targetDate")||"";
 if(targetDate&&!goodDate(targetDate))throw Error("Choose a valid target date.");
 const fields={title,why:f.get("why"),milestones:ms,term:f.get("term")==="long"?"long":"short",targetDate};
 if(g)Object.assign(g,fields);else{g={...fields,id:uid(),period:v?boardPeriod():period};state.goals.push(g)}
 if(v)v.goalId=g.id;if(goalScope!=="all"&&goalScope!==fields.term)goalScope=fields.term;toast(id?"Goal saved.":"Planted!")
 })
}
function deskTabs(){
 const dueCount=dueTasks(period).filter(t=>!t.done).length;
 return `<div class="scope-switch desk-tabs" aria-label="Desk section">${[["planner","Planner"],["due","Due dates"]].map(([v,label])=>`<button class="option ${deskTab===v?"active":""}" data-action="desk-tab" data-value="${v}" aria-pressed="${deskTab===v}"><span>${label}</span>${v==="due"?`<span class="desk-tab-count" aria-label="${dueCount} unfinished due dates">${dueCount}</span>`:""}</button>`).join("")}</div>`;
}
// the sticky note with up to 3 goals. ones linked to what you're looking at come first
function deskGoals(){
 const planned=deskTab==="due"?dueTasks(period):plannerMode==="week"?Array.from({length:7},(_,i)=>addDays(monday(day),i)).flatMap(tasksFor):plannerMode==="month"?periodTasks(period):tasksFor(day);
 const linked=new Set(planned.filter(t=>!t.done&&t.goalId).map(t=>t.goalId));
 const active=state.goals.filter(g=>!goalDone(g)).sort((a,b)=>Number(linked.has(b.id))-Number(linked.has(a.id))||(a.targetDate||"9999").localeCompare(b.targetDate||"9999"));
 const rows=active.slice(0,3).map(g=>{const {steps,done}=goalSteps(g);return `<button type="button" class="sticky-goal" data-action="open-goal" data-id="${esc(g.id)}"><canvas class="plot-mini" width="26" height="62" data-goal="${esc(g.id)}" aria-hidden="true"></canvas><span><strong>${esc(g.title)}</strong><small>${steps.length?done+" of "+steps.length+" steps":"No steps yet"}</small></span></button>`}).join("");
 return `<aside class="sticky-note"><h2>My goals</h2>${rows||"<p>Nothing planted yet.</p>"}<button type="button" data-action="${active.length?"desk-goals":"new-goal"}">${active.length?"See all my goals":"Plant a goal"}</button></aside>`;
}
function desk(){
 return intro("My desk")+`<div class="desk-top"><section class="paper-planner desk-workspace">${deskTabs()}<div class="desk-tab-content">${deskTab==="due"?duePanel():plannerMode==="week"?weekPlanner():plannerMode==="month"?monthPlanner():note(true)}</div></section><div class="desk-side">${deskGoals()}<canvas id="deskBits" width="372" height="180" aria-hidden="true"></canvas></div></div>`
}
function openGoal(id){const g=state.goals.find(x=>x.id===id);if(!g)return;goalScope=goalTerm(g);go("goals");document.getElementById("goal-"+id)?.scrollIntoView({block:"center",behavior:"smooth"})}
