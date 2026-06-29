chrome.runtime.onInstalled.addListener(() => {
  console.log('Court Helper установлен');
});

// Обработчик сообщений (оставлен для совместимости, т.к. floating panel удалён, но может понадобиться)
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'OPEN_FLOATING_PANEL') {
    // Плавающая панель удалена, поэтому ничего не делаем
    console.log('Плавающая панель больше не поддерживается');
    sendResponse({ success: false, error: 'Floating panel removed' });
  }
  return true;
});

// Открываем боковую панель при клике на иконку расширения
chrome.action.onClicked.addListener((tab) => {
  if (chrome.sidePanel) {
    chrome.sidePanel.open({ tabId: tab.id });
  } else {
    console.warn('SidePanel API не поддерживается в этом браузере.');
  }
});