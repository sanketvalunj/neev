/* One assessment context and a consistent, task-oriented journey. */
let neevActiveSnapshot=null,neevGeneratedFingerprint=null,neevDraftChanged=false;
function neevFingerprint(){return JSON.stringify([m1.files,m1.opening,m1.reserved])}
function neevTrackDraft(){
 const active=mA();
 if(active!==neevActiveSnapshot){neevActiveSnapshot=active;neevGeneratedFingerprint=active?neevFingerprint():null}
 neevDraftChanged=!!active&&neevGeneratedFingerprint!==neevFingerprint();
}
function neevAssessmentContext(){
 const a=mA();
 if(!a)return '<button class="context-link" onclick="mGoData(\'Data sources\')">Set up assessment</button>';
 return '<div class="assessment-context"><span class="assessment-source">'+(a.sample?'Sample data':'Imported data')+'</span><span class="assessment-date">As of '+esc(cfLong(a.asof))+'</span>'+(neevDraftChanged?'<button class="context-link draft-link" onclick="mGoData(\'Assessment readiness\')">Unapplied data changes</button>':'')+'</div>';
}
function neevOpenCash(section='Forecast',insight=''){
 if(section==='Insights'&&insight){const allowed=cfRoleReports[neevRole()]||cfRoleReports.owner;if(!allowed.includes(insight))insight=allowed.includes('income')?'income':allowed[0]}
 cf.section=section;cf.insight=insight;cf.insightCategory='';cf.presentation=false;cf.offset=null;
 if(section==='Forecast')cf.mode='overview';
 go('cash');render();
}
function cfOpenScenario(){
 m5sync();let selected=cfScenario();sim={...selected};tab.scenario='What-if simulator';go('scenario');render();
}
/* Group rather than delete Data Centre capabilities. Existing links retain exact tab keys. */
const neevDataGroups=[
 {label:'Sources',items:['Data sources','Privacy & Consent']},
 {label:'Records',items:['Manage records','Transactions']},
 {label:'Review',items:['Validation','Reconciliation','Data trust']},
 {label:'Assessment',items:['Assessment readiness']}
];
const neevDataDescriptions={'Data sources':'Add financial records and reconcile available cash.','Privacy & Consent':'Choose the sources you allow this demo to process.','Manage records':'Add or update individual records.','Transactions':'Review cash movements and classifications.','Validation':'Resolve issues before generating an assessment.','Reconciliation':'Compare bank receipts, invoice totals and GST records.','Data trust':'Understand the quality and completeness of your records.','Assessment readiness':'Generate or refresh the assessment used across Neev.'};
dataPage=function(){
 let g=neevDataGroups.find(x=>x.items.includes(tab.data))||neevDataGroups[0];if(!g.items.includes(tab.data))tab.data=g.items[0];
 let t=tab.data,body=t==='Data sources'?card('',mUploadUI()):t==='Manage records'?recManager():t==='Transactions'?mTransactions():t==='Validation'?mValidation():t==='Reconciliation'?mReconcile():t==='Data trust'?mTrust():t==='Privacy & Consent'?mPrivacy():mReady();
 let groupnav='<nav class="tabs unified-data-tabs" aria-label="Data centre stages">'+neevDataGroups.map(x=>'<button class="tab '+(x===g?'active':'')+'" aria-current="'+(x===g?'page':'false')+'" onclick="mGoData('+cfQ(x.items[0])+')">'+esc(x.label)+'</button>').join('')+'</nav>';
 let subnav=g.items.length>1?'<nav class="unified-subtabs" aria-label="Data centre views">'+g.items.map(x=>'<button class="'+(x===t?'active':'')+'" aria-current="'+(x===t?'page':'false')+'" onclick="mGoData('+cfQ(x)+')">'+esc(x)+'</button>').join('')+'</nav>':'';
 let next=t==='Data sources'?['Review records','Validation']:t==='Validation'||t==='Reconciliation'||t==='Data trust'?['Assessment readiness','Assessment readiness']:t==='Manage records'||t==='Transactions'?['Review validation','Validation']:null;
 return head('Data centre',neevDataDescriptions[t])+groupnav+subnav+(neevDraftChanged?'<div class="unified-draft">Changes are in draft. Generate an assessment to update financial results across the workspace.</div>':'')+body+(next?'<div class="unified-next"><span>'+ (next[1]==='Validation'?'Check your records before generating an assessment.':'Ready to update your financial assessment?')+'</span>'+btn(next[0],"mGoData("+JSON.stringify(next[1])+")",true)+'</div>':'');
};
/* Dashboard is an entry point to evidence, not another copy of every module. */
function neevKpi(label,value,detail,action){
 return '<button type="button" class="card kpi unified-kpi" onclick="'+esc(action)+'"><span class="kpi-top">'+esc(label)+'</span><strong class="number">'+esc(value)+'</strong><span class="sub">'+esc(detail)+'</span></button>';
}
overview=function(){
 let a=mA();if(!a)return head('Business overview','Set up a financial assessment.')+mNoData();
 let risks=m3risks(a).filter(x=>x.severity==='High'||x.severity==='Medium');
 let next=risks.length?'Review financial risks':'Explore cash flow',action=risks.length?"go('risk')":"neevOpenCash('Forecast')";
 let summary=mActiveNote().replace(btn('See assessment',"go('risk')",true),'');
 return head('Business overview','Financial position as of '+cfLong(a.asof))+summary+
 '<div class="kpis unified-overview-kpis">'+neevKpi('Available cash',mMoney(a.opening),'Reconciled cash balance',"neevOpenCash('Forecast')")+neevKpi('Monthly operating receipts',mMoney(a.rev),a.last?.month||'No observed month',"neevOpenCash('Insights','flow')")+neevKpi('Funding gap',mMoney(a.gap),'Working capital estimate',"m3go('Funding overview')")+neevKpi('Credit readiness',a.score===null?'Not available':a.score+' / 100','Illustrative readiness score',"m4open('Score')")+'</div>'+
 '<div class="unified-overview-grid">'+card('Cash flow performance',mChartFlow()+'<div class="unified-card-actions">'+btn('Open cash flow',"neevOpenCash('Forecast')",true)+'</div>')+
 card('Priority financial signals',(risks.length?risks.slice(0,4).map(x=>'<div class="unified-signal"><div><strong>'+esc(x.title)+'</strong><p>'+esc(x.evidence)+'</p></div>'+status(x.severity,m3tone(x.severity))+'</div>').join(''):'<p>No high or medium risk flags in available records.</p>')+'<div class="unified-card-actions">'+btn(next,action,true)+'</div>')+'</div>'+
 '<div class="unified-overview-grid balanced">'+card('Next steps','<div class="unified-action-list">'+row('bank','Review working capital','See liquidity and funding requirements','',"m3go('Funding overview')")+row('route','Build an improvement plan','Explore practical readiness changes','',"go('plan')")+row('sliders','Test a scenario','Compare projected cash against the baseline','',"m5go('What-if simulator')")+'</div>')+
 card('Assessment data','<div class="unified-source-summary"><strong>'+a.q.coverage+' of 5 sources</strong><span>'+a.rows.length+' usable records</span></div><div class="between"><span>Data confidence</span><strong>'+a.q.score+'%</strong></div><div class="bar"><i style="width:'+a.q.score+'%"></i></div><p class="small">Data quality is separate from credit readiness.</p><div class="unified-card-actions">'+btn('Review data',"mGoData('Data trust')",true)+'</div>')+'</div>';
};
/* Keep the review step inside onboarding rather than unexpectedly entering the workspace. */
onboarding=function(r){
 const i=onboardRoutes.indexOf(r),titles=['Business profile','Data permissions','Add financial records','Review and generate'],desc=['Tell us which business you are assessing.','Select sources before importing CSV records.','Use the sample records or upload your own synthetic CSVs.','Resolve critical errors, then generate your business health assessment.'];
 const review=i===3,checks=mChecks();
 let body=i===0?mProfile():i===1?mPermissionUI():i===2?mUploadUI(): (checks.issues.length?mValidation():'')+mReady();
 if(review)body=body.replace(btn('Review issues',"mGoData('Validation')",true),'');
 return publicHeader()+'<main id="main" class="auth-wrap m1-onboard unified-onboard"><div class="card"><div class="unified-step-head"><span>Business setup</span><span>Step '+(i+1)+' of 4</span></div><div class="steps">'+['Profile','Permissions','Records','Review'].map((x,j)=>'<div class="step '+(j<=i?'active':'')+'"><i></i>'+x+'</div>').join('')+'</div><h1>'+titles[i]+'</h1><p class="unified-onboard-desc">'+desc[i]+'</p>'+body+'<div class="between unified-onboard-footer">'+btn(i?'Back':'Back to sign in',"go('"+(i?onboardRoutes[i-1]:'login')+"')",true)+(i<3?btn('Continue','mNext('+i+')'):'')+'</div></div></main>';
};
const neevPriorDemo=startDemo;startDemo=function(){cfAccountSelection.clear();cf.section='Forecast';cf.mode='overview';cf.period='weekly';cf.scenario='base';cf.offset=null;cf.presentation=false;tab={};neevPriorDemo()};
landOpen=function(page,section){if(!mA())startDemo();if(page==='cash'){neevOpenCash('Forecast');return}if(section)tab[page]=section;go(page)};
/* Marketing and workspace use the same visual language. */
landing=function(){
 return '<div class="land-root unified-landing">'+landHeader()+'<main id="main"><section class="land-hero"><div class="land-wrap land-hero-inner"><div class="land-hero-copy"><h1>Understand your business finances.</h1><p>Review cash flow, identify risks and prepare for credit using one connected financial workspace.</p><div class="land-cta-row">'+landButton('Get started',"go('login')")+landButton('Explore demo','startDemo()','outline')+'</div><p class="unified-landing-note">Interactive prototype · synthetic business data</p></div><div class="land-hero-art"><div class="land-device">'+heroPreview()+'</div><div class="land-hero-caption">Sample business overview</div></div></div></section><section class="land-section land-wrap" id="product"><div class="land-section-intro"><h2>Explore the workspace</h2></div><div class="land-product-tabs" role="tablist" aria-label="Product views">'+landFeatures.map((f,i)=>'<button role="tab" id="land-product-tab-'+i+'" aria-controls="land-feature-panel" aria-selected="'+(i===landFeatureIndex)+'" tabindex="'+(i===landFeatureIndex?0:-1)+'" class="land-product-tab '+(i===landFeatureIndex?'active':'')+'" onclick="chooseLandFeature('+i+')" onkeydown="landTabKeys(event,'+i+')">'+ic(f.icon)+esc(f.title)+'</button>').join('')+'</div><div class="land-feature-panel" id="land-feature-panel" role="tabpanel" aria-labelledby="land-product-tab-'+landFeatureIndex+'">'+landFeatureBody(landFeatureIndex)+'</div></section><section class="land-wrap unified-process" id="how-it-works"><h2>How it works</h2><div class="unified-steps">'+[['Add records','Set your profile, permissions and financial records.'],['Understand the assessment','Review cash flow, liquidity, risks and credit readiness.'],['Plan what comes next','Explore improvements and test cash-flow scenarios.']].map(([t,d])=>'<article><h3>'+t+'</h3><p>'+d+'</p></article>').join('')+'</div></section><section class="land-wrap unified-trust" id="trust"><h2>Data and privacy</h2><p>Use synthetic records only. Financial records are processed in your browser for this prototype. Imported data and changes last for the current session; the demo does not connect to banks, lenders or credit bureaus.</p></section><section class="land-wrap unified-faq" id="faq"><h2>Common questions</h2><details><summary>Can I explore without importing records?</summary><p>Yes. Open the sample business to explore the complete workspace.</p></details><details><summary>Is a readiness score a loan approval?</summary><p>No. This is an illustrative assessment using available records, not an approval or calibrated default probability.</p></details></section></main><footer class="unified-land-footer"><div class="land-wrap">'+logo()+'<span>MSME financial resilience · FT-06 prototype</span><a href="#login">Open workspace</a></div></footer></div>';
};
/* Enforce a consistent active assessment banner and meaningful next action across modules. */
const neevJourneyShell=shell;
shell=function(body){
 const steps={cash:['Working capital','Understand how your cash position affects funding needs.',"m3go('Funding overview')"],capital:['Risk assessment','Review the financial risks behind your funding needs.',"go('risk')"],risk:['Credit readiness','See how the recorded financial signals affect readiness.',"m4open('Score')"],plan:['Scenario lab','Test cash-flow assumptions before making changes.',"m5go('What-if simulator')"]};
 const step=mA()&&!(route()==='cash'&&(cf.presentation||cf.section!=='Forecast'))?steps[route()]:null;
 if(step)body+='<div class="unified-next"><span>'+step[1]+'</span>'+btn('Open '+step[0].toLowerCase(),step[2],true)+'</div>';
 return neevJourneyShell(body);
};
const neevUnifiedRender=render;
render=function(){neevTrackDraft();neevUnifiedRender()};
render();
