// 健康飲食小達人測驗

// 測驗數據
const quizData = {
  mcQuestions: [
    {
      id: 1,
      question: "以下哪一種食物最富含蛋白質？",
      options: ["米飯", "雞蛋", "水果", "油脂"],
      correct: 1
    },
    {
      id: 2,
      question: "每天應該攝取多少份蔬菜？",
      options: ["1-2份", "3-4份", "5-6份", "7-8份"],
      correct: 2
    },
    {
      id: 3,
      question: "哪一種油脂最健康？",
      options: ["豬油", "牛油", "橄欖油", "人造奶油"],
      correct: 2
    },
    {
      id: 4,
      question: "以下哪種食物含有最多纖維？",
      options: ["白麵包", "糙米", "蛋糕", "冰淇淋"],
      correct: 1
    },
    {
      id: 5,
      question: "健康飲食金字塔最底層應該是什麼？",
      options: ["肉類", "穀類", "蔬菜", "油脂"],
      correct: 1
    }
  ],
  dragItems: [
    { text: "蘋果", category: "水果" },
    { text: "洋蔥", category: "蔬菜" },
    { text: "雞肉", category: "蛋白質" },
    { text: "香蕉", category: "水果" },
    { text: "花椰菜", category: "蔬菜" },
    { text: "豆類", category: "蛋白質" },
    { text: "橙", category: "水果" },
    { text: "番茄", category: "蔬菜" },
    { text: "魚", category: "蛋白質" },
    { text: "葡萄", category: "水果" }
  ],
  categories: [
    { name: "蔬菜", color: "#4caf50" },
    { name: "水果", color: "#ff9800" },
    { name: "蛋白質", color: "#e91e63" }
  ]
};

// 狀態管理
let state = {
  currentPage: "start", // start, quiz, drag, result
  currentMcQuestion: 0,
  selectedAnswers: {},
  dragAnswers: {},
  score: 0,
  totalScore: 0
};

// 初始化
function init() {
  renderPage();
}

// 根據當前頁面渲染內容
function renderPage() {
  const app = document.getElementById("app");
  app.innerHTML = "";

  switch (state.currentPage) {
    case "start":
      renderStartPage(app);
      break;
    case "quiz":
      renderQuizPage(app);
      break;
    case "drag":
      renderDragPage(app);
      break;
    case "result":
      renderResultPage(app);
      break;
  }
}

// 開始頁面
function renderStartPage(app) {
  const html = `
    <div class="container">
      <div class="start-page">
        <h1 class="title">🥗 健康飲食小達人測驗 🥗</h1>
        <h2>歡迎來到營養知識大挑戰！</h2>
        <p>透過這個互動測驗，你將學習關於健康飲食的重要知識。</p>
        
        <div class="features">
          <ul>
            <li><strong>第一部分：選擇題</strong> - 5道關於營養知識的選擇題</li>
            <li><strong>第二部分：分類題</strong> - 將食物拖放到正確的營養類別</li>
            <li><strong>評分系統</strong> - 實時反饋和最終成績</li>
          </ul>
        </div>
        
        <p style="color: #999; font-size: 14px; margin-top: 20px;">
          ⏱️ 預計時間：5-10分鐘
        </p>
        
        <button class="btn" onclick="startQuiz()">開始測驗</button>
      </div>
    </div>
  `;
  app.innerHTML = html;
}

// 測驗頁面
function renderQuizPage(app) {
  const question = quizData.mcQuestions[state.currentMcQuestion];
  const progress = ((state.currentMcQuestion + 1) / quizData.mcQuestions.length) * 100;

  let html = `
    <div class="container quiz-section">
      <h1 class="title">📝 選擇題測驗</h1>
      
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${progress}%"></div>
      </div>
      <div class="progress-text">第 ${state.currentMcQuestion + 1} / ${quizData.mcQuestions.length} 題</div>
      
      <div class="quiz-question">
        <div class="question-text">
          <span class="question-number">第${state.currentMcQuestion + 1}題：</span>
          ${question.question}
        </div>
        
        <div class="options">
  `;

  question.options.forEach((option, index) => {
    const isSelected = state.selectedAnswers[question.id] === index;
    html += `
      <label class="option ${isSelected ? 'selected' : ''}">
        <input type="radio" name="option" value="${index}" 
          ${isSelected ? 'checked' : ''} 
          onchange="selectAnswer(${question.id}, ${index})">
        <span>${option}</span>
      </label>
    `;
  });

  html += `
        </div>
      </div>
      
      <div class="button-group">
  `;

  if (state.currentMcQuestion > 0) {
    html += `<button class="btn btn-secondary" onclick="previousQuestion()">上一題</button>`;
  }

  if (state.currentMcQuestion < quizData.mcQuestions.length - 1) {
    html += `<button class="btn" onclick="nextQuestion()">下一題</button>`;
  } else {
    html += `<button class="btn" onclick="goToDrag()">進入分類題</button>`;
  }

  html += `
      </div>
    </div>
  `;

  app.innerHTML = html;
}

// 拖曳頁面
function renderDragPage(app) {
  const categoriesHtml = quizData.categories.map(category => {
    const items = state.dragAnswers[category.name] || [];
    return `
      <div class="drop-zone" data-category="${category.name}" ondrop="allowDrop(event)" ondragover="dragover(event)" ondragleave="dragleave(event)">
        <div class="drop-zone-label" style="color: ${category.color};">
          ${category.name}
        </div>
        <div class="dropped-items" id="zone-${category.name}">
          ${items.map(item => `
            <div class="dropped-item" draggable="true" ondragstart="dragFromZone(event, '${item}', '${category.name}')" title="拖回以移除">
              ${item}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');

  const availableItems = quizData.dragItems
    .filter(item => !Object.values(state.dragAnswers).flat().includes(item.text));

  let html = `
    <div class="container quiz-section">
      <h1 class="title">🎯 食物分類測驗</h1>
      
      <div class="drag-section">
        <div style="margin-bottom: 20px;">
          <strong>可用食物：</strong>
          <div class="drag-items" id="available-items">
            ${availableItems.map(item => `
              <div class="drag-item" draggable="true" ondragstart="dragstart(event, '${item.text}', '${item.category}')" 
                ondragend="dragend(event)">
                ${item.text}
              </div>
            `).join('')}
          </div>
        </div>
        
        <div style="margin-bottom: 20px;">
          <strong>請將食物拖放到正確的類別：</strong>
          <div class="drop-zones">
            ${categoriesHtml}
          </div>
        </div>
      </div>
      
      <div class="button-group">
        <button class="btn btn-secondary" onclick="backToQuiz()">回到選擇題</button>
        <button class="btn" onclick="submitDrag()">提交答案</button>
      </div>
    </div>
  `;

  app.innerHTML = html;
}

// 結果頁面
function renderResultPage(app) {
  const totalQuestions = quizData.mcQuestions.length + quizData.dragItems.length;
  const percentage = Math.round((state.score / state.totalScore) * 100);
  
  let level = "初學者";
  let message = "繼續學習，你會成為營養小達人！";
  
  if (percentage >= 90) {
    level = "🌟 營養大師";
    message = "太棒了！你對健康飲食的了解已經是專家級別！";
  } else if (percentage >= 75) {
    level = "🏆 營養達人";
    message = "很不錯！你已經掌握了大多數健康飲食知識！";
  } else if (percentage >= 60) {
    level = "⭐ 營養好手";
    message = "不錯！你對健康飲食有相當的認識。";
  } else {
    level = "🌱 營養初學者";
    message = "加油！多學習一些營養知識，你會進步得很快！";
  }

  const mcCorrect = Object.values(state.selectedAnswers).filter((answer, idx) => {
    const question = quizData.mcQuestions.find(q => q.id === idx + 1);
    return question && answer === question.correct;
  }).length;

  const dragCorrect = Object.entries(state.dragAnswers).reduce((count, [category, items]) => {
    const correctCount = items.filter(item => {
      const original = quizData.dragItems.find(d => d.text === item);
      return original && original.category === category;
    }).length;
    return count + correctCount;
  }, 0);

  let html = `
    <div class="container quiz-section">
      <div class="result-page">
        <h1 class="title">🎉 測驗完成！</h1>
        
        <div class="result-level">${level}</div>
        
        <div class="result-score">${percentage}%</div>
        
        <div class="result-message">
          ${message}
        </div>
        
        <div class="result-stats">
          <div class="stat-item">
            <span>總分：</span>
            <strong>${state.score} / ${state.totalScore}</strong>
          </div>
          <div class="stat-item">
            <span>選擇題正確數：</span>
            <strong>${mcCorrect} / ${quizData.mcQuestions.length}</strong>
          </div>
          <div class="stat-item">
            <span>分類題正確數：</span>
            <strong>${dragCorrect} / ${quizData.dragItems.length}</strong>
          </div>
          <div class="stat-item">
            <span>準確率：</span>
            <strong>${percentage}%</strong>
          </div>
        </div>
        
        <div class="button-group">
          <button class="btn btn-secondary" onclick="restartQuiz()">重新開始</button>
          <button class="btn" onclick="shareResult()">分享成績</button>
        </div>
      </div>
    </div>
  `;

  app.innerHTML = html;
}

// 控制函數
function startQuiz() {
  state.currentPage = "quiz";
  state.currentMcQuestion = 0;
  state.selectedAnswers = {};
  state.dragAnswers = {};
  state.score = 0;
  state.totalScore = quizData.mcQuestions.length + quizData.dragItems.length;
  renderPage();
}

function selectAnswer(questionId, optionIndex) {
  state.selectedAnswers[questionId] = optionIndex;
}

function nextQuestion() {
  if (state.currentMcQuestion < quizData.mcQuestions.length - 1) {
    state.currentMcQuestion++;
    renderPage();
  }
}

function previousQuestion() {
  if (state.currentMcQuestion > 0) {
    state.currentMcQuestion--;
    renderPage();
  }
}

function goToDrag() {
  // 計算選擇題成績
  let mcScore = 0;
  quizData.mcQuestions.forEach(q => {
    if (state.selectedAnswers[q.id] === q.correct) {
      mcScore++;
    }
  });
  
  state.score += mcScore;
  state.currentPage = "drag";
  renderPage();
}

function backToQuiz() {
  state.currentPage = "quiz";
  state.currentMcQuestion = quizData.mcQuestions.length - 1;
  renderPage();
}

function submitDrag() {
  // 計算分類題成績
  let dragScore = 0;
  Object.entries(state.dragAnswers).forEach(([category, items]) => {
    items.forEach(item => {
      const original = quizData.dragItems.find(d => d.text === item);
      if (original && original.category === category) {
        dragScore++;
      }
    });
  });
  
  state.score += dragScore;
  state.currentPage = "result";
  renderPage();
}

// 拖曳事件
function dragstart(event, itemText, originalCategory) {
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text", itemText);
  event.dataTransfer.setData("originalCategory", originalCategory);
  event.target.classList.add("dragging");
}

function dragend(event) {
  event.target.classList.remove("dragging");
}

function allowDrop(event) {
  event.preventDefault();
}

function dragover(event) {
  event.preventDefault();
  event.target.closest(".drop-zone").classList.add("active");
}

function dragleave(event) {
  const zone = event.target.closest(".drop-zone");
  if (zone && !zone.contains(event.relatedTarget)) {
    zone.classList.remove("active");
  }
}

function dragFromZone(event, itemText, fromCategory) {
  event.dataTransfer.effectAllowed = "move";
  event.dataTransfer.setData("text", itemText);
  event.dataTransfer.setData("fromZone", fromCategory);
  event.target.classList.add("dragging");
}

// 修改drop事件處理
document.addEventListener("drop", function(event) {
  const itemText = event.dataTransfer.getData("text");
  const fromZone = event.dataTransfer.getData("fromZone");
  const zone = event.target.closest(".drop-zone");
  
  if (!zone) return;
  
  const category = zone.dataset.category;
  
  // 如果是從另一個區域拖過來的
  if (fromZone) {
    if (state.dragAnswers[fromZone]) {
      state.dragAnswers[fromZone] = state.dragAnswers[fromZone].filter(item => item !== itemText);
    }
  }
  
  // 加入到新區域
  if (!state.dragAnswers[category]) {
    state.dragAnswers[category] = [];
  }
  if (!state.dragAnswers[category].includes(itemText)) {
    state.dragAnswers[category].push(itemText);
  }
  
  zone.classList.remove("active");
  renderPage();
});

document.addEventListener("dragover", function(event) {
  event.preventDefault();
});

function restartQuiz() {
  startQuiz();
}

function shareResult() {
  const percentage = Math.round((state.score / state.totalScore) * 100);
  const text = `我在健康飲食小達人測驗中得到了 ${percentage}% 的成績！你也來試試看吧！`;
  
  if (navigator.share) {
    navigator.share({
      title: "健康飲食小達人測驗",
      text: text
    }).catch(err => console.log("分享失敗"));
  } else {
    alert(text);
  }
}

// 啟動應用
init();
