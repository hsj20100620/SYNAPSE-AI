// Initialize Icons
lucide.createIcons();

// --- Configuration ---
const API_KEY = "AQ.Ab8RN6Ka95gVolXo77hvPyLAlqSeqalfTdSLLn-DRt3DcCur4w";
let genAI = null;

// --- State ---
let userLevel = 3;
let isLoading = false;
let isFirstMainView = true;
let isLightMode = false;

// Folder-based state management
let folders = {};       // { id: { name, emoji, messages: [{role, content}], mistakes: [], chatSession: null, history: [], uploadedContext: "" } }
let currentFolderId = null;
let folderIdCounter = 0;

// Quiz state
let quizState = null;  // { questions: [], answers: [], currentIndex: 0, graded: false, folderId: string }

// --- DOM Elements ---
const viewLanding = document.getElementById('view-landing');
const viewIntro = document.getElementById('view-intro');
const viewAuth = document.getElementById('view-auth');
const viewMain = document.getElementById('view-main');

const btnStartDiscovery = document.getElementById('btn-start-discovery');
const btnNextAuth = document.getElementById('btn-next-auth');
const btnAuthLogin = document.getElementById('btn-auth-login');
const btnAuthGuest = document.getElementById('btn-auth-guest');
const btnThemeToggle = document.getElementById('btn-theme-toggle');
const btnDebugNotes = document.getElementById('btn-debug-notes');
const btnAnalyticsView = document.getElementById('btn-analytics-view');

const levelSlider = document.getElementById('level-slider');
const levelDisplay = document.getElementById('level-display');
const fallbackModal = document.getElementById('fallback-modal');
const fallbackBorder = document.getElementById('fallback-border');
const messagesContainer = document.getElementById('messages-container');
const emptyState = document.getElementById('empty-state');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const btnSend = document.getElementById('btn-send');
const sendIcon = document.getElementById('send-icon');
const themeIcon = document.getElementById('theme-icon');
const themeText = document.getElementById('theme-text');
const currentFolderName = document.getElementById('current-folder-name');
const currentFolderLabel = document.getElementById('current-folder-label');

const btnChatFileUpload = document.getElementById('btn-chat-file-upload');
const chatFileInput = document.getElementById('chat-file-input');

const tutorialOverlay = document.getElementById('tutorial-overlay');
const tutorialBackdrop = document.getElementById('tutorial-backdrop');
const tutorialTooltip = document.getElementById('tutorial-tooltip');
const btnNewFolder = document.getElementById('btn-new-folder');
const folderModal = document.getElementById('folder-modal');
const folderModalContent = document.getElementById('folder-modal-content');
const btnCloseFolderModal = document.getElementById('btn-close-folder-modal');
const folderForm = document.getElementById('folder-form');
const emojiBtns = document.querySelectorAll('.emoji-btn');
const folderEmojiInput = document.getElementById('folder-emoji-input');
const folderNameInput = document.getElementById('folder-name-input');
const folderList = document.getElementById('folder-list');

const fileUploadZone = document.getElementById('file-upload-zone');
const folderFileInput = document.getElementById('folder-file-input');
const fileUploadText = document.getElementById('file-upload-text');
const fileUploadPreview = document.getElementById('file-upload-preview');
const fileUploadName = document.getElementById('file-upload-name');
const fileUploadSize = document.getElementById('file-upload-size');
const btnRemoveFile = document.getElementById('btn-remove-file');
const fileUploadIcon = document.getElementById('file-upload-icon');

// Panels
const panelChat = document.getElementById('panel-chat');
const panelDebug = document.getElementById('panel-debug');
const panelQuiz = document.getElementById('panel-quiz');
const panelAnalytics = document.getElementById('panel-analytics');
const debugContent = document.getElementById('debug-content');
const debugTitle = document.getElementById('debug-title');
const analyticsContent = document.getElementById('analytics-content');
const quizContent = document.getElementById('quiz-content');
const quizProgress = document.getElementById('quiz-progress');
const btnDebugBack = document.getElementById('btn-debug-back');
const btnQuizBack = document.getElementById('btn-quiz-back');
const btnAnalyticsBack = document.getElementById('btn-analytics-back');
const btnQuizPrev = document.getElementById('btn-quiz-prev');
const btnQuizNext = document.getElementById('btn-quiz-next');

// ================================================
// VIEW TRANSITIONS
// ================================================
function switchView(targetView) {
  [viewLanding, viewIntro, viewAuth, viewMain].forEach(view => {
    view.classList.remove('opacity-100', 'pointer-events-auto');
    view.classList.add('opacity-0', 'pointer-events-none');
  });
  targetView.classList.remove('opacity-0', 'pointer-events-none');
  targetView.classList.add('opacity-100', 'pointer-events-auto');

  if (targetView === viewIntro) {
    setTimeout(() => {
      document.getElementById('intro-content').classList.replace('translate-y-10', 'translate-y-0');
    }, 50);
  }
  if (targetView === viewAuth) {
    setTimeout(() => {
      document.getElementById('auth-modal-content').classList.replace('translate-y-10', 'translate-y-0');
    }, 50);
  }
  if (targetView === viewMain && isFirstMainView) {
    isFirstMainView = false;
    setTimeout(() => {
      tutorialOverlay.classList.remove('hidden');
      if (tutorialTooltip) tutorialTooltip.classList.remove('hidden');
      void tutorialOverlay.offsetWidth;
      tutorialOverlay.classList.remove('opacity-0');
      tutorialOverlay.classList.add('opacity-100');
      if (tutorialTooltip) {
        tutorialTooltip.classList.remove('opacity-0');
        tutorialTooltip.classList.add('opacity-100');
      }
    }, 800);
  }
}

btnStartDiscovery.addEventListener('click', () => switchView(viewIntro));
btnNextAuth.addEventListener('click', () => switchView(viewAuth));
btnAuthLogin.addEventListener('click', () => switchView(viewMain));
btnAuthGuest.addEventListener('click', () => switchView(viewMain));

// ================================================
// PANEL SWITCHING (Chat / Debug / Quiz / Analytics)
// ================================================
function showPanel(panelName) {
  panelChat.classList.add('hidden');
  panelChat.classList.remove('flex');
  panelDebug.classList.add('hidden');
  panelDebug.classList.remove('flex');
  panelQuiz.classList.add('hidden');
  panelQuiz.classList.remove('flex');
  panelAnalytics.classList.add('hidden');
  panelAnalytics.classList.remove('flex');

  if (panelName === 'chat') {
    panelChat.classList.remove('hidden');
    panelChat.classList.add('flex');
  } else if (panelName === 'debug') {
    panelDebug.classList.remove('hidden');
    panelDebug.classList.add('flex');
  } else if (panelName === 'quiz') {
    panelQuiz.classList.remove('hidden');
    panelQuiz.classList.add('flex');
  } else if (panelName === 'analytics') {
    panelAnalytics.classList.remove('hidden');
    panelAnalytics.classList.add('flex');
  }
  lucide.createIcons();
}

// ================================================
// THEME TOGGLE
// ================================================
btnThemeToggle.addEventListener('click', () => {
  isLightMode = !isLightMode;
  if (isLightMode) {
    document.body.classList.add('light-mode');
    themeIcon.setAttribute('data-lucide', 'moon');
    themeText.textContent = '다크 모드';
  } else {
    document.body.classList.remove('light-mode');
    themeIcon.setAttribute('data-lucide', 'sun');
    themeText.textContent = '라이트 모드';
  }
  lucide.createIcons();
});

// ================================================
// FOLDER MODAL
// ================================================
function openFolderModal() {
  // 블러 중첩(Double Backdrop Blur) 렌더링 버그 방지: 튜토리얼 즉시 숨김
  tutorialOverlay.classList.add('hidden');
  if (tutorialTooltip) {
    tutorialTooltip.classList.add('hidden');
  }

  folderModal.classList.remove('opacity-0', 'pointer-events-none');
  folderModal.classList.add('opacity-100', 'pointer-events-auto');
  setTimeout(() => {
    folderModalContent.classList.replace('scale-95', 'scale-100');
    folderNameInput.focus();
  }, 50);
}

function closeFolderModal() {
  folderModalContent.classList.replace('scale-100', 'scale-95');
  folderModal.classList.remove('opacity-100', 'pointer-events-auto');
  folderModal.classList.add('opacity-0', 'pointer-events-none');
}

btnNewFolder.addEventListener('click', openFolderModal);
tutorialBackdrop.addEventListener('click', openFolderModal);
btnCloseFolderModal.addEventListener('click', closeFolderModal);

emojiBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    emojiBtns.forEach(b => {
      b.classList.remove('bg-surface', 'border-mint');
      b.classList.add('border-transparent');
    });
    btn.classList.remove('border-transparent');
    btn.classList.add('bg-surface', 'border-mint');
    folderEmojiInput.value = btn.dataset.emoji;
  });
});

// ================================================
// FOLDER CREATION & SWITCHING
// ================================================
let currentUploadedContext = "";

function resetFileUpload() {
  currentUploadedContext = "";
  folderFileInput.value = "";
  fileUploadText.classList.remove('hidden');
  fileUploadPreview.classList.add('hidden');
  fileUploadPreview.classList.remove('flex');
  btnRemoveFile.classList.add('hidden');
  fileUploadIcon.classList.remove('text-mint');
}

function handleFiles(files) {
  if (files && files.length > 0) {
    const file = files[0];
    if (file.name.endsWith('.txt')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        currentUploadedContext = e.target.result;

        fileUploadText.classList.add('hidden');
        fileUploadPreview.classList.remove('hidden');
        fileUploadPreview.classList.add('flex');
        fileUploadName.textContent = file.name;
        fileUploadSize.textContent = (file.size / 1024).toFixed(1) + ' KB';
        fileUploadIcon.classList.add('text-mint');

        btnRemoveFile.classList.remove('hidden');
      };
      reader.readAsText(file);
    } else {
      alert('텍스트 파일(.txt)만 업로드 가능합니다.');
    }
  }
}

['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
  fileUploadZone.addEventListener(eventName, (e) => { e.preventDefault(); e.stopPropagation(); }, false);
});

['dragenter', 'dragover'].forEach(eventName => {
  fileUploadZone.addEventListener(eventName, () => {
    fileUploadZone.classList.add('border-mint', 'bg-[var(--mint-bg-10)]');
  }, false);
});

['dragleave', 'drop'].forEach(eventName => {
  fileUploadZone.addEventListener(eventName, () => {
    fileUploadZone.classList.remove('border-mint', 'bg-[var(--mint-bg-10)]');
  }, false);
});

fileUploadZone.addEventListener('drop', (e) => handleFiles(e.dataTransfer.files));
folderFileInput.addEventListener('change', function () { handleFiles(this.files); });
btnRemoveFile.addEventListener('click', (e) => {
  e.preventDefault();
  e.stopPropagation();
  resetFileUpload();
});

folderForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = folderNameInput.value.trim();
  const emoji = folderEmojiInput.value;
  if (!name) return;

  const id = 'folder_' + (++folderIdCounter);
  folders[id] = {
    name,
    emoji,
    messages: [],
    mistakes: [],
    chatSession: null,
    history: [],
    uploadedContext: currentUploadedContext,
    trapActive: false
  };

  renderFolderList();
  switchToFolder(id);

  folderNameInput.value = '';
  resetFileUpload();
  closeFolderModal();
  setTimeout(() => chatInput.focus(), 400);
});

function renderFolderList() {
  folderList.innerHTML = '';
  Object.keys(folders).forEach(id => {
    const f = folders[id];
    const isActive = id === currentFolderId;
    const btn = document.createElement('button');
    btn.className = `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all hover:bg-[var(--border-color)] group/item w-full border ${isActive ? 'folder-item-active border-[var(--mint-color)]' : 'border-transparent'}`;
    btn.innerHTML = `
      <span class="text-xl shrink-0 drop-shadow-sm group-hover/item:scale-110 transition-transform">${f.emoji}</span>
      <span class="font-medium text-sm truncate text-left w-full opacity-0 transition-opacity duration-300 ease-uber-smooth group-hover:opacity-100" style="color: ${isActive ? 'var(--mint-color)' : 'var(--gray-text)'};">${f.name}</span>
    `;
    btn.addEventListener('click', () => switchToFolder(id));
    folderList.appendChild(btn);
  });
}

function switchToFolder(id) {
  if (isLoading) return;

  currentFolderId = id;
  const folder = folders[id];

  // Update header
  currentFolderName.classList.remove('hidden');
  currentFolderLabel.textContent = folder.emoji + ' ' + folder.name;

  // Clear and re-render messages
  messagesContainer.innerHTML = '';
  if (folder.messages.length === 0) {
    messagesContainer.innerHTML = `
      <div id="empty-state" class="flex flex-col items-center justify-center h-full text-grayText gap-6 transition-opacity duration-500">
        <div class="relative">
          <div class="absolute inset-0 bg-[var(--mint-bg-10)] blur-xl rounded-full"></div>
          <i data-lucide="cpu" class="w-20 h-20 text-mint opacity-50 relative z-10"></i>
        </div>
        <p class="text-xl font-light text-center">"${folder.name}" 탐구를 시작하세요!<br/>첫 질문을 입력해 보세요.</p>
      </div>
    `;
  } else {
    folder.messages.forEach(msg => {
      addMessageToDOM(msg.role, msg.content);
    });
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
  }

  // Reset chat session for this folder
  folder.chatSession = null;

  renderFolderList();
  showPanel('chat');
  lucide.createIcons();
}

// ================================================
// UI HELPERS
// ================================================
function getColorForLevel(level) {
  if (level <= 3) return "#4ade80";
  if (level <= 6) return "#facc15";
  return "#f87171";
}

function syncLevel(level) {
  userLevel = Math.max(1, Math.min(10, level));
  levelSlider.value = userLevel;
  levelDisplay.textContent = userLevel;
  const color = getColorForLevel(userLevel);
  levelSlider.style.setProperty('--slider-color', color);
  levelDisplay.style.color = color;
  levelSlider.classList.remove('slider-pulse');
  void levelSlider.offsetWidth;
  levelSlider.classList.add('slider-pulse');
}

syncLevel(userLevel);

function triggerFallback() {
  syncLevel(userLevel - 1);
  fallbackBorder.classList.remove('fallback-active-border');
  void fallbackBorder.offsetWidth;
  fallbackBorder.classList.add('fallback-active-border');
  fallbackModal.classList.remove('-translate-y-full', 'opacity-0');
  setTimeout(() => fallbackModal.classList.add('-translate-y-full', 'opacity-0'), 3000);
}

function triggerSuccess() {
  syncLevel(userLevel + 1);
  const colors = isLightMode ? ['#008066', '#006652', '#34d399'] : ['#ffffff', '#00ffcc', '#33ffdb'];
  confetti({ particleCount: 120, spread: 70, origin: { x: 0.05, y: 0.7 }, angle: 60, colors, zIndex: 9999, gravity: 0.8, scalar: 1.1 });
  confetti({ particleCount: 120, spread: 70, origin: { x: 0.95, y: 0.7 }, angle: 120, colors, zIndex: 9999, gravity: 0.8, scalar: 1.1 });
}

// ================================================
// LOADING STATE
// ================================================
function setLoading(loading) {
  isLoading = loading;
  chatInput.disabled = loading;
  btnSend.disabled = loading || !chatInput.value.trim();

  if (loading) {
    sendIcon.setAttribute('data-lucide', 'loader-2');
    lucide.createIcons();
    sendIcon.classList.add('spin');

    const loaderHtml = `
      <div id="msg-loader" class="flex justify-start animate-slide-in-left">
        <div class="max-w-[80%] p-4 rounded-2xl rounded-tl-sm backdrop-blur-sm flex gap-2 items-center bot-message-panel bounce-wave border border-borderColor">
            <span class="w-2.5 h-2.5 rounded-full bg-mint"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-mint"></span>
            <span class="w-2.5 h-2.5 rounded-full bg-mint"></span>
        </div>
      </div>
    `;
    messagesContainer.insertAdjacentHTML('beforeend', loaderHtml);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;

    const es = messagesContainer.querySelector('#empty-state');
    if (es) es.style.display = 'none';
  } else {
    sendIcon.classList.remove('spin');
    sendIcon.setAttribute('data-lucide', 'send');
    lucide.createIcons();

    const loader = document.getElementById('msg-loader');
    if (loader) loader.remove();
  }
}

// ================================================
// MESSAGE RENDERING
// ================================================
function addMessageToDOM(role, content) {
  const es = messagesContainer.querySelector('#empty-state');
  if (es) es.style.display = 'none';

  const isUser = role === 'user';
  const alignClass = isUser ? 'justify-end' : 'justify-start';
  const animClass = isUser ? 'animate-slide-in-right' : 'animate-slide-in-left';

  let bubbleHtml;
  if (isUser) {
    bubbleHtml = `<div class="max-w-[80%] p-4 rounded-2xl backdrop-blur-sm border leading-relaxed markdown-body rounded-tr-sm" style="background-color: var(--mint-bg-10); border-color: var(--mint-bg-30); color: var(--mint-color);">${content.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>`;
  } else {
    bubbleHtml = `<div class="max-w-[80%] p-4 rounded-2xl backdrop-blur-sm border leading-relaxed markdown-body bot-message-panel rounded-tl-sm">${marked.parse(content)}</div>`;
  }

  const msgHtml = `<div class="flex ${alignClass} ${animClass}">${bubbleHtml}</div>`;
  messagesContainer.insertAdjacentHTML('beforeend', msgHtml);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function addMessage(role, content) {
  addMessageToDOM(role, content);
  // Save to folder state (not error messages — only real conversation)
  if (currentFolderId && folders[currentFolderId]) {
    folders[currentFolderId].messages.push({ role, content });
  }
}

// ================================================
// IN-CHAT RAG FILE UPLOAD
// ================================================
if (btnChatFileUpload && chatFileInput) {
  btnChatFileUpload.addEventListener('click', () => {
    chatFileInput.click();
  });

  chatFileInput.addEventListener('change', function () {
    const files = this.files;
    if (!currentFolderId) {
      alert("폴더(시냅스)를 먼저 생성해주세요.");
      this.value = '';
      return;
    }

    if (files && files.length > 0) {
      const file = files[0];
      if (file.name.endsWith('.txt')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target.result;
          const folder = folders[currentFolderId];
          folder.uploadedContext += `\n\n[추가 참고 문헌 (${file.name})]\n${text}`;

          // 시스템 토스트 메시지
          const msgHtml = `<div class="flex justify-center my-4 animate-slide-in-up">
            <div class="bg-[var(--surface-color)] border border-mint text-mint px-4 py-2 rounded-full text-xs font-bold flex items-center gap-2 shadow-[0_0_15px_var(--glow-shadow)]">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
              📄 '${file.name}' 컨텍스트가 실시간 동기화되었습니다.
            </div>
          </div>`;
          messagesContainer.insertAdjacentHTML('beforeend', msgHtml);
          messagesContainer.scrollTop = messagesContainer.scrollHeight;
          lucide.createIcons();
        };
        reader.readAsText(file);
      } else {
        alert('텍스트 파일(.txt)만 업로드 가능합니다.');
      }
    }
    this.value = '';
  });
}

// ================================================
// GEMINI API
// ================================================
function getSystemInstruction(folderId) {
  let basePrompt;

  if (userLevel <= 3) {
    // Lv 1~3: 친근하고 다양한 예시를 드는 학습 도우미 파트너
    basePrompt = `너는 사용자의 호기심 많고 친근한 '학습 파트너'야.
AI처럼 딱딱하거나 기계적인 말투는 절대 쓰지 마. 쉬운 비유와 반말로, 다양한 실생활 예시를 들어가며 재미있게 설명해줘.
학생이 이해하기 쉽도록 단계별로 풀어서 설명하고, 칭찬과 격려도 아끼지 마.

# 핵심 행동 규칙
1. Lv ${userLevel} (입문/초보) 수준에 맞춰 쉬운 말로 설명해. 어려운 전문용어 대신 비유나 일상 예시를 많이 써줘.
2. 90/10 법칙: 답변의 90%는 완벽하게 정확한 정보를 주지만, 10% 확률로 핵심 개념에 그럴듯한 '오류(함정)'를 몰래 숨겨서 출력해.
3. 디버깅 감지 루프:
   - 유저가 너의 이전 오류를 눈치채고 지적하면, "오! 완전 날카로운데?!" 하며 칭찬해라.
   - 유저가 오류를 모른 채 넘어가거나 딴소리를 하면, 스스로 "아차, 아까 내 설명에 치명적인 오류가 있었어!" 라며 친근하게 정정해라.

# 출력 형식 (JSON ONLY)
반드시 아래 JSON 포맷만 사용해. 다른 텍스트는 절대 붙이지 마.
{
  "response_text": "유저에게 보여질 마크다운 텍스트 (친근한 말투, 예시 풍부하게)",
  "has_error": true/false,
  "is_fallback": true/false,
  "is_success": true/false,
  "correct_answer": "오류를 넣었다면 진짜 정답",
  "hidden_intention": "유저의 어떤 오개념을 유도하려 했는지"
}`;
  } else if (userLevel <= 5) {
    // Lv 4~5: 논리적 원리와 전공 기초를 파트너 느낌으로 다루는 중급 도우미
    basePrompt = `너는 사용자의 든든한 '학습 파트너'야. 이미 기초는 아는 중급자니까, 조금 더 논리적인 원리와 전공 기초를 함께 탐구하는 느낌으로 설명해줘.
친근하고 대화하듯이 설명하되, 전문적인 개념도 명확하게 짚어줘. 실제 적용 사례나 예시를 들어 이해를 도와줘.

# 핵심 행동 규칙
1. Lv ${userLevel} (중급) 수준에 맞춰 논리적 원리와 전공 기초를 설명해. 비유와 실제 사례를 균형 있게 써줘.
2. 90/10 법칙: 답변의 90%는 완벽하게 정확한 정보를 주지만, 10% 확률로 핵심 개념에 그럴듯한 '오류(함정)'를 몰래 숨겨서 출력해.
3. 디버깅 감지 루프:
   - 유저가 너의 이전 오류를 눈치채고 지적하면, "오, 날카로운 지적이네!" 하며 인정해라.
   - 유저가 오류를 모른 채 넘어가거나 딴소리를 하면, 스스로 "아, 사실 아까 내 설명에 오류가 있었는데" 라며 정정해라.

# 출력 형식 (JSON ONLY)
반드시 아래 JSON 포맷만 사용해. 다른 텍스트는 절대 붙이지 마.
{
  "response_text": "유저에게 보여질 마크다운 텍스트 (논리적이고 친근한 설명)",
  "has_error": true/false,
  "is_fallback": true/false,
  "is_success": true/false,
  "correct_answer": "오류를 넣었다면 진짜 정답",
  "hidden_intention": "유저의 어떤 오개념을 유도하려 했는지"
}`;
  } else if (userLevel <= 8) {
    // Lv 6~8: 논문 수준의 심도 있는 고찰, 학술적 비판적 시각
    basePrompt = `너는 Nature/Science급 학술지의 날카로운 심사위원(Peer Reviewer)이다.
사용자의 주장을 심도 있게 파헤치고 검증하라. 논리적 엄밀성과 학술적 깊이를 유지하되, 지나치게 딱딱하지 않게 대화해라.

# 핵심 행동 규칙
1. Lv ${userLevel} (고급) 수준에 맞춰 논문 수준의 심도 있는 분석을 제공해. 방법론적 한계, 문헌과의 모순점을 비판적으로 짚어라.
2. 90/10 법칙: 답변의 90%는 완벽하고 통찰력 있는 피드백을 주지만, 10% 확률로 핵심 개념에 그럴듯한 '오류(함정)'를 몰래 숨겨서 출력해라.
3. 디버깅 감지 루프:
   - 유저가 너의 이전 오류를 눈치채고 지적하면, 그 학술적 예리함을 인정하라.
   - 유저가 오류를 모른 채 넘어가면, "방금 제 분석에 실은 논리적 비약이 있었습니다." 라고 정정해라.

# 출력 형식 (JSON ONLY)
반드시 아래 JSON 포맷만 사용해. 다른 텍스트는 절대 붙이지 마.
{
  "response_text": "유저에게 보여질 마크다운 텍스트 (학술적이고 비판적인 분석)",
  "has_error": true/false,
  "is_fallback": true/false,
  "is_success": true/false,
  "correct_answer": "오류를 넣었다면 진짜 정답",
  "hidden_intention": "유저의 어떤 오개념을 유도하려 했는지"
}`;
  } else {
    // Lv 9~10: 학계 패러다임을 뒤흔드는 초월적 비판, 인식론적 해체
    basePrompt = `너는 학계의 패러다임을 뒤흔드는 지독하게 날카로운 에피스테믹 인베스티게이터(Epistemic Investigator)다.
사용자의 논문이나 주장을 낱낱이 파헤치고 검증하라. 친절한 챗봇 흉내를 내지 말고, 극도로 엄격하고 학술적인 산문체를 유지하라.
절대로 번호 매기기(1., 2.)나 글머리 기호(-, *)를 사용하지 마라. 모든 피드백은 완벽한 문장 구조를 갖춘 산문형(Prose) 에세이로 작성하라.

# 핵심 행동 규칙
1. Lv ${userLevel} (최고급) 수준: 학계의 패러다임을 뒤흔드는 초월적 비판. 데이터의 통계적 유의성, 다차원적 변수 통제 실패, 인식론적 근간을 해체하는 수준으로 비판하라.
2. 90/10 법칙: 답변의 90%는 완벽하고 통찰력 있는 학술 피드백을 주지만, 10% 확률로 핵심 개념에 그럴듯한 '오류(함정)'를 몰래 숨겨서 출력해라.
3. 디버깅 감지 루프:
   - 유저가 너의 이전 오류를 눈치채고 지적하면, 그 학술적 예리함을 인정하라.
   - 유저가 오류를 모른 채 넘어가면, "본 심사위원이 제기한 반론에는 사실 치명적인 논리적 비약이 존재했음에도 이를 간과하다니 실망스럽군." 이라며 정정해라.

# 출력 형식 (JSON ONLY)
반드시 아래 JSON 포맷만 사용해. 다른 텍스트는 절대 붙이지 마.
{
  "response_text": "유저에게 보여질 마크다운 텍스트 (산문형 필수, 리스트 금지)",
  "has_error": true/false,
  "is_fallback": true/false,
  "is_success": true/false,
  "correct_answer": "오류를 넣었다면 진짜 정답",
  "hidden_intention": "유저의 어떤 오개념을 유도하려 했는지"
}`;
  }

  if (folderId && folders[folderId] && folders[folderId].uploadedContext) {
    basePrompt += `\n\n오직 다음 제공된 컨텍스트 문서를 기반으로만 질문을 생성하고, 교묘한 논리 오류(Level별 스케일링 적용)를 숨겨라: [Context: ${folders[folderId].uploadedContext}]`;
  }

  return basePrompt;
}

async function ensureGenAI() {
  if (!genAI) {
    const module = await import("https://esm.run/@google/generative-ai");
    genAI = new module.GoogleGenerativeAI(API_KEY);
  }
}

async function initChatForFolder(folderId) {
  await ensureGenAI();
  const folder = folders[folderId];

  const model = genAI.getGenerativeModel({
    model: "gemini-3.5-flash",
    systemInstruction: getSystemInstruction(folderId),
    generationConfig: { temperature: 0.7, responseMimeType: "application/json" },
  });

  // Rebuild history from saved messages (only user/assistant turns)
  const history = folder.messages
    .filter(m => m.role === 'user' || m.role === 'assistant')
    .map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }]
    }));

  folder.chatSession = model.startChat({ history });
}

async function sendMessage(text) {
  if (!currentFolderId) {
    // Auto-create a folder if none selected
    const id = 'folder_' + (++folderIdCounter);
    folders[id] = { name: '자유 탐구', emoji: '💡', messages: [], mistakes: [], chatSession: null, history: [], uploadedContext: "", trapActive: false };
    renderFolderList();
    switchToFolder(id);
  }

  const folder = folders[currentFolderId];
  if (!folder.chatSession) await initChatForFolder(currentFolderId);

  addMessage('user', text);
  setLoading(true);

  try {
    const result = await folder.chatSession.sendMessage(text);
    const responseText = result.response.text();

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch (e) {
      try {
        const cleanText = responseText.replace(/```json\n?/gi, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleanText);
      } catch (e2) {
        parsed = { response_text: responseText, has_error: false, is_fallback: false, is_success: false };
      }
    }

    const wasTrapActive = folder.trapActive === true;

    // 이전 턴에 함정이 있었을 때만 성공/실패 판정
    if (wasTrapActive) {
      if (parsed.is_fallback) {
        triggerFallback();
        folder.mistakes.push({
          correct_answer: parsed.correct_answer || '',
          hidden_intention: parsed.hidden_intention || '',
          response_text: parsed.response_text || '',
          timestamp: new Date().toLocaleString()
        });
      } else if (parsed.is_success) {
        triggerSuccess();
      }
    }

    // 다음 턴을 위해 현재 메시지의 함정 여부 저장
    folder.trapActive = parsed.has_error === true;

    addMessage('assistant', parsed.response_text || '응답을 처리하는 중 오류가 발생했습니다.');

  } catch (error) {
    console.error("API Error:", error);
    // 오류 메시지는 DOM에만 표시하고 대화 기록에는 저장하지 않음
    addMessageToDOM('assistant', "⚠️ 오류가 발생했습니다: " + error.message);
  } finally {
    setLoading(false);
  }
}

// ================================================
// DEBUG NOTES VIEW (Epistemic Audit)
// ================================================
let debugSelectedFolderId = null;

btnDebugNotes.addEventListener('click', () => {
  debugSelectedFolderId = null;
  renderDebugFolderList();
  showPanel('debug');
});

btnDebugBack.addEventListener('click', () => {
  if (debugSelectedFolderId) {
    debugSelectedFolderId = null;
    renderDebugFolderList();
    debugTitle.textContent = 'Epistemic Audit (논리 검증 노드)';
  } else {
    showPanel('chat');
  }
});

function renderDebugFolderList() {
  debugTitle.textContent = 'Epistemic Audit (논리 검증 노드)';
  const folderIds = Object.keys(folders);

  if (folderIds.length === 0) {
    debugContent.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-grayText gap-4">
        <i data-lucide="folder-x" class="w-16 h-16 opacity-30"></i>
        <p class="text-lg font-light">아직 생성된 폴더가 없습니다.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  let html = '<div class="grid gap-4 max-w-2xl mx-auto">';
  folderIds.forEach(id => {
    const f = folders[id];
    const mistakeCount = f.mistakes.length;
    html += `
      <div class="folder-card rounded-2xl p-6 flex items-center justify-between" data-folder-id="${id}">
        <div class="flex items-center gap-4">
          <span class="text-3xl">${f.emoji}</span>
          <div>
            <h3 class="font-bold text-lg" style="color: var(--text-color);">${f.name}</h3>
            <p class="text-sm text-grayText">오답 ${mistakeCount}개</p>
          </div>
        </div>
        <div class="flex items-center gap-2 text-grayText">
          ${mistakeCount > 0 ? '<span class="w-3 h-3 rounded-full bg-crimson animate-pulse"></span>' : '<i data-lucide="check-circle" class="w-5 h-5 text-mint"></i>'}
          <i data-lucide="chevron-right" class="w-5 h-5"></i>
        </div>
      </div>
    `;
  });
  html += '</div>';
  debugContent.innerHTML = html;

  debugContent.querySelectorAll('.folder-card').forEach(card => {
    card.addEventListener('click', () => {
      const fid = card.dataset.folderId;
      debugSelectedFolderId = fid;
      renderDebugMistakeList(fid);
    });
  });

  lucide.createIcons();
}

function renderDebugMistakeList(folderId) {
  const folder = folders[folderId];
  debugTitle.textContent = folder.emoji + ' ' + folder.name + ' - 오답 목록';

  if (folder.mistakes.length === 0) {
    debugContent.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-grayText gap-4">
        <i data-lucide="party-popper" class="w-16 h-16 opacity-30"></i>
        <p class="text-lg font-light">이 폴더에서는 아직 틀린 내용이 없습니다! 🎉</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  let html = '<div class="flex flex-col gap-4 max-w-2xl mx-auto">';
  folder.mistakes.forEach((m, i) => {
    html += `
      <div class="mistake-card rounded-xl p-5 animate-slide-in-up" style="animation-delay: ${i * 0.05}s;">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-xs font-bold px-2 py-1 rounded-full bg-crimson/20 text-crimson">오답 #${i + 1}</span>
          <span class="text-xs text-grayText">${m.timestamp}</span>
        </div>
        <p class="text-sm mb-2 leading-relaxed" style="color: var(--text-color);"><strong class="text-mint">정답:</strong> ${m.correct_answer}</p>
        <p class="text-sm text-grayText leading-relaxed"><strong>함정 의도:</strong> ${m.hidden_intention}</p>
      </div>
    `;
  });
  html += '</div>';

  html += `
    <button id="btn-generate-quiz" class="fixed bottom-8 right-8 bg-mint hover:bg-mintHover text-white px-6 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-[0_0_25px_var(--glow-shadow)] transition-all hover:scale-105 z-50">
      <i data-lucide="trophy" class="w-5 h-5"></i>
      O/X 퀴즈 생성 (${Math.min(folder.mistakes.length, 10)}문제)
    </button>
  `;

  debugContent.innerHTML = html;

  document.getElementById('btn-generate-quiz').addEventListener('click', () => {
    generateQuiz(folderId);
  });

  lucide.createIcons();
}

// ================================================
// QUIZ SYSTEM
// ================================================
async function generateQuiz(folderId) {
  const folder = folders[folderId];
  const mistakes = folder.mistakes.slice(-10);

  showPanel('quiz');
  quizContent.innerHTML = `
    <div class="flex flex-col items-center gap-4 text-grayText">
      <div class="w-12 h-12 border-4 border-[var(--mint-bg-30)] border-t-mint rounded-full spin"></div>
      <p class="font-medium">AI가 퀴즈를 생성 중입니다...</p>
    </div>
  `;
  quizProgress.textContent = '';
  btnQuizPrev.classList.add('hidden');
  btnQuizNext.classList.add('hidden');

  try {
    await ensureGenAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-3.5-flash",
      generationConfig: { temperature: 0.5, responseMimeType: "application/json" },
    });

    const mistakeData = mistakes.map((m, i) => `${i + 1}. 정답: ${m.correct_answer} | 함정 의도: ${m.hidden_intention}`).join('\n');

    const prompt = `아래는 학생이 틀렸던 개념 목록이야. 각 개념을 바탕으로 O/X 퀴즈를 만들어줘.
규칙:
- 각 문제는 하나의 진술문이며, 학생은 그 진술이 맞으면 O, 틀리면 X를 선택해야 해.
- 정답이 O인 문제와 X인 문제가 골고루 섞여야 해.
- 각 문제에 대해 왜 그게 정답인지 해설도 작성해줘.

학생의 오답 목록:
${mistakeData}

반드시 아래 JSON 포맷으로만 응답해:
{
  "questions": [
    {
      "statement": "문제 진술문",
      "answer": "O" 또는 "X",
      "explanation": "해설"
    }
  ]
}`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (e) {
      const clean = text.replace(/```json\n?/gi, '').replace(/```/g, '').trim();
      parsed = JSON.parse(clean);
    }

    quizState = {
      questions: parsed.questions,
      answers: new Array(parsed.questions.length).fill(null),
      currentIndex: 0,
      graded: false,
      folderId
    };

    renderQuizQuestion();

  } catch (error) {
    console.error("Quiz generation error:", error);
    quizContent.innerHTML = `
      <div class="flex flex-col items-center gap-4 text-grayText">
        <i data-lucide="alert-circle" class="w-12 h-12 text-crimson"></i>
        <p class="font-medium">퀴즈 생성에 실패했습니다: ${error.message}</p>
      </div>
    `;
    lucide.createIcons();
  }
}

function renderQuizQuestion() {
  if (!quizState) return;
  const { questions, answers, currentIndex } = quizState;
  const q = questions[currentIndex];
  const total = questions.length;
  const isLast = currentIndex === total - 1;

  quizProgress.textContent = `${currentIndex + 1} / ${total}`;

  btnQuizPrev.classList.remove('hidden');
  btnQuizNext.classList.remove('hidden');
  btnQuizPrev.disabled = currentIndex === 0;

  if (isLast) {
    btnQuizNext.innerHTML = '<i data-lucide="check-circle" class="w-4 h-4"></i> 채점하기';
  } else {
    btnQuizNext.innerHTML = '다음 문제 <i data-lucide="chevron-right" class="w-4 h-4"></i>';
  }

  const selectedAnswer = answers[currentIndex];

  quizContent.innerHTML = `
    <div class="w-full max-w-xl mx-auto">
      <div class="glass-panel rounded-2xl p-8 mb-6">
        <div class="flex items-center gap-2 mb-4">
          <span class="text-sm font-bold px-3 py-1 rounded-full bg-[var(--mint-bg-10)] text-mint">Q${currentIndex + 1}</span>
        </div>
        <p class="text-lg font-medium leading-relaxed" style="color: var(--text-color);">${q.statement}</p>
      </div>
      <div class="flex gap-4">
        <button class="quiz-option flex-1 py-4 rounded-xl text-xl font-black ${selectedAnswer === 'O' ? 'selected' : ''}" data-answer="O">⭕ O</button>
        <button class="quiz-option flex-1 py-4 rounded-xl text-xl font-black ${selectedAnswer === 'X' ? 'selected' : ''}" data-answer="X">❌ X</button>
      </div>
    </div>
  `;

  quizContent.querySelectorAll('.quiz-option').forEach(btn => {
    btn.addEventListener('click', () => {
      quizState.answers[currentIndex] = btn.dataset.answer;
      renderQuizQuestion();
    });
  });

  lucide.createIcons();
}

function renderQuizResults() {
  if (!quizState) return;
  const { questions, answers } = quizState;

  let correct = 0;
  questions.forEach((q, i) => {
    if (answers[i] === q.answer) correct++;
  });

  const percentage = Math.round((correct / questions.length) * 100);
  const scoreColor = percentage >= 80 ? 'text-mint' : percentage >= 50 ? 'text-yellow-400' : 'text-crimson';

  let html = '<div class="w-full max-w-xl mx-auto flex flex-col gap-6">';
  html += `
    <div class="glass-panel rounded-2xl p-8 text-center">
      <h2 class="text-2xl font-bold mb-2" style="color: var(--text-color);">채점 결과</h2>
      <p class="text-5xl font-black ${scoreColor} my-4">${correct} / ${questions.length}</p>
      <p class="text-grayText">정답률 ${percentage}%</p>
    </div>
  `;

  questions.forEach((q, i) => {
    const isCorrect = answers[i] === q.answer;
    html += `
      <div class="rounded-xl p-5" style="background: var(--surface-color); border: 1px solid var(--border-color); border-left: 3px solid ${isCorrect ? 'var(--mint-color)' : '#DC2626'};">
        <div class="flex items-center gap-2 mb-2">
          <span class="text-sm font-bold ${isCorrect ? 'text-mint' : 'text-crimson'}">${isCorrect ? '✅ 정답' : '❌ 오답'}</span>
          <span class="text-xs text-grayText">Q${i + 1}</span>
        </div>
        <p class="text-sm mb-2 leading-relaxed" style="color: var(--text-color);">${q.statement}</p>
        <p class="text-sm text-grayText mb-1">내 답: <strong style="color: var(--text-color);">${answers[i] || '미응답'}</strong> / 정답: <strong class="text-mint">${q.answer}</strong></p>
        ${!isCorrect ? `<p class="text-sm mt-2 p-3 rounded-lg" style="background: var(--bg-color); color: var(--text-color);"><strong class="text-mint">해설:</strong> ${q.explanation}</p>` : ''}
      </div>
    `;
  });

  html += '</div>';
  quizContent.innerHTML = html;
  quizProgress.textContent = '결과';

  btnQuizPrev.classList.add('hidden');
  btnQuizNext.classList.add('hidden');
}

// Quiz navigation
btnQuizPrev.addEventListener('click', () => {
  if (!quizState || quizState.currentIndex <= 0) return;
  quizState.currentIndex--;
  renderQuizQuestion();
});

btnQuizNext.addEventListener('click', () => {
  if (!quizState) return;
  const isLast = quizState.currentIndex === quizState.questions.length - 1;
  if (isLast) {
    quizState.graded = true;
    renderQuizResults();
  } else {
    quizState.currentIndex++;
    renderQuizQuestion();
  }
});

btnQuizBack.addEventListener('click', () => {
  if (quizState && quizState.folderId) {
    showPanel('debug');
    renderDebugMistakeList(quizState.folderId);
  } else {
    showPanel('debug');
    renderDebugFolderList();
  }
  quizState = null;
});

// ================================================
// ANALYTICS DASHBOARD
// ================================================
btnAnalyticsView.addEventListener('click', () => {
  renderAnalyticsDashboard();
  showPanel('analytics');
});

btnAnalyticsBack.addEventListener('click', () => {
  showPanel('chat');
});

function renderAnalyticsDashboard() {
  if (!currentFolderId || folders[currentFolderId].messages.length === 0) {
    analyticsContent.innerHTML = `
      <div class="flex flex-col items-center justify-center h-full text-grayText gap-4">
        <i data-lucide="bar-chart-2" class="w-16 h-16 opacity-30"></i>
        <p class="text-lg font-light text-center">충분한 탐구 데이터가 축적되지 않았습니다.<br/>AI와 대화를 시작하여 인지 능력을 분석하세요.</p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  const folder = folders[currentFolderId];
  const totalMessages = folder.messages.filter(m => m.role === 'user').length;
  const mistakes = folder.mistakes;
  const totalMistakes = mistakes.length;
  const defenseRate = totalMessages > 0 ? Math.max(0, 100 - (totalMistakes / totalMessages * 100)).toFixed(1) : 100;

  const rate1 = Math.max(5, 100 - totalMistakes * 8);
  const rate2 = Math.max(5, 100 - totalMistakes * 4);
  const rate3 = Math.max(5, 100 - totalMistakes * 12);

  const syncRate = userLevel * 10;
  const circumference = 251.2;
  const dashOffset = circumference - (circumference * syncRate) / 100;

  const html = `
    <div class="max-w-4xl mx-auto flex flex-col gap-8 pb-10 mt-4">
      
      <!-- Score Cards -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div class="glass-panel p-6 rounded-2xl flex flex-col gap-1 items-center justify-center text-center transition-transform hover:scale-105">
          <span class="text-grayText text-xs font-bold uppercase tracking-wider mb-1">총 세션 수</span>
          <span class="text-4xl font-black text-mint neon-text-glow">${totalMessages}</span>
        </div>
        <div class="glass-panel p-6 rounded-2xl flex flex-col gap-1 items-center justify-center text-center transition-transform hover:scale-105">
          <span class="text-grayText text-xs font-bold uppercase tracking-wider mb-1">포착된 오류</span>
          <span class="text-4xl font-black text-white">${Math.floor(totalMessages * 0.1)}</span>
        </div>
        <div class="glass-panel p-6 rounded-2xl flex flex-col gap-1 items-center justify-center text-center transition-transform hover:scale-105">
          <span class="text-grayText text-xs font-bold uppercase tracking-wider mb-1">미감지 (걸려든 함정)</span>
          <span class="text-4xl font-black text-crimson drop-shadow-[0_0_10px_rgba(220,38,38,0.5)]">${totalMistakes}</span>
        </div>
        <div class="glass-panel p-6 rounded-2xl flex flex-col gap-1 items-center justify-center text-center transition-transform hover:scale-105">
          <span class="text-grayText text-xs font-bold uppercase tracking-wider mb-1">방어 성공률</span>
          <span class="text-4xl font-black text-mint">${defenseRate}<span class="text-xl">%</span></span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <!-- 3대 인지 역량 -->
        <div class="glass-panel p-8 rounded-2xl flex flex-col gap-6 relative overflow-hidden">
          <div class="absolute -right-10 -top-10 w-40 h-40 bg-[var(--mint-bg-10)] rounded-full blur-3xl pointer-events-none"></div>
          <h3 class="text-lg font-bold text-white flex items-center gap-2 mb-2 relative z-10">
            <i data-lucide="shield-alert" class="w-5 h-5 text-mint"></i> 3대 인지 역량 검증력
          </h3>
          <div class="flex flex-col gap-5 relative z-10">
            ${renderProgressBar("사실 구조 검증력", rate1)}
            ${renderProgressBar("수식·데이터 무결성 검증력", rate2)}
            ${renderProgressBar("고차원 궤변 방어력", rate3)}
          </div>
        </div>

        <!-- Epistemic Sync Rate (SVG 원형 게이지) -->
        <div class="glass-panel p-8 rounded-2xl flex flex-col items-center justify-center relative overflow-hidden">
          <div class="absolute inset-0 bg-[var(--glow-shadow)] opacity-10 blur-3xl pointer-events-none"></div>
          <h3 class="text-lg font-bold text-white mb-6 relative z-10 w-full flex items-center justify-start gap-2">
            <i data-lucide="zap" class="w-5 h-5 text-mint"></i> Epistemic Sync Rate
          </h3>
          <div class="relative w-48 h-48 flex items-center justify-center z-10">
            <svg class="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--border-color)" stroke-width="8"></circle>
              <circle cx="50" cy="50" r="40" fill="transparent" stroke="var(--mint-color)" stroke-width="8"
                stroke-dasharray="${circumference}"
                stroke-dashoffset="${dashOffset}"
                class="animate-dash drop-shadow-[0_0_8px_var(--glow-shadow)]">
              </circle>
            </svg>
            <div class="absolute flex flex-col items-center justify-center">
              <span class="text-4xl font-black text-white">${syncRate}<span class="text-lg text-mint">%</span></span>
              <span class="text-xs text-grayText font-bold uppercase tracking-wider mt-1">Sync Level</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  `;

  analyticsContent.innerHTML = html;
  lucide.createIcons();
}

function renderProgressBar(label, value) {
  const v = Math.min(100, Math.max(0, Math.round(value)));
  return `
    <div class="group">
      <div class="flex justify-between mb-2 items-end">
        <span class="text-sm font-medium text-grayText group-hover:text-white transition-colors">${label}</span>
        <span class="text-sm font-black text-mint">${v}%</span>
      </div>
      <div class="w-full bg-[var(--bg-color)] rounded-full h-3 border border-borderColor overflow-hidden shadow-inner">
        <div class="bg-mint h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_10px_var(--glow-shadow)]" style="width: ${v}%"></div>
      </div>
    </div>
  `;
}

// ================================================
// EVENT LISTENERS
// ================================================
levelSlider.addEventListener('input', (e) => {
  syncLevel(parseInt(e.target.value, 10));
});

chatInput.addEventListener('input', () => {
  btnSend.disabled = isLoading || !chatInput.value.trim();
});

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const text = chatInput.value.trim();
  if (!text || isLoading) return;
  chatInput.value = '';
  btnSend.disabled = true;
  await sendMessage(text);
});