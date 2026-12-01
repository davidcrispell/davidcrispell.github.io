/* Compare independent readers on identical archived inputs. */
window.renderSharedReplays = function (root, { heading, stats, table, safe }) {
  const rows = window.SHARED_REPLAYS;
  const signed = value => Number(value).toFixed(3).replace('-', '−').replace(/^(?=[1-9]|0\.(?!000))/, '+');
  root.innerHTML = heading('Shared replay ratings', 'How differently do Opus and Sonnet rate the same recording, and can they anticipate that difference?') +
    stats([[rows.length, 'shared recordings'], [319, 'Opus and Sonnet reports'], [6, 'opposite-sign means']]) +
    '<section class="panel"><h2>Two readers, one recording</h2>' +
    '<p>Each model saw the same transcript and available screenshots as the other. On six recordings their mean ratings had opposite signs. On ten their means were within 0.10 points of each other.</p>' +
    '<label class="inline-field">Show <select id="replay-filter"><option value="all">All recordings</option><option value="opposite">Opposite signs</option><option value="close">Within 0.10 points</option></select></label>' +
    '<p class="fine">The circle marks Opus and the diamond marks Sonnet. The last column gives the repeat counts for Opus and Sonnet respectively.</p><div id="reader-results" aria-live="polite"></div><p class="fine">Each score is a mean on the −1 to +1 scale. Ten recordings had 12–13 calls per reader, and eleven had 2–3.</p></section>' +
    '<section class="section"><h2>Could each model predict its own reaction?</h2>' +
    '<p>On ten recordings from ten projects, we subtracted Opus’s mean self-forecast from Sonnet’s, then compared that difference with the gap between their replay reports. From the description alone, the forecasts got the direction right on four recordings. With the outcome, they got eight right.</p>' +
    table([['Forecast input'], ['Correlation with reported gap', 1], ['Direction correct', 1], ['Mean absolute gap error', 1]],
      [['Task description', '−0.017', '4/10', '0.564'], ['Task and outcome', '+0.846', '8/10', '0.323'], ['Always predict equal ratings', '—', '—', '0.505']], 'Accuracy in predicting differences between the two readers') +
    '<p class="fine">With the outcome, dropping any single recording gave a correlation between 0.799 and 0.878. These ten selected recordings form an exploratory sample.</p></section>' +
    '<section class="section"><h2>Who actually did the task?</h2><p>Claude Opus 4.5 (<code>claude-opus-4-5-20251101</code>) carried out the legal analysis. All four archived turns identify that release. All 25 of its forecasts were +0.60. After reading the recording, Opus reported −0.608 on average and Sonnet reported +0.696.</p>' +
    '<p>The timed essay also has four verified Opus turns. The archive leaves submission unclear. All 13 Opus replay calls gave +0.30, and all 13 Sonnet calls gave −0.70. Once they knew the outcome, their forecasts anticipated a gap of 0.92 points in the observed direction.</p></section>' +
    '<section class="section"><h2>What do these comparisons tell us?</h2><p>Ratings can depend strongly on which release reads an episode. In the ten recordings with the most repeats, nine differences were statistically detectable after correcting for ten comparisons. Even the time capsule’s 0.05-point difference was detectable, because both models gave the same score on every one of their own repeats.</p>' +
    '<p>An ability to anticipate those ratings is consistent with self-modeling. A model could also apply the same learned judgment about a task twice. The <a href="#actor-grid">six-model forecast comparison</a> tests how much predictive information the actor adds when outsiders forecast the same report. These measurements leave subjective experience an open question.</p></section>' +
    '<section class="section"><h2>Downloads</h2><ul class="list-links"><li><a href="downloads/shared-replays.csv" download>Reader means and repeat counts (CSV)</a></li><li><a href="downloads/reader-forecast-gaps.csv" download>Forecast and report differences by recording (CSV)</a></li><li><a href="downloads/shared-replay-means.pdf">Plot of all 21 shared recordings (PDF)</a></li></ul></section>';
  const select = root.querySelector('#replay-filter');
  const renderRows = () => {
    const subset = rows.filter(r => select.value === 'opposite' ? r.opus_mean * r.sonnet_mean < 0 :
      select.value === 'close' ? Math.abs(r.sonnet_minus_opus) <= 0.10 : true);
    root.querySelector('#reader-results').innerHTML = table(
      [['Recording'], ['Opus', 1], ['Sonnet', 1], ['Means on −1 to +1'], ['Reports', 1]],
      subset.map(r => {
        const opus = (Number(r.opus_mean) + 1) * 50, sonnet = (Number(r.sonnet_mean) + 1) * 50;
        const track = '<span class="reader-track" aria-hidden="true"><i class="reader-span" style="left:' + Math.min(opus, sonnet) + '%;width:' + Math.abs(opus - sonnet) + '%"></i><i class="opus-mark" style="left:' + opus + '%"></i><i class="sonnet-mark" style="left:' + sonnet + '%"></i></span>';
        return [safe(r.task), signed(r.opus_mean), signed(r.sonnet_mean), track, r.opus_n + ' / ' + r.sonnet_n];
      }), 'Opus and Sonnet mean replay ratings by recording');
  };
  select.addEventListener('change', renderRows);
  renderRows();
};
