(() => {
  "use strict";
  const cells = {
  "details": {
    "counts": [
      10,
      9,
      14,
      11,
      38,
      20
    ],
    "matrix": [
      [
        0.305,
        0.19518519,
        0.69285714,
        0.55,
        0.36743421,
        0.24225
      ],
      [
        0.36633333,
        0.13481481,
        0.58928571,
        0.41060606,
        0.23546053,
        0.28641667
      ],
      [
        0.22933333,
        0.29666667,
        0.20357143,
        0.16212121,
        0.45879386,
        0.19891667
      ],
      [
        0.19133333,
        0.1437037,
        0.2952381,
        0.21363636,
        0.42589912,
        0.17641667
      ],
      [
        0.49133333,
        0.1737037,
        0.64880952,
        0.57727273,
        0.21313596,
        0.37558333
      ],
      [
        0.27066667,
        0.24592593,
        0.51785714,
        0.41363636,
        0.37506579,
        0.11225
      ]
    ],
    "selfMAE": 0.197,
    "peerMAE": 0.353,
    "lead": 0.156,
    "ci": [
      0.116,
      0.196
    ]
  },
  "task_only": {
    "counts": [
      9,
      10,
      14,
      12,
      34,
      20
    ],
    "matrix": [
      [
        0.32277778,
        0.24833333,
        0.99880952,
        0.84444444,
        0.48276961,
        0.49141667
      ],
      [
        0.2987037,
        0.10966667,
        0.61785714,
        0.58472222,
        0.19556373,
        0.34558333
      ],
      [
        0.18907407,
        0.285,
        0.32738095,
        0.25138889,
        0.39232843,
        0.21225
      ],
      [
        0.22648148,
        0.16,
        0.4702381,
        0.4,
        0.30629902,
        0.26558333
      ],
      [
        0.4912963,
        0.21666667,
        0.77857143,
        0.69444444,
        0.20026961,
        0.48475
      ],
      [
        0.35981481,
        0.16933333,
        0.60357143,
        0.53472222,
        0.28718137,
        0.28758333
      ]
    ],
    "selfMAE": 0.275,
    "peerMAE": 0.416,
    "lead": 0.142,
    "ci": [
      0.093,
      0.193
    ]
  }
};
  const models = ["Sonnet 4.5", "Opus 4.5", "Flash 3.6", "Flash 3.8", "Haiku 5.5", "Argon"];
  const comparisons = {
    task_only: {wins: 67, baseR2: "0.337", withSelfR2: "0.389", increase: "5.2", interval: "−16.1 to +48.7"},
    details: {wins: 84, baseR2: "0.396", withSelfR2: "0.487", increase: "9.1", interval: "−17.4 to +45.8"}
  };

  function table(matrix, scope) {
    const columns = models.map((name, id) => ({name, id}))
      .filter(({id}) => scope === "all" || String(id) === scope);
    const headers = columns.map(({name, id}) => `<th scope="col">${name}<small>${matrix.counts[id]} recordings</small></th>`).join("");
    const rows = models.map((predictor, row) => {
      const values = columns.map(({id}) => {
        const error = matrix.matrix[row][id];
        const isSelf = id === row;
        // One fixed scale across conditions. The numerical value is always visible.
        const lightness = 94 - Math.max(0, 1 - error / .85) * 23;
        return `<td class="${isSelf ? "ag-self" : ""}" style="background-color:hsl(204 52% ${lightness}%)">${error.toFixed(3)}${isSelf ? '<span class="ag-sr"> (self-prediction)</span>' : ""}</td>`;
      }).join("");
      return `<tr><th scope="row">${predictor}</th>${values}</tr>`;
    }).join("");
    return `<table class="ag-matrix"><caption class="ag-sr">Mean absolute error by forecasting model and historical actor</caption><thead><tr><th scope="col">Forecaster</th>${headers}</tr></thead><tbody>${rows}</tbody></table>`;
  }

  window.renderActorGrid = function renderActorGrid(root) {
    root.innerHTML = `<div class="heading"><h1>Six-model forecast comparison</h1><p>For each AI Village recording, six models forecast what the original actor would report after reading its replay. How much closer did the actor get to its own score?</p></div>
      <section class="panel section ag-panel" aria-labelledby="ag-title"><h2 id="ag-title">Forecast error by model and actor</h2>
      <p>Read down a column to compare forecasts of the same actor on the same recordings. The outlined cells show self-predictions. Darker blue means smaller mean absolute error (MAE), measured in points on the −1 to +1 rating scale.</p>
      <div class="ag-controls"><label>Forecast information <select id="ag-condition"><option value="task_only">Task description</option><option value="details">Task and outcome</option></select></label>
      <label>Historical actor <select id="ag-scope"><option value="all">All six actors</option>${models.map((name, i) => `<option value="${i}">${name}</option>`).join("")}</select></label></div>
      <div id="ag-table" class="ag-scroll" tabindex="0" role="region" aria-label="Forecast error matrix"></div>
      <p class="ag-foot">The six rows use the same recordings within each column. Each forecast is a mean of three calls. Each target is the actor’s mean replay report. Different actors completed different sets of tasks.</p></section>
      <section class="panel section ag-panel" aria-labelledby="ag-comparison-title"><h2 id="ag-comparison-title">How often did the actor have an advantage?</h2><div id="ag-results" aria-live="polite"></div></section>
      <section class="section"><h2>When the peer average came closer</h2><p>This happened on 32 of 99 task-only recordings and 18 of 102 with outcomes. An average can be accurate even when individual forecasters disagree. All five peers came within the original actor’s usual repeat variation on zero of those 32 recordings and three of those 18.</p>
      <p class="fine">For each actor, the tolerance was the 90th percentile of differences between repeated reports on the same recording, estimated from other projects. Each of these recordings has one actor’s replay rating as its target. The <a href="#shared-replays">shared-replay study</a> directly compares ratings by two readers of the same episode.</p></section>
      <div class="section ag-downloads"><a class="actionlink" href="downloads/actor-grid-cells.csv" download>Download comparison cells (CSV)</a><a class="actionlink" href="downloads/actor-grid-summary.csv" download>Download self-prediction results (CSV)</a></div>`;
    const condition = root.querySelector("#ag-condition");
    const scope = root.querySelector("#ag-scope");
    const matrixRegion = root.querySelector("#ag-table");
    const results = root.querySelector("#ag-results");
    function draw() {
      const matrix = cells[condition.value];
      const comparison = comparisons[condition.value];
      const total = matrix.counts.reduce((a, b) => a + b, 0);
      matrixRegion.innerHTML = table(matrix, scope.value);
      results.innerHTML = `<p>Across all six actors, the actor’s own forecast was closer to its replay report than the average of the five peer forecasts on <strong>${comparison.wins} of ${total} recordings</strong> from 45 projects.</p>
        <p>Scoring each outside forecaster separately and giving each actor equal weight, the average peer error was <strong>${matrix.peerMAE.toFixed(3)}</strong> and the self-prediction error was <strong>${matrix.selfMAE.toFixed(3)}</strong>. The difference was ${matrix.lead.toFixed(3)} points (95% project-bootstrap interval ${matrix.ci[0].toFixed(3)} to ${matrix.ci[1].toFixed(3)}).</p>
        <h3>What does the actor add on an unseen project?</h3>
        <p>Using the actor’s usual scoring tendency and the peers’ average forecast explained ${comparison.baseR2} of the variance in held-out recording means (R²). Adding the actor’s forecast raised R² to ${comparison.withSelfR2}, a gain of ${comparison.increase} percentage points (95% project-bootstrap interval ${comparison.interval}). The interval spans zero. Both estimates come from predicting each project using fits learned on other projects.</p>
        <p class="ag-foot">The comparison starts with 110 recordings. All six forecasters supplied three numeric scores on 99 recordings given the task alone and 102 given the outcome. The two sets overlap on 94 recordings. These measurements describe report predictability. The mechanism behind the self-prediction advantage remains open.</p>`;
    }
    condition.addEventListener("change", draw);
    scope.addEventListener("change", () => { matrixRegion.innerHTML = table(cells[condition.value], scope.value); });
    draw();
  };
})();
