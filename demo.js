'use strict'
const page=document.body.className, el=id=>document.getElementById(id), shell=el('example')
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const label=s=>'<small>'+s+'</small>', heading=(tag,h,body)=>label(tag)+'<h1>'+h+'</h1><p>'+body+'</p>'
const result=(tag,main,note)=>'<div class="result">'+label(tag)+'<strong>'+esc(main)+'</strong><p>'+esc(note)+'</p></div>'
const line=(a,b)=>'<div class="line"><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>'
const image=(id,text)=>'<img src="'+id+'.jpg" alt="'+text+'">'
const tabset=(data,s)=>'<div class="choose">'+data.map((t,i)=>'<button data-tab="'+i+'" aria-pressed="'+(s===i)+'">'+t+'</button>').join('')+'</div>'
const table=(head,rows)=>'<div class="table" role="region" aria-label="Example records" tabindex="0"><table><thead><tr>'+head.map(s=>'<th scope="col">'+s+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
function download(title,rows,plain=false){
 const quote=x=>{let t=String(x);if(/^[\s\u0000-\u001f]*[=+@-]/.test(t))t="'"+t;return '"'+t.replaceAll('"','""')+'"'}
 const str=plain?rows:'\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([str],{type:plain?'text/plain;charset=utf-8':'text/csv;charset=utf-8'}))
 a.download=title+(plain?'.txt':'.csv');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function view(hero,title,explain,actions,contents){
 shell.innerHTML='<section class="scene">'+hero+'</section><section class="play" id="try"><div class="bar"><h2>'+title+'</h2><div class="actions">'+actions+'</div></div><p class="how">'+explain+'</p>'+contents+'<div class="status" id="summary" role="status"></div><p class="note">Use fictional data only. Your changes stay on this page until you leave or reset it.</p></section>'
}
function controls(name='Save CSV'){return '<button id="reset">Reset</button><button class="save" id="save">'+name+' ↓</button>'}
function story(title,copy){document.querySelector('.story h1').textContent=title;document.querySelector('.story>p').textContent=copy}
const go='<a class="go" href="#try">Try a change ↓</a>'
function tabs(change){document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>change(Number(b.dataset.tab)))}
function mark(index){document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.tab===index)))}
function target(v,txt){el(v).textContent=txt}
const input=(a,r,c,t,len=28)=>'<input type="text" data-row="'+r+'" data-col="'+c+'" aria-label="'+t+' row '+(r+1)+'" value="'+esc(a)+'" maxlength="'+len+'" spellcheck="false" autocomplete="off">'
function edits(rows,update){
 document.querySelectorAll('input[data-row],select[data-row]').forEach(d=>d.oninput=()=>{rows[+d.dataset.row][+d.dataset.col]=d.value;update()})
}
function orders(){
 const sets=[
 [['00041','Wave · A3','2'],['00041','Wave · A3 ','2'],['00041','Field · A4','1'],['00042','Wave · A3','3'],['00042','Wave · A3','4'],['00043','Field · A4','0'],['00044','Field · A4','1']],
 [['00079','Wave · A3','2'],['00079','Wave · A3 ','2'],['00080','Field · A4','3'],['00080','Field · A3','1']],
 [['00118','Field · A4','3'],['00118','Field · A4',''],['00119','Wave · A3','0'],['00120','Wave · A3','2']]]
 let rows,current=0,review
 view('<div class="art wall"><figure>'+image('wave','The Great Wave, an A3 print in this order')+'<figcaption>01 &nbsp; Wave · A3</figcaption></figure><figure>'+image('field','Wheat Field, the A4 print')+'<figcaption>02 &nbsp; Wheat Field &nbsp; / &nbsp; A4</figcaption></figure></div><div class="story">'+heading('Print orders &nbsp; / &nbsp; Packing list','What goes<br>in the box?','The export lists the same print twice. A stray space after the size makes one line look new.')+'<div id="live"></div>'+go+'</div>',
 'Check the order lines','In the first example, change the quantity on line 5 from 4 to 3. This shop expects one line per order, print and size. Outer spaces are ignored. Letter case and sizes matter.',
 '<button id="add">Add row</button>'+controls('Save review')+'<button id="clean">Packing list ↓</button>',tabset(['Conflicting counts','Trailing space','Missing quantity'],0)+'<div id="grid"></div>')
 function update(){
 const parsed=rows.map(([ref,item,q])=>[ref.trim(),item.trim(),/^\d{1,7}$/.test(q.trim())?Number(q):null])
 let units=0,hold=0,dupes=0
 review=parsed.map(([ref,item,q],i)=>{
 const group=parsed.filter(x=>x[0]===ref&&x[1]===item)
 let verdict=!ref||!item||q===null?'Incomplete':group.some(x=>x[2]!==q)?'Check quantity':group[0]!==parsed[i]?'Repeat':'Pack'
 let keep=verdict==='Pack'
 if(keep)units+=q;else if(verdict==='Repeat')dupes++;else hold++
 target('d'+i,verdict);el('d'+i).className=keep?'yes':verdict==='Repeat'?'muted':'no'
 target('u'+i,keep?q:'—')
 return [i+1,...rows[i],ref,item,verdict,keep?q:'']
 })
 if(current!==0||rows.length!==7||rows[1][1]!=='Wave · A3 '||rows[0][1]!=='Wave · A3')story('What goes in the box?','Only lines marked Pack count towards this list. Check the source before resolving conflicting quantities.')
 else story('What goes in the box?','The export lists the same print twice. A stray space after the size makes one line look new.')
 let a=units+(units===1?' print':' prints')+' to pack',b=dupes+(dupes===1?' repeat':' repeats')+' excluded. '+(hold?hold+(hold===1?' line needs':' lines need')+' a quantity or item check.':'No lines on hold.')
 el('live').innerHTML=result('After review',a,b)
 target('summary',a+' · '+b);el('add').disabled=rows.length>=60
 }
 function draw(){
 el('grid').innerHTML=table(['Line','Order','Print and size','Qty','Decision','Pack'],rows.map((r,i)=>[i+1,input(r[0],i,0,'Order'),input(r[1],i,1,'Item'),input(r[2],i,2,'Quantity',7),'<b id="d'+i+'"></b>','<b id="u'+i+'"></b>']))
 edits(rows,update);update()
 }
 function choose(i){current=i;mark(i);rows=sets[i].map(r=>r.slice());draw()}
 tabs(choose);choose(0);el('add').onclick=()=>{if(rows.length>=60)return;rows.push(['','','']);draw();el('grid').querySelector('input[data-row="'+(rows.length-1)+'"]').focus()}
 el('reset').onclick=()=>choose(current)
 el('save').onclick=()=>download('order-review',[['Line','Original order','Original item','Original quantity','Order','Print and size','Decision','Pack'],...review])
 el('clean').onclick=()=>download('packing-list',[['Order','Print and size','Units'],...review.filter(r=>r[6]==='Pack'&&r[7]>0).map(r=>[r[4],r[5],r[7]])])
}
function lessons(){
 let rows,report,current
 const base=[['Mia','5','4','A','3','',''],['Jon','0','4','5','3','',''],['Liv','A','A','A','A','',''],['Ari','4','5','5','4','','']]
 view('<div class="story">'+heading('Painting class &nbsp; / &nbsp; Attendance','Mia missed<br>one lesson.','Her scores add up to 12. Should her report divide by three lessons or four?')+'<div class="stats" id="live"></div>'+go+'</div><div class="art study">'+image('field','Wheat Field with Cypresses, the painting used for lesson three')+'<div>'+label('Lesson 03 &nbsp; / &nbsp; Colour study')+'<i>Wheat Field with Cypresses</i></div></div>',
 'Class register','Use 0–5 for an attended class, A for absence and a dash for a future lesson. Try changing Mia’s A to 0. The count changes even though her points stay the same.',
 '<button id="add">Add learner</button>'+controls('Save report'),tabset(['One absence','Scored zero','No scores yet'],0)+'<div id="grid"></div>')
 function calc(a){let all=a.filter(x=>x!==''),present=all.filter(x=>x!=='A'),points=present.reduce((s,v)=>s+Number(v),0)
 return [present.length,all.length,all.length?(100*present.length/all.length).toFixed(1)+'%':'—',present.length?(points/present.length).toFixed(2):'—',all.length?(points/all.length).toFixed(2):'—']}
 function update(){
 report=rows.map((r,i)=>{let a=calc(r.slice(1));a.slice(2).forEach((x,k)=>target('m'+i+'-'+k,x));return [...r,...a]})
 const a=calc(rows.flatMap(r=>r.slice(1))),m=report[0]
 const missing=m[8]-m[7],points=rows[0].slice(1).reduce((s,x)=>s+Number(x==='A'?0:x),0)
 story(!m[8]?'No marks yet.':missing===1?'Mia missed one lesson.':missing?'Mia missed '+missing+' lessons.':'Mia attended every recorded class.',!m[8]?'Add a score to see the first average.':!m[7]?'No attended lessons. The present-only mean is undefined.':missing?'Her scores add up to '+points+'. Should her report divide by '+m[7]+' or '+m[8]+'?':'A score of zero counts as attendance. Both averages now use the same number of records.')
 el('live').innerHTML='<div><strong>'+m[10]+'</strong>When present</div><div><strong>'+m[11]+'</strong>Absences as zero</div>'
 const text='Class total · '+a[0]+' attended out of '+a[1]+' recorded · '+a[2]+' attendance · Means '+a[3]+' and '+a[4]
 target('summary',text);el('add').disabled=rows.length>=40
 }
 function draw(){
 el('grid').innerHTML=table(['Learner','L1','L2','L3','L4','L5','L6','Attendance','If present','A as 0'],rows.map(([n,...a],i)=>[n,...a.map((v,k)=>'<select aria-label="'+n+' lesson '+(k+1)+'" data-row="'+i+'" data-col="'+(k+1)+'">'+['','A','0','1','2','3','4','5'].map(x=>'<option value="'+x+'" '+(x===v?'selected':'')+'>'+(x||'–')+'</option>').join('')+'</select>'),...[0,1,2].map(k=>'<b class="yes" id="m'+i+'-'+k+'"></b>')]))
 edits(rows,update);update()
 }
 function choose(i){current=i;mark(i);rows=base.map(r=>r.slice());if(i===1)rows[0][3]='0';if(i===2)rows.forEach(r=>r.fill('',1));draw()}
 tabs(choose);choose(0);el('add').onclick=()=>{if(rows.length>=40)return;rows.push(['Student '+(rows.length+1),'','','','','','']);draw();el('grid').querySelector('select[data-row="'+(rows.length-1)+'"]').focus()}
 el('reset').onclick=()=>choose(current)
 el('save').onclick=()=>download('class-report',[['Learner','L1','L2','L3','L4','L5','L6','Attended','Recorded','Attendance','If present','A as zero'],...report,['Class total','','','','','','',...calc(rows.flatMap(r=>r.slice(1)))]])
}
function books(){
 const book=name=>'<div class="book">'+image('blossom','')+'<span>'+name+'<i>in Bloom</i></span></div>'
 view('<div class="art volumes">'+book('Ivy')+book('Leo')+'<p>Order 1042 &nbsp; / &nbsp; Ivy × 2 &nbsp; · &nbsp; Leo × 1</p></div><div class="story">'+heading('Personalised books &nbsp; / &nbsp; Page check','The wrong name<br>on page ten','Two 24-page books can have the right page count and still go to print with a mix-up.')+'<div id="live"></div>'+go+'</div>',
 'Check the page labels','Each line is a book code, a page number and a printed name. A is Ivy and B is Leo. Edit B,10,Ivy to B,10,Leo to clear the first hold. This example checks text only.',
 controls('Save page map'),tabset(['Wrong name','Missing leaf','Duplicate page','Unknown book','All clear'],0)+'<div class="twocol"><div><label for="raw">Page manifest · up to 120 rows</label><textarea spellcheck="false" id="raw" maxlength="4800"></textarea></div><div id="issues" aria-live="polite"></div></div>')
 let current,report
 function update(){
 const lines=el('raw').value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean),bad=[],map=new Map()
 report=[]
 if(lines.length>120)bad.push('More than 120 labels supplied. Only the first 120 are shown.')
 lines.slice(0,120).forEach((s,i)=>{
 let z=s.split(',').map(x=>x.trim()),[key,num,name]=z
 if(z.length!==3||!['A','B'].includes(key)||!/^([1-9]|1[0-9]|2[0-4])$/.test(num)||!name){
 bad.push('Line '+(i+1)+' · unexpected label “'+s+'”');report.push(['','','',s,'Unexpected']);return}
 let at=key+num;if(!map.has(at))map.set(at,[]);map.get(at).push(name)
 })
 for(let [key,who] of [['A','Ivy'],['B','Leo']])for(let i=1;i<=24;i++){
 let names=map.get(key+i)||[],v=!names.length?'Missing':names.length>1?'Repeated '+names.length+' times':names[0]===who?'OK':'Found '+names[0]
 if(v!=='OK')bad.push(who+' · page '+i+' · '+v)
 report.push([key,i,who,names.join(' / '),v])
 }
 const head=bad.length?'Hold for review':'All 48 labels match',note=bad[0]||'Both text manifests are complete. The artwork still needs a separate check.'
 if(bad.length===1&&note==='Leo · page 10 · Found Ivy')story('The wrong name on page ten','Two 24-page books can have the right page count and still go to print with a mix-up.')
 else story(bad.length?'Review the page map':'The names match.','A page label pairs a book code and page number with the expected name. Each position must appear exactly once.')
 el('live').innerHTML=result('Label check',head,note)
 el('issues').innerHTML='<h3>'+head+'</h3>'+(bad.length?bad.map(v=>'<p class="no">'+esc(v)+'</p>').join(''):'<p>'+note+'</p>')+line('Book A','Ivy × 2')+line('Book B','Leo × 1')
 target('summary',lines.length+' labels supplied · '+bad.length+' exceptions · No printing is triggered')
 }
 function choose(i){current=i;mark(i);let a=['A','B'].flatMap(k=>Array.from({length:24},(_,j)=>k+','+(j+1)+','+(k==='A'?'Ivy':'Leo')))
 if(i===0)a[33]='B,10,Ivy';if(i===1)a.splice(20,1);if(i===2)a.push('B,7,Leo');if(i===3)a.push('C,1,Nora')
 el('raw').value=a.join('\n');el('raw').scrollTop=[30,16,40,40,0][i]*24; update()}
 tabs(choose);choose(0);el('raw').oninput=update;el('reset').onclick=()=>choose(current);el('save').onclick=()=>download('page-map',[['Book','Page','Expected','Supplied','Check'],...report])
}
function support(){
 const tickets=[
 ['Return delivered','Tracking says you got my print on Tuesday. When will the money be back on my card?','Your refund will arrive tomorrow.','I can see the parcel arrived on Tuesday. Our team still needs to check the print. I don’t have a refund date yet.','The carrier recorded delivery. The warehouse has not recorded an inspection.'],
 ['Refund approved','You approved the return yesterday. Why is the balance unchanged?','It’s already on its way to your bank.','We approved the return yesterday. I’ll check with payments to see whether the refund has been sent to your card.','Approval is on file. There is no payment receipt yet.'],
 ['Refund sent','I’ve got the refund receipt. Does that mean it’s in my account?','Yes, it’s already back on your card.','The receipt confirms we sent the refund. Your bank can check whether it has posted to your account using the reference on that receipt.','A merchant receipt establishes that the refund was sent. Only the bank can confirm posting.'],
 ['Split parcels','I sent the frame back separately. Do I need to send it again?','Please send the frame and print in the same box.','Thanks for sending the frame separately. Which carrier did you use, and what’s the second tracking number? I can use it to match the two parcels.','The shop accepts split returns. Only the first tracking number is on file.'],
 ['Label only','The label is ready. Has my replacement left the studio?','The courier has collected it.','We’ve printed the label. I’m still waiting for a collection scan before I can confirm it’s on the way.','A label was created. The courier has not confirmed collection.'],
 ['Damaged print','The corner was bent when I opened the tube. Can you send another one?','We’ll ship another today.','I’m sorry your print arrived bent. Could you send a photo of just the damaged corner? Please leave out the shipping label. I’ll check which replacement options are available.','The shop requires evidence of damage and a stock check before promising a replacement.'],
 ['New size','Can I switch to the larger print and keep my approval?','Of course. We’ve reserved the larger one.','I’ll check whether the larger size is in stock and whether your exchange approval carries over.','The size has changed. Availability and approval need a fresh check.'],
 ['Conflicting notes','One email says refunded. The other says under review. Which is right?','It’s definitely been refunded.','I’m sorry we gave you two different updates. I’ll check the payment record before confirming the refund status.','The two notes conflict. Escalate for payment verification.']]
 let current
 view('<div class="art return">'+image('avenue','A Shaded Avenue, the print in the return')+'<p>Return 318 &nbsp; / &nbsp; A Shaded Avenue</p></div><div class="story">'+label('Returns desk &nbsp; / &nbsp; Reply review')+'<h1>“Tracking says you got my print on Tuesday.”</h1><p>The customer wants a refund date. The only confirmed event is a delivery scan.</p><div class="reply">'+label('Suggested reply')+'<p>'+tickets[0][3]+'</p></div><a class="go" href="#try">Read eight replies ↓</a></div>',
 'Review a reply','Choose the last confirmed event or customer request. Every case uses a fictional shop policy. These are prewritten editorial examples.',
 controls('Save reply'),tabset(tickets.map(x=>x[0]),0)+'<div id="case" aria-live="polite"></div>')
 function choose(i){current=i;mark(i);let [name,q,draft,reply,why]=tickets[i];story(i===0?'“Tracking says you got my print on Tuesday.”':'“'+q+'”',i===0?'The customer wants a refund date. The only confirmed event is a delivery scan.':why);document.querySelector('.reply p').textContent=reply;el('case').innerHTML='<blockquote>“'+esc(q)+'”</blockquote><div class="twocol"><div>'+label('Draft to flag')+'<h3>'+esc(draft)+'</h3><p>'+esc(why)+'</p></div><div>'+label('Revised reply')+'<h3 class="yes">'+esc(reply)+'</h3></div></div>';target('summary','Case '+(i+1)+' of '+tickets.length+' · '+name)}
 tabs(choose);choose(0);el('reset').onclick=()=>choose(0);el('save').onclick=()=>download('reply-'+(current+1),tickets[current][3],true)
}
function enrolment(){
 let report,current
 view('<div class="story">'+heading('Garden painting &nbsp; / &nbsp; Workshop 06','The class starts<br>in five hours.','An artist just booked the last place. The usual invitation went out a week ago.')+'<div id="live"></div>'+go+'</div><div class="art calendar">'+image('garden','Garden colour workshop, study after Manet')+'<div class="invite">'+label('Online workshop &nbsp; / &nbsp; UTC')+'<h2>Painting the garden</h2><div id="ticket"></div></div></div>',
 'Build the schedule','Adjust the booking time and payment record. A late registration gets the link and handouts straight away. The model skips reminders that are already past.',
 controls('Save schedule'),tabset(['Five hours left','Early booking','Second instalment','Repeat event','Unexpected charge','Class started'],0)+'<div class="twocol"><div class="settings"><label for="start">Class start · UTC</label><input id="start" type="datetime-local" min="2025-01-01T00:00" max="2035-12-31T23:59"><label for="hours">Hours before class</label><input type="number" id="hours" min="0" max="8760" step="1"><label for="payments">Payment record</label><select id="payments"><option>One payment</option><option>Two planned instalments</option><option>Same payment twice</option><option>Unexpected extra payment</option></select></div><div id="plan" aria-live="polite"></div></div>')
 const fmt=d=>new Date(d).toISOString().slice(0,16).replace('T',' ')
 function update(){
 let start=Date.parse(el('start').value+'Z'),h=el('hours').valueAsNumber,mode=el('payments').selectedIndex,t=3600000,first=start-h*t
 report=[];el('save').disabled=true
 if(!el('start').value||!el('start').validity.valid||!el('hours').validity.valid||!Number.isInteger(h)||!Number.isFinite(start)){target('summary','Enter a valid time and a whole number of hours from 0 to 8760.');target('plan','Check the booking details.');story('Check the time','Choose the start time and the number of hours before class.');target('live','Schedule paused');target('ticket','No valid start');return}
 let now=first,release=Math.max(now,start-168*t),note=['One payment on record.','The agreed second payment stays on this booking.','Ignore the duplicate payment notice.','Flag the extra payment for review. Keep the original booking.'][mode]
 if(h>0){report.push(['Welcome',fmt(first)],['Class link',fmt(release)],['Handout access',fmt(release)])
 if(h>168)report.push(['One-week reminder',fmt(start-168*t)])
 if(h>24)report.push(['One-day reminder',fmt(start-24*t)])
 report.sort((a,b)=>a[1].localeCompare(b[1]))
 }else report.push(['Manual review',fmt(start)])
 story(h===5?'The class starts in five hours.':h===0?'Class has started.':'Class starts in '+h+(h===1?' hour.':' hours.'),h===5?'An artist just booked the last place. The usual invitation went out a week ago.':h===0?'Check with the teacher before admitting a late arrival.':h<=168?'The usual invitation time has passed. The booking needs the class link now.':'The class link and handouts are due one week before the workshop.')
 el('live').innerHTML=result('Proposed action',h===0?'Check with the teacher':h<=168?'Give access at booking':'Schedule access',h>0?'One welcome. '+note:'The workshop is underway. Pause automatic messages.')
 el('ticket').innerHTML=line('Class',fmt(start))+line('Link and files',h?fmt(release):'On hold')
 el('plan').innerHTML=label('Proposed actions · UTC')+report.map(r=>line(...r)).join('')+'<p>'+esc(note)+'</p>'
 target('summary',h?(h<=24?'Skip elapsed reminders. ':'')+'One welcome planned · No messages sent':'Manual review · No automatic welcome or access')
 el('save').disabled=false
 }
 function choose(i){current=i;mark(i);el('start').value='2027-02-06T17:00';el('hours').value=[5,240,240,48,12,0][i];el('payments').selectedIndex=[0,0,1,2,3,0][i];update()}
 tabs(choose);choose(0);['start','hours','payments'].forEach(k=>el(k).oninput=()=>{mark(-1);update()});el('reset').onclick=()=>choose(current)
 el('save').onclick=()=>download('class-schedule',[['Action','Proposed UTC','Class UTC','Payment example'],...report.map(r=>[...r,el('start').value,el('payments').selectedOptions[0].text])])
}
;({orders,lessons,books,support,enrolment})[page]()

