import fs from "fs";
import path from "path";
import { getFullReadingTest } from "../server/data/readingTests";

const outDir = path.join(process.cwd(), "secure_storage", "reading");
if (!fs.existsSync(outDir)) {
  fs.mkdirSync(outDir, { recursive: true });
}

for (let testId = 1; testId <= 10; testId++) {
  const padNum = testId < 10 ? `0${testId}` : `${testId}`;
  const dataset = getFullReadingTest(testId);
  const passages = dataset?.passages || [];
  const questions = dataset?.questions || [];

  const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reading Test ${padNum}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; background: #f8fafc; color: #1e293b; line-height: 1.6; }
    .header { background: #0052cc; color: #fff; padding: 14px 24px; display: flex; justify-content: space-between; align-items: center; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .header h1 { font-size: 18px; font-weight: 700; }
    .container { display: flex; max-width: 1400px; margin: 0 auto; height: calc(100vh - 60px); overflow: hidden; }
    .passage-panel { flex: 1; padding: 24px; overflow-y: auto; border-right: 1px solid #e2e8f0; background: #fff; }
    .question-panel { flex: 1; padding: 24px; overflow-y: auto; background: #f8fafc; }
    .passage-title { font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
    .passage-subtitle { font-size: 14px; color: #64748b; margin-bottom: 20px; font-style: italic; }
    .paragraph { margin-bottom: 16px; font-size: 15px; }
    .paragraph strong { color: #0052cc; margin-right: 6px; }
    .q-item { background: #fff; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 16px; }
    .q-prompt { font-weight: 600; font-size: 14px; margin-bottom: 10px; color: #1e293b; }
    .q-input { width: 100%; max-width: 320px; padding: 8px 12px; border: 1px solid #cbd5e1; border-radius: 6px; font-size: 14px; }
    .q-input.correct { border-color: #22c55e; background-color: #f0fdf4; color: #15803d; }
    .q-input.incorrect { border-color: #ef4444; background-color: #fef2f2; color: #b91c1c; }
    .btn-submit { background: #0052cc; color: #fff; font-weight: 700; padding: 10px 20px; border-radius: 8px; border: none; cursor: pointer; margin-top: 16px; }
    .btn-submit:hover { background: #0041a3; }
    #result-modal { display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 200; align-items: center; justify-content: center; }
    .modal-box { background: #fff; padding: 28px; border-radius: 16px; max-width: 480px; width: 90%; text-align: center; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Reading Test ${padNum}</h1>
    <button class="btn-submit" id="deliver-button" onclick="checkAnswers()">Deliver Test</button>
  </div>
  <div class="container">
    <div class="passage-panel" id="passage-view">
      ${passages.map((p: any) => `
        <div class="passage-block" id="passage-${p.id}">
          <h2 class="passage-title">${p.title || `Passage ${p.id}`}</h2>
          <p class="passage-subtitle">${p.subtitle || ""}</p>
          ${(p.paragraphs || []).map((par: any) => `
            <p class="paragraph"><strong>[${par.id}]</strong> ${par.text}</p>
          `).join("\n")}
        </div>
      `).join("\n<hr style='margin:30px 0;'>\n")}
    </div>
    <div class="question-panel" id="questions-view">
      <form id="reading-form" onsubmit="event.preventDefault(); checkAnswers();">
        ${questions.map((q: any) => `
          <div class="q-item" id="q-block-${q.id}">
            <p class="q-prompt"><strong>Question ${q.id}</strong>: ${q.prompt || `Question ${q.id}`}</p>
            ${Array.isArray(q.options) && q.options.length > 0 ? `
              <div class="q-options">
                ${q.options.map((opt: string) => `
                  <label style="display:block; margin-bottom:6px; cursor:pointer;">
                    <input type="radio" name="q${q.id}" value="${opt.charAt(0)}"> ${opt}
                  </label>
                `).join("\n")}
              </div>
            ` : `
              <input type="text" class="q-input" id="q${q.id}" name="q${q.id}" placeholder="Your answer...">
            `}
          </div>
        `).join("\n")}
        <button type="button" class="btn-submit" onclick="checkAnswers()" style="width:100%;">Submit Reading Test</button>
      </form>
    </div>
  </div>

  <div id="result-modal">
    <div class="modal-box">
      <h2 style="font-size: 22px; font-weight: 800; margin-bottom: 8px;">Reading Test Results</h2>
      <p id="score-summary" style="font-size: 16px; color: #475569; margin-bottom: 20px;"></p>
      <button class="btn-submit" onclick="document.getElementById('result-modal').style.display='none'">Close</button>
    </div>
  </div>

  <script>
    var answersKey = ${JSON.stringify(questions.reduce((acc: any, q: any) => { acc[q.id] = q.correctAnswer || ""; return acc; }, {}))};
    var testQuestions = ${JSON.stringify(questions.map((q: any) => ({ id: q.id, prompt: q.prompt || `Reading Question ${q.id}`, correctAnswer: q.correctAnswer || "" })))};

    function checkAnswers() {
      var score = 0;
      var results = [];
      testQuestions.forEach(function(q) {
        var userVal = "";
        var radioChecked = document.querySelector('input[name="q' + q.id + '"]:checked');
        if (radioChecked) {
          userVal = radioChecked.value.trim();
        } else {
          var inputField = document.getElementById('q' + q.id);
          if (inputField) userVal = inputField.value.trim();
        }

        var isOk = false;
        var correctVal = String(q.correctAnswer || "").trim();
        if (userVal && correctVal && userVal.toLowerCase() === correctVal.toLowerCase()) {
          isOk = true;
          score++;
        }

        results.push({
          q: q.id,
          user: userVal || "No Answer",
          correct: correctVal,
          ok: isOk
        });

        var field = document.getElementById('q' + q.id);
        if (field) {
          field.classList.remove('correct', 'incorrect');
          field.classList.add(isOk ? 'correct' : 'incorrect');
        }
      });

      var summaryEl = document.getElementById('score-summary');
      if (summaryEl) {
        summaryEl.textContent = 'You scored ' + score + ' out of ' + testQuestions.length;
      }
      var modalEl = document.getElementById('result-modal');
      if (modalEl) modalEl.style.display = 'flex';

      try {
        if (window.__mistakeBankSaved) {
          // Guard: already saved once this attempt
        } else {
          window.__mistakeBankSaved = true;
          var wrongOnes = (results || []).filter(function(r) { return !r.ok; }).map(function(r) {
            return {
              questionNo: String(r.q),
              prompt: 'Reading Question ' + r.q,
              userAnswer: String(r.user || 'No Answer'),
              correctAnswer: String(r.correct || '')
            };
          });
          if (wrongOnes.length > 0) {
            var authToken = '';
            try {
              var rawAuth = localStorage.getItem('sb-khglrnxrjregrqjlcwib-auth-token') || localStorage.getItem('supabase.auth.token');
              if (rawAuth) {
                var parsed = JSON.parse(rawAuth);
                authToken = parsed.access_token || (parsed.currentSession && parsed.currentSession.access_token) || '';
              }
            } catch(e){}
            if (!authToken && window.parent && window.parent !== window) {
              try {
                var pAuth = window.parent.localStorage.getItem('sb-khglrnxrjregrqjlcwib-auth-token') || window.parent.localStorage.getItem('supabase.auth.token');
                if (pAuth) {
                  var parsedP = JSON.parse(pAuth);
                  authToken = parsedP.access_token || (parsedP.currentSession && parsedP.currentSession.access_token) || '';
                }
              } catch(e){}
            }
            fetch('/api/mistake-bank/save', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(authToken ? { 'Authorization': 'Bearer ' + authToken } : {})
              },
              body: JSON.stringify({
                module: 'reading',
                testId: ${testId},
                testName: 'Reading Test ${testId}',
                mistakes: wrongOnes
              })
            }).catch(function(err){ console.warn('[Mistake Bank] save notice:', err); });
          }
        }
      } catch(e) {
        console.warn('[Mistake Bank] autoSave error:', e);
      }
    }
  </script>
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, `Test-${padNum}.html`), htmlContent, "utf8");
}

console.log("Successfully generated all 10 reading test HTML files in secure_storage/reading");
