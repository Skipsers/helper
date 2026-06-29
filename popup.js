/**
 * Arizona RP Court Helper - Рефакторинг: инициализация через функцию
 * + звуковые эффекты
 * + выбор темы через кружки
 */

const documentTemplates = {
  consideration: {
    label: "Рассмотрение искового заявления",
    subtypes: {
      approve: { title: "Утвердить иск", prefix: "AP", color: "rgb(65, 168, 95)", header: "ОПРЕДЕЛЕНИЕ О ПРИНЯТИИ К ПРОИЗВОДСТВУ" },
      reformat: { title: "На переоформление", prefix: "RE", color: "rgb(250, 197, 28)", header: "УВЕДОМЛЕНИЕ О ПЕРЕОФОРМЛЕНИИ" },
      ignore: { title: "Оставить без рассмотрения", prefix: "IGN", color: "rgb(128, 128, 128)", header: "ОТКАЗ В РАССМОТРЕНИИ" },
      reject: { title: "Отклонить иск", prefix: "RJ", color: "rgb(209, 72, 65)", header: "РЕШЕНИЕ ПО ИСКОВЫМ ТРЕБОВАНИЯМ" }
    }
  },
  motion: {
    label: "Ходатайства",
    subtypes: {
      evidence: { title: "Об истребовании доказательств", prefix: "MOT", color: "rgb(65, 168, 95)", header: "ОПРЕДЕЛЕНИЕ ОБ ИСТРЕБОВАНИИ ДОКАЗАТЕЛЬСТВ" },
      witness: { title: "О вызове свидетеля", prefix: "MOT", color: "rgb(65, 168, 95)", header: "ОПРЕДЕЛЕНИЕ О ВЫЗОВЕ СВИДЕТЕЛЯ" },
      adjourn: { title: "Об отложении заседания", prefix: "MOT", color: "rgb(65, 168, 95)", header: "ОПРЕДЕЛЕНИЕ ОБ ОТЛОЖЕНИИ" }
    }
  },
  recusal: {
    label: "Отводы",
    subtypes: {
      judge: { title: "Отвод судьи", prefix: "REC", color: "rgb(209, 72, 65)", header: "ОПРЕДЕЛЕНИЕ ОБ ОТВОДЕ СУДЬИ" },
      self: { title: "Самоотвод", prefix: "REC", color: "rgb(209, 72, 65)", header: "ОПРЕДЕЛЕНИЕ О САМООТВОДЕ" },
      prosecutor: { title: "Отвод прокурора", prefix: "REC", color: "rgb(209, 72, 65)", header: "ОПРЕДЕЛЕНИЕ ОБ ОТВОДЕ ПРОКУРОРА" }
    }
  },
  warrant: {
    label: "Ордера",
    subtypes: {
      ar: { title: "Access to Raid (AR)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ACCESO PARA ALLANAMIENTO" },
      ac: { title: "Access to Cordon (AC)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ACCESO PARA CORDÓN" },
      sa: { title: "Search Access (SA)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ACCESO PARA REGISTRO" },
      dt: { title: "Detention and Transfer (DT)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE DETENCIÓN Y TRASLADO" },
      as: { title: "Arrest and Search (AS)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ARRESTO Y REGISTRO" },
      ai: { title: "Access to Investigation (AI)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ACCESO A INVESTIGACIÓN" },
      si: { title: "Suspension of Immunity (SI)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE SUSPENSIÓN DE INMUNIDAD" },
      aa: { title: "Administrative Arrest (AA)", prefix: "WR", color: "rgb(250, 197, 28)", header: "ORDEN DE ARRESTO ADMINISTRATIVO" }
    }
  },
  custom: {
    label: "Произвольное постановление",
    subtypes: {
      custom: { title: "Свой текст", prefix: "CUST", color: "rgb(128, 128, 128)", header: "ПОСТАНОВЛЕНИЕ" }
    }
  }
};

const warrantDescriptions = {
  ar: "Access to Raid (AR) - ордер, предписывающий проведение рейдового мероприятия...",
  ac: "Access to Cordon (AC) - ордер, предписывающий оцепить какую-либо территорию...",
  sa: "Search Access (SA) - ордер, предписывающий осуществить обыск лиц и/или объектов...",
  dt: "Detention and Transfer (DT) - ордер, предписывающий осуществить привод лица...",
  as: "Arrest and Search (AS) - ордер, предписывающий провести задержание с последующим арестом лица...",
  ai: "Access to Investigation (AI) - ордер, дающий право вести расследование в отношении лица...",
  si: "Suspension of Immunity (SI) - ордер, позволяющий приостановить статус неприкосновенности...",
  aa: "Administrative Arrest (AA) - ордер, предписывающий провести задержание с последующим административным арестом..."
};

const reasonsMap = {
  form: "несоответствие искового заявления установленной форме подачи обращений в судебные инстанции",
  evidence: "материалы дела не содержат фактических доказательств нарушения, либо представленные доказательства являются недопустимыми/недостаточными",
  insult: "текст искового заявления содержит нецензурную брань, оскорбления, либо не несет в себе смысловой нагрузки"
};

const LOGO_SC = "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Seal_of_the_United_States_Supreme_Court.svg/960px-Seal_of_the_United_States_Supreme_Court.svg.png";
const LOGO_GREAT_SEAL = "https://upload.wikimedia.org/wikipedia/commons/5/5c/Great_Seal_of_the_United_States_%28obverse%29.svg";
const APPEAL_LINK = "https://forum.arizona-rp.com/forums/3298/";

// --- Звуковая система ---
let soundEnabled = true;
let audioCtx = null;
let clickSound = null;
let successSound = null;
let errorSound = null;

function initAudioContext() {
  if (audioCtx) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  
  function createBeep(frequency, duration, volume = 0.3) {
    const now = audioCtx.currentTime;
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.frequency.value = frequency;
    gain.gain.value = volume;
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(0.00001, now + duration);
    oscillator.stop(now + duration);
  }
  
  clickSound = () => createBeep(880, 0.05, 0.1);
  successSound = () => {
    createBeep(523.25, 0.1, 0.15);
    createBeep(659.25, 0.1, 0.15);
    createBeep(783.99, 0.2, 0.15);
  };
  errorSound = () => {
    createBeep(440, 0.15, 0.2);
    createBeep(349.23, 0.15, 0.2);
  };
}

function playSound(type) {
  if (!soundEnabled) return;
  if (!audioCtx) initAudioContext();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().then(() => playSoundNow(type)).catch(e => console.log('AudioContext resume failed', e));
  } else {
    playSoundNow(type);
  }
}

function playSoundNow(type) {
  if (!soundEnabled) return;
  switch(type) {
    case 'click': if (clickSound) clickSound(); break;
    case 'success': if (successSound) successSound(); break;
    case 'error': if (errorSound) errorSound(); break;
    default: break;
  }
}

function showStatus(message, type, statusDiv) {
  if (!statusDiv) return;
  statusDiv.textContent = message;
  statusDiv.className = `status-msg ${type}`;
  setTimeout(() => { statusDiv.textContent = ''; statusDiv.className = 'status-msg'; }, 3000);
}

async function fetchPageData() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) return null;
  try {
    return await chrome.tabs.sendMessage(tab.id, { type: 'EXTRACT_DATA' });
  } catch (e) {
    console.log('Content script не отвечает');
    return null;
  }
}

function formatNumberWithDots(value) {
  const digits = value.replace(/\D/g, '');
  if (!digits) return '';
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

function applyBackground(bgValue) {
  if (bgValue === 'auto') {
    const hours = new Date().getHours();
    const autoBg = hours < 6 || hours >= 20 ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bg', autoBg);
    updateTextColorForBg('auto');
  } else {
    document.documentElement.setAttribute('data-bg', bgValue);
    updateTextColorForBg(bgValue);
  }
}

function loadPresets(selectElement) {
  chrome.storage.local.get(['presets'], (res) => {
    const presets = res.presets || [];
    if (selectElement) {
      selectElement.innerHTML = '<option value="">-- Выберите пресет --</option>';
      presets.forEach(preset => {
        const option = document.createElement('option');
        option.value = preset.name;
        option.textContent = preset.name;
        selectElement.appendChild(option);
      });
    }
  });
}

function saveCurrentPreset(presetName) {
  const currentSettings = {
    theme: document.getElementById('themeSelect').value,
    font: document.getElementById('fontSelect').value,
    bg: document.getElementById('bgSelect').value,
    opacity: document.getElementById('opacitySlider')?.value || 1
  };
  chrome.storage.local.get(['presets'], (res) => {
    let presets = res.presets || [];
    const index = presets.findIndex(p => p.name === presetName);
    if (index !== -1) {
      presets[index] = { name: presetName, ...currentSettings };
    } else {
      presets.push({ name: presetName, ...currentSettings });
    }
    chrome.storage.local.set({ presets }, () => {
      const statusDiv = document.getElementById('status');
      showStatus(`Пресет "${presetName}" сохранён`, 'success', statusDiv);
      loadPresets(document.getElementById('presetSelect'));
    });
  });
}

function loadPreset(presetName) {
  chrome.storage.local.get(['presets'], (res) => {
    const presets = res.presets || [];
    const preset = presets.find(p => p.name === presetName);
    if (preset) {
      document.getElementById('themeSelect').value = preset.theme;
      document.documentElement.setAttribute('data-theme', preset.theme);
      document.getElementById('fontSelect').value = preset.font;
      document.documentElement.setAttribute('data-font', preset.font);
      document.getElementById('bgSelect').value = preset.bg;
      applyBackground(preset.bg);
      if (document.getElementById('opacitySlider')) {
        document.getElementById('opacitySlider').value = preset.opacity;
        document.documentElement.style.setProperty('--app-bg-opacity', preset.opacity);
      }
      chrome.storage.local.set({ theme: preset.theme, font: preset.font, bg: preset.bg, appOpacity: preset.opacity });
      const statusDiv = document.getElementById('status');
      showStatus(`Пресет "${presetName}" загружен`, 'success', statusDiv);
    }
  });
}

function deletePreset(presetName) {
  chrome.storage.local.get(['presets'], (res) => {
    let presets = res.presets || [];
    presets = presets.filter(p => p.name !== presetName);
    chrome.storage.local.set({ presets }, () => {
      loadPresets(document.getElementById('presetSelect'));
      const statusDiv = document.getElementById('status');
      showStatus(`Пресет "${presetName}" удалён`, 'success', statusDiv);
    });
  });
}

function saveDetailsState() {
  const details = document.querySelectorAll('details[data-key]');
  const state = {};
  details.forEach(detail => {
    const key = detail.getAttribute('data-key');
    state[key] = detail.open;
  });
  chrome.storage.local.set({ detailsState: state });
}

function loadDetailsState() {
  chrome.storage.local.get(['detailsState'], (res) => {
    const state = res.detailsState || {};
    const details = document.querySelectorAll('details[data-key]');
    details.forEach(detail => {
      const key = detail.getAttribute('data-key');
      if (state.hasOwnProperty(key)) {
        if (state[key]) detail.setAttribute('open', '');
        else detail.removeAttribute('open');
      }
    });
  });
}

function initCourtHelper(container = document) {
  const root = container === document ? document : container;
  
  const getEl = (id) => root.querySelector(`#${id}`);
  
  const el = {
    judgeIn: getEl('judgeName'),
    signIn: getEl('signature'),
    plaintiffIn: getEl('plaintiffInput'),
    defendantIn: getEl('defendantInput'),
    dSel: getEl('docType'),
    subtypeGroup: getEl('subtypeGroup'),
    subtypeContainer: getEl('subtypeContainer'),
    reasonGroup: getEl('reasonGroup'),
    reasonSel: getEl('reasonType'),
    approveGroup: getEl('approveConstructor'),
    approveStatus: getEl('approveStatus'),
    defendantAction: getEl('defendantAction'),
    claimStatus: getEl('claimStatus'),
    isGovCheck: getEl('isGov'),
    govGroup: getEl('govActionsGroup'),
    govPunishment: getEl('govPunishment'),
    compensationGroup: getEl('compensationGroup'),
    compensationAmount: getEl('compensationAmount'),
    customGroup: getEl('customGroup'),
    customText: getEl('customText'),
    themeOptions: getEl('themeOptions'),
    fontSelect: getEl('fontSelect'),
    bgSelect: getEl('bgSelect'),
    btn: getEl('insertBtn'),
    status: getEl('status'),
    soundToggle: getEl('soundToggleBtn')
  };
  
  if (!el.btn || !el.dSel) {
    console.warn('Не найдены основные элементы, инициализация прервана');
    return;
  }
  
  let selectedSubtype = null;
  
  // Сохранение состояния details
  const allDetails = root.querySelectorAll('details[data-key]');
  allDetails.forEach(detail => {
    detail.addEventListener('toggle', saveDetailsState);
  });
  loadDetailsState();
  
  // Загрузка состояния звука
  chrome.storage.local.get(['soundEnabled'], (res) => {
    if (res.soundEnabled !== undefined) soundEnabled = res.soundEnabled;
    else soundEnabled = true;
    updateSoundIcon();
  });
  
  function updateSoundIcon() {
    if (el.soundToggle) {
      const icon = el.soundToggle.querySelector('i');
      if (icon) icon.className = soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute';
    }
  }
  
  if (el.soundToggle) {
    el.soundToggle.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      chrome.storage.local.set({ soundEnabled });
      updateSoundIcon();
      playSound('click');
    });
  }
  
  function updateTextColorForBg(bgValue) {
  // Светлые фоны -> тёмный текст, тёмные -> светлый
  const lightBgs = ['auto', 'clouds']; // auto может быть светлым или тёмным в зависимости от времени
  if (bgValue === 'auto') {
    const hours = new Date().getHours();
    const isDark = hours < 6 || hours >= 20;
    document.documentElement.setAttribute('data-text-color', isDark ? 'light' : 'dark');
  } else if (lightBgs.includes(bgValue)) {
    document.documentElement.setAttribute('data-text-color', 'dark');
  } else {
    document.documentElement.setAttribute('data-text-color', 'light');
  }
}
  function renderSubtypes() {
    const cat = el.dSel.value;
    if (!cat || !documentTemplates[cat]) {
      if (el.subtypeGroup) el.subtypeGroup.style.display = 'none';
      return;
    }
    const subtypes = documentTemplates[cat].subtypes;
    if (el.subtypeContainer) el.subtypeContainer.innerHTML = '';
    let hasAny = false;
    for (let [key, val] of Object.entries(subtypes)) {
      const title = val.title;
      const div = document.createElement('div');
      div.className = 'subtype-radio-item';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'subtype';
      radio.value = key;
      radio.id = `sub_${key}`;
      const label = document.createElement('label');
      label.htmlFor = `sub_${key}`;
      label.textContent = title;
      div.appendChild(radio);
      div.appendChild(label);
      el.subtypeContainer.appendChild(div);
      hasAny = true;
    }
    if (!hasAny) {
      const div = document.createElement('div');
      div.className = 'subtype-radio-item';
      div.style.opacity = '0.5';
      div.innerHTML = '<span>Нет совпадений</span>';
      el.subtypeContainer.appendChild(div);
    }
    if (el.subtypeGroup) el.subtypeGroup.style.display = 'flex';
    if (selectedSubtype) {
      const radio = root.querySelector(`input[name="subtype"][value="${selectedSubtype}"]`);
      if (radio) radio.checked = true;
    }
  }
  
  // Загрузка сохранённых данных
  chrome.storage.local.get([
    'jName', 'jSign', 'lastDocType', 'lastSubType',
    'lastApproveStatus', 'lastDefendantAction', 'lastClaimStatus',
    'lastIsGov', 'lastGovPunishment', 'lastReasonType',
    'lastCustomText', 'lastCompensation',
    'theme', 'font', 'bg'
  ], (res) => {
    if (res.jName && el.judgeIn) el.judgeIn.value = res.jName;
    if (res.jSign && el.signIn) el.signIn.value = res.jSign;
    if (res.lastCustomText && el.customText) el.customText.value = res.lastCustomText;
    if (res.lastCompensation && el.compensationAmount) {
      el.compensationAmount.value = formatNumberWithDots(res.lastCompensation);
    }
    if (res.lastSubType) selectedSubtype = res.lastSubType;
    
    // Восстановление темы через кружки
    if (res.theme) {
      document.documentElement.setAttribute('data-theme', res.theme);
      if (el.themeOptions) {
        const circles = el.themeOptions.querySelectorAll('.theme-circle');
        circles.forEach(circle => {
          if (circle.dataset.theme === res.theme) {
            circle.classList.add('active');
          } else {
            circle.classList.remove('active');
          }
        });
      }
    }
    
    if (res.font && el.fontSelect) {
      document.documentElement.setAttribute('data-font', res.font);
      el.fontSelect.value = res.font;
    }
    if (res.bg && el.bgSelect) {
      applyBackground(res.bg);
      el.bgSelect.value = res.bg;
    } else if (el.bgSelect) {
      const hours = new Date().getHours();
      let autoBg = hours < 6 || hours >= 20 ? 'dark' : 'light';
      document.documentElement.setAttribute('data-bg', autoBg);
      el.bgSelect.value = 'auto';
    }
    
    if (res.lastDocType && documentTemplates[res.lastDocType] && el.dSel) {
      el.dSel.value = res.lastDocType;
      renderSubtypes();
      // Показываем соответствующие блоки в зависимости от подтипа
      if (res.lastSubType === 'approve') {
        if (el.approveGroup) el.approveGroup.style.display = 'flex';
        if (res.lastApproveStatus && el.approveStatus) el.approveStatus.value = res.lastApproveStatus;
        if (res.lastDefendantAction && el.defendantAction) el.defendantAction.value = res.lastDefendantAction;
        if (res.lastClaimStatus && el.claimStatus) el.claimStatus.value = res.lastClaimStatus;
        if (res.lastIsGov && el.isGovCheck) {
          el.isGovCheck.checked = true;
          if (el.govGroup) el.govGroup.style.display = 'flex';
          if (el.compensationGroup) el.compensationGroup.style.display = 'flex';
          if (res.lastGovPunishment && el.govPunishment) el.govPunishment.value = res.lastGovPunishment;
        }
      } else if (res.lastSubType === 'reformat') {
        if (el.reasonGroup) el.reasonGroup.style.display = 'flex';
        if (res.lastReasonType && el.reasonSel) el.reasonSel.value = res.lastReasonType;
      } else if (res.lastSubType === 'custom') {
        if (el.customGroup) el.customGroup.style.display = 'flex';
      }
    }
  });
  
  // Извлечение данных с текущей страницы
  fetchPageData().then(pageData => {
    if (pageData) {
      if (el.plaintiffIn) el.plaintiffIn.value = pageData.plaintiff;
      if (el.defendantIn) el.defendantIn.value = pageData.defendant;
    }
  });
  
  // Обработчики для кружков выбора темы
  if (el.themeOptions) {
    const circles = el.themeOptions.querySelectorAll('.theme-circle');
    circles.forEach(circle => {
      circle.addEventListener('click', () => {
        const theme = circle.dataset.theme;
        document.documentElement.setAttribute('data-theme', theme);
        chrome.storage.local.set({ theme });
        circles.forEach(c => c.classList.remove('active'));
        circle.classList.add('active');
        playSound('click');
      });
    });
  }
  
  if (el.fontSelect) {
    el.fontSelect.addEventListener('change', (e) => {
      document.documentElement.setAttribute('data-font', e.target.value);
      chrome.storage.local.set({ font: e.target.value });
      playSound('click');
    });
  }
  
  if (el.bgSelect) {
    el.bgSelect.addEventListener('change', (e) => {
      applyBackground(e.target.value);
      chrome.storage.local.set({ bg: e.target.value });
      playSound('click');
    });
  }
  
  if (el.dSel) {
    el.dSel.addEventListener('change', () => {
      const cat = el.dSel.value;
      chrome.storage.local.set({ lastDocType: cat });
      selectedSubtype = null;
      renderSubtypes();
      if (el.reasonGroup) el.reasonGroup.style.display = 'none';
      if (el.approveGroup) el.approveGroup.style.display = 'none';
      if (el.customGroup) el.customGroup.style.display = 'none';
      playSound('click');
    });
  }

  // Обработка выбора подтипа
  root.addEventListener('change', (e) => {
    if (e.target && e.target.name === 'subtype') {
      selectedSubtype = e.target.value;
      chrome.storage.local.set({ lastSubType: selectedSubtype });
      if (el.reasonGroup) el.reasonGroup.style.display = 'none';
      if (el.approveGroup) el.approveGroup.style.display = 'none';
      if (el.customGroup) el.customGroup.style.display = 'none';
      if (selectedSubtype === 'reformat' && el.reasonGroup) {
        el.reasonGroup.style.display = 'flex';
      } else if (selectedSubtype === 'approve' && el.approveGroup) {
        el.approveGroup.style.display = 'flex';
        if (el.isGovCheck && el.isGovCheck.checked) {
          if (el.govGroup) el.govGroup.style.display = 'flex';
          if (el.compensationGroup) el.compensationGroup.style.display = 'flex';
        }
      } else if (selectedSubtype === 'custom' && el.customGroup) {
        el.customGroup.style.display = 'flex';
      }
      playSound('click');
    }
  });
  
  if (el.isGovCheck) {
    el.isGovCheck.addEventListener('change', (e) => {
      if (e.target.checked) {
        if (el.govGroup) el.govGroup.style.display = 'flex';
        if (el.compensationGroup) el.compensationGroup.style.display = 'flex';
      } else {
        if (el.govGroup) el.govGroup.style.display = 'none';
        if (el.compensationGroup) el.compensationGroup.style.display = 'none';
      }
      chrome.storage.local.set({ lastIsGov: e.target.checked });
      playSound('click');
    });
  }
  
  if (el.compensationAmount) {
    el.compensationAmount.addEventListener('input', (e) => {
      let raw = e.target.value;
      const formatted = formatNumberWithDots(raw);
      e.target.value = formatted;
      const rawNumber = formatted.replace(/\./g, '');
      chrome.storage.local.set({ lastCompensation: rawNumber });
    });
    el.compensationAmount.addEventListener('blur', (e) => {
      let raw = e.target.value;
      const formatted = formatNumberWithDots(raw);
      if (formatted !== raw) e.target.value = formatted;
    });
  }
  
  if (el.approveStatus) {
    el.approveStatus.addEventListener('change', () => {
      chrome.storage.local.set({ lastApproveStatus: el.approveStatus.value });
      playSound('click');
    });
  }
  if (el.defendantAction) {
    el.defendantAction.addEventListener('change', () => {
      chrome.storage.local.set({ lastDefendantAction: el.defendantAction.value });
      playSound('click');
    });
  }
  if (el.claimStatus) {
    el.claimStatus.addEventListener('change', () => {
      chrome.storage.local.set({ lastClaimStatus: el.claimStatus.value });
      playSound('click');
    });
  }
  if (el.govPunishment) {
    el.govPunishment.addEventListener('change', () => {
      chrome.storage.local.set({ lastGovPunishment: el.govPunishment.value });
      playSound('click');
    });
  }
  if (el.reasonSel) {
    el.reasonSel.addEventListener('change', () => {
      chrome.storage.local.set({ lastReasonType: el.reasonSel.value });
      playSound('click');
    });
  }
  if (el.customText) {
    el.customText.addEventListener('input', () => {
      chrome.storage.local.set({ lastCustomText: el.customText.value });
    });
  }
  
  // Пресеты (если есть)
  const savePresetBtn = root.querySelector('#savePresetBtn');
  const presetSelect = root.querySelector('#presetSelect');
  const deletePresetBtn = root.querySelector('#deletePresetBtn');
  const presetNameInput = root.querySelector('#presetName');
  if (savePresetBtn && presetNameInput) {
    savePresetBtn.addEventListener('click', () => {
      const name = presetNameInput.value.trim();
      if (!name) {
        showStatus('Введите название пресета', 'error', el.status);
        playSound('error');
        return;
      }
      saveCurrentPreset(name);
      playSound('success');
    });
  }
  if (presetSelect) {
    presetSelect.addEventListener('change', (e) => {
      if (e.target.value) loadPreset(e.target.value);
      playSound('click');
    });
    loadPresets(presetSelect);
  }
  if (deletePresetBtn && presetSelect) {
    deletePresetBtn.addEventListener('click', () => {
      const selected = presetSelect.value;
      if (selected) deletePreset(selected);
      playSound('click');
    });
  }
  
  // Генерация текста документа (без изменений)
  function generateIntroFactsVerdict(sub, judge) {
    let intro = "", facts = "", verdict = [];
    if (sub === 'approve') {
      const s = el.approveStatus?.value || 'full';
      const a = el.defendantAction?.value || 'legal';
      const c = el.claimStatus?.value || 'yes';
      intro = `Верховный суд штата Love, в составе председательствующего судьи ${judge}, рассмотрел исковое заявление №{CASE_NUMBER} в отношении ответчика {DEFENDANT}.`;
      facts = `В ходе предварительного изучения материалов дела и оценки представленных доказательств, суд установил, что действия ответчика {DEFENDANT} являлись ${a === 'legal' ? 'правомерными и соответствующими регламентам' : 'неправомерными и нарушающими действующее законодательство'}. Исковые требования ${c === 'yes' ? 'подлежат полному удовлетворению' : (c === 'part' ? 'подлежат частичному удовлетворению' : 'не подлежат удовлетворению')}.`;
      verdict.push(`Принять исковое заявление №{CASE_NUMBER} к ${s === 'full' ? 'полному' : 'частичному'} судебному производству Верховного Суда штата Love.`);
      verdict.push(`Исковые требования истца {PLAINTIFF} удовлетворить в ${c === 'yes' ? 'полном' : (c === 'part' ? 'частичном' : 'нулевом')} объеме.`);
      if (el.isGovCheck?.checked) {
        const p = { warn: "устной разъяснительной беседы", reprimand: "внесения одного дисциплинарного выговора в личное дело", demote: "понижения в должности", fire: "освобождения от должности (увольнения)" };
        const measure = p[el.govPunishment?.value || 'warn'];
        verdict.push(`Применить в отношении ответчика {DEFENDANT} меру дисциплинарного взыскания в виде ${measure}.`);
        verdict.push(`Обязать руководство ведомства ответчика обеспечить исполнение настоящего постановления в течение 24-х часов.`);
        const compRaw = el.compensationAmount?.value.replace(/\./g, '') || '';
        if (compRaw) verdict.push(`Взыскать с ответчика {DEFENDANT} в пользу истца {PLAINTIFF} денежную компенсацию в размере $${compRaw}.`);
      }
    } else if (sub === 'reformat') {
      const rText = reasonsMap[el.reasonSel?.value] || reasonsMap.form;
      intro = `Верховный суд штата Love уведомляет истца {PLAINTIFF} о статусе искового заявления №{CASE_NUMBER}.`;
      facts = `При изучении заявления судом было выявлено процессуальное нарушение: ${rText}.`;
      verdict.push(`Оставить исковое заявление №{CASE_NUMBER} без движения на срок 24 часа для исправления выявленных нарушений.`);
    } else if (sub === 'ignore') {
      intro = `Определение Верховного суда штата Love по исковому заявлению №{CASE_NUMBER}.`;
      facts = `Суд установил, что данное обращение нарушает правила подсудности и не может быть принято к рассмотрению Верховным судом в текущем формате.`;
      verdict.push(`Прекратить производство по делу №{CASE_NUMBER} и оставить иск без рассмотрения.`);
    } else if (sub === 'reject') {
      intro = `Финальное решение Верховного суда штата Love по делу №{CASE_NUMBER}.`;
      facts = `В ходе разбирательства судом не было установлено фактов нарушения законодательства со стороны ответчика {DEFENDANT}.`;
      verdict.push(`В удовлетворении исковых требований {PLAINTIFF} отказать. Закрыть дело.`);
    } else if (sub === 'evidence') {
      intro = `Верховный суд штата Love рассмотрел ходатайство стороны {PLAINTIFF} об истребовании доказательств по делу №{CASE_NUMBER}.`;
      facts = `Суд, изучив материалы дела, считает ходатайство обоснованным и подлежащим удовлетворению.`;
      verdict.push(`Истребовать у [указать лицо] следующие доказательства: [перечень].`);
      verdict.push(`Обязать сторону {DEFENDANT} предоставить запрошенные доказательства в срок до {CURRENT_DATE}.`);
    } else if (sub === 'witness') {
      intro = `Верховный суд штата Love рассмотрел ходатайство стороны {PLAINTIFF} о вызове свидетеля по делу №{CASE_NUMBER}.`;
      facts = `Суд считает, что показания свидетеля могут иметь значение для правильного разрешения дела.`;
      verdict.push(`Вызвать в судебное заседание свидетеля [ФИО].`);
      verdict.push(`Явка свидетеля обязательна.`);
    } else if (sub === 'adjourn') {
      intro = `Верховный суд штата Love рассмотрел ходатайство стороны {PLAINTIFF} об отложении судебного заседания по делу №{CASE_NUMBER}.`;
      facts = `В связи с [указать причину], суд находит ходатайство подлежащим удовлетворению.`;
      verdict.push(`Отложить судебное заседание на [дата и время].`);
      verdict.push(`Уведомить стороны о новой дате заседания.`);
    } else if (sub === 'judge') {
      intro = `Верховный суд штата Love рассмотрел заявление стороны {PLAINTIFF} об отводе судьи по делу №{CASE_NUMBER}.`;
      facts = `Рассмотрев доводы заявления, суд приходит к выводу, что они [обоснованны/необоснованны].`;
      verdict.push(`Отвод судьи [удовлетворить/отклонить].`);
    } else if (sub === 'self') {
      intro = `Судья ${judge} заявил самоотвод по делу №{CASE_NUMBER}.`;
      facts = `В соответствии с [основание для самоотвода], судья не может участвовать в рассмотрении данного дела.`;
      verdict.push(`Самоотвод судьи ${judge} удовлетворить. Передать дело другому судье.`);
    } else if (sub === 'prosecutor') {
      intro = `Верховный суд штата Love рассмотрел заявление стороны {PLAINTIFF} об отводе прокурора по делу №{CASE_NUMBER}.`;
      facts = `Суд, изучив материалы, считает, что отвод [подлежит/не подлежит] удовлетворению.`;
      verdict.push(`Отвод прокурора [удовлетворить/отклонить].`);
    } else if (sub.startsWith('ar') || sub.startsWith('ac') || sub.startsWith('sa') || sub.startsWith('dt') ||
               sub.startsWith('as') || sub.startsWith('ai') || sub.startsWith('si') || sub.startsWith('aa')) {
      const desc = warrantDescriptions[sub] || "";
      intro = `Верховный суд штата Love, рассмотрев запрос о выдаче ордера по делу №{CASE_NUMBER}, руководствуясь законодательством штата,`;
      facts = `Судом установлено, что имеются достаточные основания для выдачи ордера типа "${documentTemplates.warrant.subtypes[sub].title}".`;
      verdict.push(`Выдать ордер "${documentTemplates.warrant.subtypes[sub].title}".`);
      verdict.push(`Описание: ${desc}`);
      verdict.push(`Ордер действителен в течение 24 часов с момента подписания.`);
    }
    verdict.push(`Постановление вступает в силу с момента публикации и может быть обжаловано в [URL='${APPEAL_LINK}']Апелляционном суде[/URL] в течение 5 дней.`);
    return { intro, facts, verdict };
  }
  
  if (el.btn) {
    el.btn.addEventListener('click', async () => {
      playSound('click');
      const sub = selectedSubtype;
      const judge = el.judgeIn ? el.judgeIn.value.trim() : '';
      const docType = el.dSel.value;
      if (!docType || !sub) {
        showStatus('Выберите категорию и действие', 'error', el.status);
        playSound('error');
        return;
      }
      if (!judge) {
        showStatus('Введите имя судьи', 'error', el.status);
        playSound('error');
        return;
      }
      el.btn.classList.add('loading');
      const startTime = Date.now();
      const minDisplayTime = 800;
      chrome.storage.local.set({ jName: judge, jSign: el.signIn ? el.signIn.value : '' });
      let finalSign = (el.signIn ? el.signIn.value.trim() : '');
      finalSign = finalSign.includes('imgur.com') ? `[IMG]${finalSign}[/IMG]` : `[I]${finalSign}[/I]`;
      const data = documentTemplates[docType].subtypes[sub];
      const line = "________________________________________________________________________________";
      const docNum = `${data.prefix}-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
      const plaintiff = el.plaintiffIn ? el.plaintiffIn.value.trim() : '';
      const defendant = el.defendantIn ? el.defendantIn.value.trim() : '';
      let fullBB = "";
      if (sub === 'custom') {
        const customText = el.customText ? el.customText.value.trim() : '';
        if (!customText) {
          showStatus('Введите текст постановления', 'error', el.status);
          el.btn.classList.remove('loading');
          playSound('error');
          return;
        }
        fullBB = `[FONT=times new roman][CENTER][IMG width="125px"]${LOGO_SC}[/IMG]
[SIZE=6][B]IN THE SUPREME COURT OF THE STATE OF LOVE[/B][/SIZE]
[SIZE=3]STATE COURT HOUSE, SAN-FIERRO[/SIZE]
${line}[/CENTER]
[TABLE][TR][TD][SIZE=4][B]{PLAINTIFF},[/B]
[I]Истец,[/I]
[B]v.[/B]
[B]{DEFENDANT},[/B]
[I]Ответчик.[/I][/SIZE][/TD][TD][CENTER][SIZE=6][B]┃
┃
┃
┃
┃
┃[/B][/SIZE][/CENTER][/TD][TD][SIZE=4][B]Case No. {CASE_NUMBER}[/B]
[B]Doc No. ${docNum}[/B]
[B][U][COLOR=${data.color}]${data.header}[/COLOR][/U][/B][/SIZE][/TD][/TR][/TABLE]
[CENTER]${line}[/CENTER]
${customText}
[CENTER]${line}[/CENTER]
[TABLE][TR][TD][B]DATED:[/B] {CURRENT_DATE}
[B]PLACE:[/B] San-Fierro, Love
[IMG width="76px"]${LOGO_GREAT_SEAL}[/IMG][/TD][TD][RIGHT][B]Presiding Judge:[/B] ${judge}
[B]Signature:[/B] ${finalSign}
[SIZE=2][I]Electronic Seal of Love State Court[/I][/SIZE][/RIGHT][/TD][/TR][/TABLE][/FONT]`;
      } else {
        const { intro, facts, verdict } = generateIntroFactsVerdict(sub, judge);
        const bodyBB = `[B][SIZE=5]I. СУДЕБНОЕ ОПРЕДЕЛЕНИЕ[/SIZE][/B]\n${intro}\n\n[B][SIZE=5]II. УСТАНОВЛЕНИЕ ОБСТОЯТЕЛЬСТВ[/SIZE][/B]\n${facts}\n\n[B][SIZE=5]III. ПОСТАНОВЛЕНИЕ СУДА[/SIZE][/B]\n${verdict.map((s, i) => `[B]${i + 1}.[/B] ${s}`).join('\n')}`;
        fullBB = `[FONT=times new roman][CENTER][IMG width="125px"]${LOGO_SC}[/IMG]
[SIZE=6][B]IN THE SUPREME COURT OF THE STATE OF LOVE[/B][/SIZE]
[SIZE=3]STATE COURT HOUSE, SAN-FIERRO[/SIZE]
${line}[/CENTER]
[TABLE][TR][TD][SIZE=4][B]{PLAINTIFF},[/B]
[I]Истец,[/I]
[B]v.[/B]
[B]{DEFENDANT},[/B]
[I]Ответчик.[/I][/SIZE][/TD][TD][CENTER][SIZE=6][B]┃
┃
┃
┃
┃
┃[/B][/SIZE][/CENTER][/TD][TD][SIZE=4][B]Case No. {CASE_NUMBER}[/B]
[B]Doc No. ${docNum}[/B]
[B][U][COLOR=${data.color}]${data.header}[/COLOR][/U][/B][/SIZE][/TD][/TR][/TABLE]
[CENTER]${line}[/CENTER]
${bodyBB}
[CENTER]${line}[/CENTER]
[TABLE][TR][TD][B]DATED:[/B] {CURRENT_DATE}
[B]PLACE:[/B] San-Fierro, Love
[IMG width="76px"]${LOGO_GREAT_SEAL}[/IMG][/TD][TD][RIGHT][B]Presiding Judge:[/B] ${judge}
[B]Signature:[/B] ${finalSign}
[SIZE=2][I]Electronic Seal of Love State Court[/I][/SIZE][/RIGHT][/TD][/TR][/TABLE][/FONT]`;
      }
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      try {
        chrome.tabs.sendMessage(tab.id, {
          type: 'INSERT_TEMPLATE',
          template: fullBB,
          judgeName: judge,
          plaintiff: plaintiff,
          defendant: defendant
        }, (response) => {
          const elapsed = Date.now() - startTime;
          const finish = () => {
            el.btn.classList.remove('loading');
            if (chrome.runtime.lastError) {
              showStatus('Ошибка: ' + chrome.runtime.lastError.message, 'error', el.status);
              playSound('error');
            } else if (response && response.success) {
              showStatus('Готово! Текст вставлен', 'success', el.status);
              playSound('success');
            } else {
              showStatus('Ошибка: ' + (response?.error || 'неизвестная ошибка'), 'error', el.status);
              playSound('error');
            }
          };
          if (elapsed < minDisplayTime) setTimeout(finish, minDisplayTime - elapsed);
          else finish();
        });
      } catch (e) {
        const elapsed = Date.now() - startTime;
        const finish = () => {
          el.btn.classList.remove('loading');
          showStatus('Ошибка отправки: ' + e.message, 'error', el.status);
          playSound('error');
        };
        if (elapsed < minDisplayTime) setTimeout(finish, minDisplayTime - elapsed);
        else finish();
      }
    });
  }
}

window.initCourtHelper = initCourtHelper;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    const appContainer = document.getElementById('app');
    if (appContainer) initCourtHelper(appContainer);
  });
} else {
  const appContainer = document.getElementById('app');
  if (appContainer) initCourtHelper(appContainer);
}