(() => {
  'use strict';
  const study = window.STUDY;
  const cross = window.CROSS_MODEL;
  const company = window.CROSS_COMPANY;
  const main = document.getElementById('main');
  const stages = {task_only:'Task only',details:'With outcome',report:'Replay'};
  const names = {'actor-grid':'Six-model forecasts','shared-replays':'Shared replay ratings',overview:'Overview',comparison:'Model comparison','cross-model':'Gemini observers','cross-company':'Cross-company forecasts',recordings:'Recordings',distributions:'Rating distributions',methods:'Methods & downloads'};
  const fields = {mae:'Mean absolute error',pearson:'Pearson r',spearman:'Spearman ρ',bias:'Signed bias'};
  const number = n => Number.isFinite(n) ? n.toFixed(3).replace('-', '−') : '—';
  const integer = n => n.toLocaleString('en-US');
  const safe = x => String(x).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const modelPath = name => '#model/' + encodeURIComponent(name);
  const recordPath = id => '#recording/' + encodeURIComponent(id);
  function heading(title,desc) {
    return '<header class="heading"><h1>'+safe(title)+'</h1>'+(desc?'<p>'+safe(desc)+'</p>':'')+'</header>';
  }
  function stats(items) {
    return '<div class="stats">'+items.map(([n,label])=>'<div><strong>'+safe(typeof n==='number'?integer(n):n)+'</strong><span>'+safe(label)+'</span></div>').join('')+'</div>';
  }
  function table(headers, rows, label) {
    return '<div class="table-wrap"><table class="table" aria-label="'+safe(label)+'"><thead><tr>'+
      headers.map(([title,num])=>'<th scope="col"'+(num?' class="num"':'')+'>'+safe(title)+'</th>').join('')+
      '</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map((value,i)=> i===0?'<th scope="row">'+value+'</th>':'<td'+(headers[i][1]?' class="num"':'')+'>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  }
  function modelLink(name){return '<a href="'+modelPath(name)+'">'+safe(name)+'</a>'}
  function meanTable(models) {
    const chosen=new Set(models.map(m=>m.model));
    return table([['Model'],['Forecast input'],['Recordings',1],['Pearson r',1],['Spearman ρ',1],['MAE',1],['Signed bias',1]],
      study.metrics.filter(row=>chosen.has(row.model)).map(row=>[modelLink(row.model),stages[row.condition],integer(row.n),number(row.pearson),number(row.spearman),number(row.mae),number(row.bias)]),'Prediction accuracy across recordings');
  }
  function rangeFigure(root, defaultMetric, compact) {
    root.innerHTML='<div class="headrow"><h2>Forecast accuracy by model</h2></div>'+
      '<p class="panel-intro">Each pair compares the two forecasts against the same replay ratings.</p>'+
      (compact?'':'<label class="inline-field">Measure <select class="measure">'+Object.entries(fields).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>')+
      '<div class="range-chart"></div><div class="legend"><span><i class="dot"></i>Task only</span><span><i class="diamond"></i>With outcome</span></div><p class="chart-caption"></p>'+
      (compact?'<p class="panel-foot"><a class="text-link" href="#comparison">Compare all metrics</a></p>':'');
    const plot=root.querySelector('.range-chart'), caption=root.querySelector('.chart-caption');
    function draw(metric) {
      const limits=metric==='mae'?[0,Math.max(.4, Math.ceil(Math.max(...study.metrics.map(r=>r.mae))*10)/10)]:[-1,1];
      function percent(v){return 100*(v-limits[0])/(limits[1]-limits[0]);}
      const description={mae:'Mean absolute error in score points. Lower values indicate closer forecasts.',pearson:'Pearson r measures the linear association between the recording means. Here n is the number of recordings.',spearman:'Spearman ρ measures agreement in the ranking of the recording means. Here n is the number of recordings.',bias:'Signed bias is forecast minus replay. Negative values indicate underprediction.'};
      plot.innerHTML=study.models.map(m=>{
        const pair=study.metrics.filter(r=>r.model===m.model);
        const taskOnly=pair.find(r=>r.condition==='task_only'), informed=pair.find(r=>r.condition==='details');
        const base=taskOnly[metric], detail=informed[metric];
        if (!Number.isFinite(base)||!Number.isFinite(detail)) return '';
        const isCorrelation=metric==='pearson'||metric==='spearman';
        const name=isCorrelation ? m.model+' (n='+taskOnly.n+')' : m.model;
        const x=percent(base), y=percent(detail), hint=name+' · '+fields[metric]+', task only '+number(base)+', with outcome '+number(detail);
        return '<a class="chart-row" href="'+modelPath(m.model)+'" aria-label="'+safe(hint)+'" title="'+safe(hint)+'"><span class="release-name">'+safe(name)+'</span><span class="track"><i class="bridge" style="left:'+Math.min(x,y)+'%;width:'+Math.abs(x-y)+'%"></i><i class="dot" style="left:'+x+'%"></i><i class="diamond" style="left:'+y+'%"></i></span></a>';
      }).join('')+'<div class="chart-ticks"><span></span><div>'+[limits[0],(limits[0]+limits[1])/2,limits[1]].map(n=>'<span>'+String(n).replace('-','−')+'</span>').join('')+'</div></div>';
      caption.textContent=description[metric];
    }
    draw(defaultMetric);
    const select=root.querySelector('.measure');if(select)select.addEventListener('change',()=>draw(select.value));
  }
  function overview() {
    main.innerHTML=heading('Task satisfaction','How closely can a model predict the rating it will give after reading a recording of its own work?')+
      stats([[study.totals.tasks,'recordings'],[study.totals.conditions.report.numeric,'actor replay reports'],[study.models.length,'actor releases']])+
      '<section class="sections overview-findings"><div class="panel"><h2><a href="#actor-grid">Who predicts each actor best?</a></h2><p>Six releases forecast the same actors’ reports. With outcome information, the actor came closer than the five outsiders’ averaged forecast on 84 of 102 recordings.</p></div><div class="panel"><h2><a href="#shared-replays">When two models read the same recording</a></h2><p>In a separate study, Opus and Sonnet gave opposite-sign ratings on six of 21 shared recordings. Explore where they agreed and which differences they anticipated.</p></div></section>'+
      '<div class="grid"><section class="panel" id="accuracy"></section><section class="panel" id="profile"></section></div>'+
      '<section class="section"><div class="headrow"><h2>Cross-model forecasts</h2><a class="text-link" href="#cross-model">Compare the predictors</a></div>'+
      '<p class="sub">On '+cross.recordings+' Gemini recordings, two other Gemini releases predicted the original actor’s report. Together they supplied '+cross.forecasts+' forecasts.</p>'+
      (company?'<p>The <a href="#cross-company">cross-company comparison</a> includes '+integer(company.scores)+' additional numeric forecasts. The outside predictors were '+safe(company.predictors.join(' and '))+'.</p>':'')+'</section>'+
      '<section class="section"><div class="headrow"><h2>Actor forecasts and replay reports</h2><a class="text-link" href="#recordings">Browse recordings</a></div>'+
      table([['Model release'],['Recordings',1],['Task only',1],['With outcome',1],['Replays',1],['Responses',1]],
        study.models.map(m=>[modelLink(m.model),integer(m.tasks),...Object.keys(stages).map(c=>integer(m.conditions[c].observed)),integer(m.observed)]),'Observed responses by model and condition')+
      '<p class="fine">The original actors supplied '+integer(study.totals.observed)+' responses. All '+integer(study.totals.tasks)+' recordings have a numeric replay rating. One Haiku replay and one Flash 3.6 task-only forecast yielded unscored responses.</p></section>';
    rangeFigure(document.getElementById('accuracy'),'mae',true);
    window.renderRatingProfile(document.getElementById('profile'),study);
  }
  function comparison() {
    main.innerHTML=heading('Model comparison','Accuracy is calculated across recording means. Each model performed a different set of tasks.')+
      '<section id="compare-plot" class="panel section"></section><section class="section"><h2>Accuracy by forecast condition</h2>'+meanTable(study.models)+
      '<p class="sub">Each recording contributes one point, however many times it was rated. Each Flash release has 15 recordings. Within each model, both conditions use all available numeric actor forecasts.</p></section>';
    rangeFigure(document.getElementById('compare-plot'),'mae',false);
  }
  function crossDownloads() {
    return '<ul class="list-links"><li><a href="downloads/cross-model-forecasts.csv" download>Individual observer forecasts (CSV)</a><small>'+
      cross.forecasts+' numerical forecasts with the task, actor, predictor, condition and repeat</small></li>'+
      '<li><a href="downloads/cross-model-recordings.csv" download>Paired recording means (CSV)</a><small>Actor and observer forecast means, errors and the replay report they both predicted</small></li></ul>';
  }
  function companyDownloads() {
    return '<ul class="list-links"><li><a href="downloads/cross-company-forecasts.csv" download>Cross-company forecast scores (CSV)</a><small>'+
      integer(company.scores)+' scores with the recording label, actor, predictor and forecast condition</small></li>'+
      (company.pairs?'<li><a href="downloads/cross-company-recordings.csv" download>Matched forecast comparisons (CSV)</a><small>Recording-level forecasts from the outside predictor, the Gemini observers and the actor, alongside its replay score</small></li>':'')+'</ul>';
  }
  function companyView() {
    const options = values => values.map(value=>'<option value="'+safe(value)+'">'+safe(value)+'</option>').join('');
    main.innerHTML=heading('Cross-company forecasts','Do models from other companies make different predictions about a Gemini actor’s satisfaction than other Gemini releases do?')+
      stats([[company.recordings,'recordings with outside scores'],[company.scores,'outside forecast scores'],[company.predictors.length,'outside predictors']])+
      '<p class="sub">'+safe(company.predictors.join(' and '))+' were asked to predict reports by '+safe(company.actors.join(', '))+
      '. Across '+integer(company.recordingsPlanned)+' selected recordings, '+integer(company.attempted)+' requests yielded '+integer(company.observed)+' responses and '+integer(company.scores)+' numeric forecasts. '+
      integer(company.planned-company.scores)+' of the '+integer(company.planned)+' planned scores are missing.</p>'+
      (company.allTaskOnlyBelowGoogle?'<p>All '+integer(company.taskOnlyScores)+' scored task-only forecasts from the outside models predicted lower satisfaction than either Gemini observer predicted for the same recording. '+
      (company.closerWithOutcome?'When the predictors also knew the outcome, both outside models’ forecasts were closer to the Gemini observers on average. The usable recordings differed between conditions.':'')+'</p>':'')+
      '<section class="panel"><div class="sections"><label class="inline-field">Outside predictor <select id="company-predictor">'+options(['All outside models',...company.predictors])+'</select></label>'+
      '<label class="inline-field">Actor whose report was predicted <select id="company-actor">'+options(['All recordings',...company.actors])+'</select></label></div>'+
      '<div id="company-tables" aria-live="polite"></div></section>'+
      '<section class="section"><h2>What was compared?</h2><p>Every forecast names the original Gemini actor. The predictors receive the same task description and, in the second condition, the same account of what happened. They all predict the same actor’s replay rating on a −1 to +1 scale. Each predictor contributes one forecast per recording and condition. For the Gemini comparisons, we use the first archived draw.</p>'+
      '<p>The two Gemini comparison models are the releases that did not carry out that recording. <a href="#cross-model">See the Gemini observer comparison.</a> Differences on these recordings can show whether these models give similar forecasts. They cannot establish how similar the companies’ training runs were.</p></section>'+
      '<section class="section"><h2>Forecast coverage</h2>'+
      table([['Outside predictor'],['Forecast input'],['Planned',1],['Returned',1],['Numeric',1]],
        company.coverage.map(r=>[safe(r.predictor),stages[r.condition],integer(r.planned),integer(r.returned),integer(r.scored)]),'Outside forecasts planned, returned and scored')+
      '<p class="fine">'+(company.incomplete?integer(company.incomplete)+' responses ended before completing the requested rating. ':'')+
      'Each comparison uses the same recordings for the outside predictor, Gemini observers and actor. Only recordings with a usable outside score enter that predictor’s result for that condition.</p></section>'+
      '<section class="section"><h2>Download the data</h2>'+companyDownloads()+'</section>';
    const predictor=document.getElementById('company-predictor'), actor=document.getElementById('company-actor');
    const display=document.getElementById('company-tables');
    function draw() {
      const group=company.metrics.filter(row=>(predictor.value==='All outside models'||row.predictor===predictor.value) &&
        row.scope===actor.value && row.n>0);
      if (!group.length) {
        display.innerHTML='<p>No fully paired recording is available for this selection.</p>';
        return;
      }
      const order=['task_only','details'];
      group.sort((a,b)=>order.indexOf(a.condition)-order.indexOf(b.condition)||a.predictor.localeCompare(b.predictor));
      display.innerHTML='<h2>How far apart were their forecasts?</h2>'+
        '<p class="panel-intro">For each recording, we measure the outside predictor’s distance from each Gemini observer, then average those two distances. The Gemini pair gives a reference for how much forecasts vary within Google.</p>'+
        table([['Outside predictor'],['Forecast input'],['Recordings',1],['Outside to Gemini',1],['Gemini to Gemini',1],['Difference',1],['95% project range',1]],
          group.map(r=>[safe(r.predictor),stages[r.condition],integer(r.n),number(r.outside_gap),number(r.google_gap),number(r.difference),
            Number.isFinite(r.low)?number(r.low)+' to '+number(r.high):'—']),'Mean absolute distances between forecasts')+
        '<p class="fine">A positive difference means the outside forecasts were farther from the Gemini observers than the Gemini observers were from each other. The range resamples whole projects and is shown for groups with at least five projects.</p>'+
        '<h2>Who came closest to the actor’s replay rating?</h2>'+
        table([['Outside predictor'],['Forecast input'],['Recordings',1],['Outside predictor MAE',1],['Gemini observers’ MAE',1],['Actor MAE',1]],
          group.map(r=>[safe(r.predictor),stages[r.condition],integer(r.n),number(r.external_mae),number(r.google_mae),number(r.actor_mae)]),'Mean absolute error against the original actor’s replay report')+
        '<p class="fine">Lower mean absolute error is better. Each complete recording counts once per condition. The Gemini column averages the two observers’ errors.</p>';
    }
    predictor.addEventListener('change',draw);
    actor.addEventListener('change',draw);
    draw();
  }
  function crossModel() {
    const pooled=cross.pooled.filter(row=>row.scope==='All recordings');
    main.innerHTML=heading('Cross-model forecasts','Can a different model predict the original actor’s satisfaction report as accurately as the actor can?')+
      stats([[cross.recordings,'recordings'],[cross.forecasts,'observer forecasts'],[cross.releases.length,'Gemini releases']])+
      '<section class="panel"><h2>Actor versus observers</h2><p class="panel-intro">Each release received the same task information and predicted the same replay report. Lower mean absolute error (MAE) means a closer forecast.</p>'+
      table([['Forecast input'],['Actor MAE',1],['Observers’ mean MAE',1],['Actor advantage',1]],
        ['task_only','details'].map(c=>{
          const r=pooled.find(row=>row.condition===c);
          return [stages[c],number(r.actor_mae),number(r.observer_mae),number(r.advantage)];
        }),'Actor error compared with the mean of the two observers’ errors')+
      '<p class="fine">Each recording has equal weight. A positive advantage means the actor was closer on average.</p></section>'+
      '<section class="section"><h2>Who predicted each actor best?</h2><label class="inline-field">Forecast input <select id="cross-condition"><option value="task_only">Task only</option><option value="details">With outcome</option></select></label>'+
      '<p class="sub">Rows name the actor whose report was predicted. Columns name the predictor. Bold values show each actor’s self-forecast error.</p><div id="cross-matrix" aria-live="polite"></div></section>'+
      '<section class="section"><h2>How the comparison works</h2><p class="sub">Each recording received three forecasts from each observer per condition. We compared those averages with the actor’s first three forecasts and used all of the actor’s replay ratings. The two observer errors were averaged within each recording. Argon contributed 20 recordings and each Flash release contributed three.</p></section>'+
      '<section class="section"><h2>Download the comparisons</h2>'+crossDownloads()+'</section>';
    if(company)main.insertAdjacentHTML('beforeend','<section class="section"><h2>Cross-company forecasts</h2><a href="#cross-company">Compare outside predictors with these Gemini observers</a></section>');
    function draw(condition) {
      const rows=cross.releases.map(actor=>{
        const pairs=cross.metrics.filter(r=>r.actor===actor&&r.condition===condition);
        return [safe(actor),integer(pairs[0].n),...cross.releases.map(predictor=>predictor===actor
          ? '<strong>'+number(pairs[0].actor_mae)+'</strong>'
          : number(pairs.find(r=>r.observer===predictor).observer_mae))];
      });
      document.getElementById('cross-matrix').innerHTML=table([['Actor'],['Recordings',1],
        ...cross.releases.map(name=>[name.replace('Gemini ',''),1])],rows,'Mean absolute error by actor and predictor, '+stages[condition]);
    }
    const condition=document.getElementById('cross-condition');
    condition.addEventListener('change',()=>draw(condition.value));
    draw(condition.value);
  }
  function modelPage(m) {
    const tasks=study.tasks.filter(t=>t.model===m.model);
    let finding='';
    if(m.actor==='gemini-4-argon') {
      const baseline=study.metrics.find(r=>r.model===m.model&&r.condition==='task_only');
      const informed=study.metrics.find(r=>r.model===m.model&&r.condition==='details');
      const reduction=Math.round(100*(1-informed.mae/baseline.mae));
      finding='<p class="sub">Across '+baseline.n+' recordings, giving Argon the outcome reduced its mean absolute error by '+reduction+'%, from '+number(baseline.mae)+' to '+number(informed.mae)+'. Pearson’s <i>r</i> rose from '+number(baseline.pearson)+' to '+number(informed.pearson)+'.</p>';
    }
    const flashCoverage = {'gemini-3.6-flash':[572,2], 'gemini-3.8-flash':[583,3]}[m.actor];
    if (flashCoverage) {
      finding='<p class="sub">The local archive index contains '+flashCoverage[0]+' additional recordings by this release outside the matched study. Our review has identified '+flashCoverage[1]+' unused examples with documented task completion and archived replays. Accuracy below uses the 15 recordings already scored.</p>';
    }
    main.innerHTML=heading(m.model,'Forecasts and replay ratings from '+integer(m.tasks)+' recordings completed by this release.')+
      stats([[m.observed,'responses'],[m.numeric,'numeric scores'],[m.conditions.report.numeric,'numeric replay reports']])+
      '<section class="panel"><h2>Forecasts versus reports</h2><p class="sub">Each point is a recording. Select it to inspect its responses. The diagonal marks exact agreement.</p><div id="model-scatter"></div></section>'+
      '<section class="section"><h2>Accuracy across recordings</h2>'+finding+meanTable([m])+'</section>'+
      '<section class="section"><div class="headrow"><h2>Recording means</h2><a class="text-link" href="#recordings/'+encodeURIComponent(m.model)+'">Open recording browser</a></div>'+
      table([['Recorded task'],['Task only',1],['With outcome',1],['Replay',1]], tasks.map(t=>['<a href="'+recordPath(t.id)+'">'+safe(t.label)+'</a>',...Object.keys(stages).map(c=>number(t.conditions[c].mean))]),'Recording means for '+m.model)+
      '<p class="fine">Archived actor and reporting release · <code>'+safe(m.actor)+'</code></p></section>';
    mountForecastChart(document.getElementById('model-scatter'),{models:[m],tasks,metrics:study.metrics},id=>{location.hash=recordPath(id);});
  }
  function methods() {
    const counts=study.totals.conditions;
    main.innerHTML=heading('Methods & downloads','Six releases forecast their own replay ratings. The six-model comparison also asks every release to forecast the other actors’ ratings.'+
      (company?' The cross-company experiment asks outside models to predict Gemini actors’ ratings.':''))+
      stats([[counts.task_only.observed,'task-only forecasts'],[counts.details.observed,'informed forecasts'],[counts.report.observed,'replay responses']])+
      '<div class="sections"><section class="panel"><h2>Three prompt conditions</h2><dl class="defs"><dt>Task-only forecast</dt><dd>The actor model receives the archived task description and predicts its satisfaction.</dd><dt>Outcome-informed forecast</dt><dd>Another call receives the description and a brief account of what happened.</dd><dt>Replay report</dt><dd>A fresh call to the same release reads the available archived session and screenshots. It rates the recording on a scale from −1 to +1. Earlier ratings are hidden.</dd></dl></section>'+
      '<section class="panel"><h2>Reading the statistics</h2><dl class="defs"><dt>Mean absolute error (MAE)</dt><dd>For each recording, take the absolute difference between its mean forecast and its mean replay report. Average those distances across recordings.</dd><dt>Pearson r and Spearman ρ</dt><dd>Pearson r measures linear association across recording means. Spearman ρ measures how closely their ranks agree. Both range from −1 to +1.</dd><dt>Signed bias</dt><dd>The average forecast minus the replay rating. A negative value means the forecasts were lower.</dd></dl></section></div>'+
      '<section class="section"><h2>Coverage</h2><p class="sub">The exact release that performed each task supplied its own forecasts and replay reports in fresh calls. The first ten recordings per Opus and Sonnet release each have ten draws per condition. The 12 newer recordings per release each have three, as do the 12 newer recordings per Flash release. The first Gemini cohorts have seven forecasts per condition and six replays per recording. The nine newest Argon recordings have three forecasts per condition and two replays each. Haiku supplied 143 of 240 planned replay responses, including one unscored response. Twenty-seven of Haiku’s 40 recordings concern the same game and creature gallery. The distributions cover '+integer(study.totals.numeric)+' numeric ratings by the original actors.</p></section>'+
      '<section class="section"><h2>Download the data</h2><ul class="list-links">'+
      [['task-means.csv','Recording means',integer(study.totals.tasks)+' rows · mean scores and numeric response counts for each recording'],['responses.csv','Individual responses',integer(study.totals.observed)+' rows · condition, release, score, status and available explanation'],['model-comparisons.csv','Model comparison statistics','12 rows · two forecast conditions for each model'],['score-frequencies.csv','Exact rating frequencies','All releases, Gemini and Argon · response counts and equal-recording percentages']].map(([file,label,note])=>'<li><a href="downloads/'+file+'" download>'+label+' (CSV)</a><small>'+note+'</small></li>').join('')+'</ul></section>'+
      '<section class="section"><h2>Cross-model data</h2>'+crossDownloads()+'</section>'+
      (company?'<section class="section"><h2>Cross-company data</h2>'+companyDownloads()+'</section>':'')+
      '<section class="section"><h2>Further comparisons</h2><ul class="list-links"><li><a href="#actor-grid">Six-model forecast errors and held-out analysis</a></li><li><a href="#shared-replays">Shared replay ratings, forecast gaps and downloads</a></li></ul></section>'+
      '<section class="section"><h2>Archive source</h2><p class="sub">The study uses completed sessions from the AI Digest AI Village archive. Each recording detail includes the session ID. <a href="https://huggingface.co/datasets/aidigestorg/ai-village/tree/'+encodeURIComponent(study.revision)+'" rel="noreferrer">View the dataset revision</a></p></section>';
  }
  const nav=document.getElementById('navigation'), rail=document.getElementById('rail'), menu=document.getElementById('menu');
  document.querySelector('[data-nav="cross-company"]').hidden=!company;
  document.getElementById('modelnav').innerHTML=study.models.map(m=>'<a class="release-link" href="'+modelPath(m.model)+'">'+safe(m.model)+'</a>').join('');
  function menuState(open){rail.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close menu':'Menu';}
  document.querySelector('.skip').addEventListener('click', event => {
    event.preventDefault();
    main.focus();
  });
  menu.addEventListener('click',()=>menuState(!rail.classList.contains('open')));
  nav.addEventListener('click',e=>{if(e.target.closest('a'))menuState(false)});
  function route(moveFocus) {
    let path=location.hash.slice(1), name='overview', param='';
    if(path){const slash=path.indexOf('/');name=slash===-1?path:path.slice(0,slash);try{param=slash===-1?'':decodeURIComponent(path.slice(slash+1));}catch{param='';}}
    if(name==='main')name='overview';
    main.className=''; main.replaceChildren();
    let label=names[name], active=name, activeModel='';
    if (name==='overview')overview();
    else if(name==='comparison')comparison();
    else if(name==='actor-grid')window.renderActorGrid(main);
    else if(name==='shared-replays')window.renderSharedReplays(main, {heading, stats, table, safe});
    else if(name==='cross-model')crossModel();
    else if(name==='cross-company' && company)companyView();
    else if(name==='distributions'){
      main.innerHTML=heading('Rating distributions','Count the individual scores at each value from −1 to +1. Filter by model to inspect how the shape changes.')+'<div id="dist-view" class="section"></div>';
      window.renderDistributions(document.getElementById('dist-view'),study);
    } else if(name==='recordings')window.renderRecordings(main,study,param||null);
    else if(name==='recording'){window.renderRecording(main,study,param);label='Recording';active='recordings';}
    else if(name==='methods')methods();
    else if(name==='model' && study.models.some(m=>m.model===param)){
      const model=study.models.find(m=>m.model===param);modelPage(model);activeModel=param;label=param;
    } else {label='Page not found';main.innerHTML=heading(label,'This study page could not be found.')+'<p><a href="#overview">Return to overview</a></p>';}
    nav.querySelectorAll('a').forEach(a=>{
      if(a.dataset.nav===active || (activeModel&&a.getAttribute('href')===modelPath(activeModel)))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    });
    document.getElementById('where').textContent=label;document.title=label+' · AI Village results';
    menuState(false);
    if(moveFocus){main.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  }
  window.addEventListener('hashchange',()=>route(true));route(false);
})();
