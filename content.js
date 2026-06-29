(function() {
  'use strict';
  if (window.__azInjected) return;
  window.__azInjected = true;

  function getFirstPostText() {
    const selectors = [
      'article.message:first-child .message-content',
      'li.message:first-child .message-content',
      'div.message:first-child .message-content',
      'article[data-author] .message-content',
      '.block-body .message:first-child .message-content'
    ];
    for (let sel of selectors) {
      const el = document.querySelector(sel);
      if (el) return el.innerText;
    }
    return null;
  }

  function extractNamesFromText(text) {
    const pMatch = text.match(/(?:Истец|Plaintiff|Заявитель)[:\s\-]+([A-Za-z0-9_\. ]+)/i);
    const dMatch = text.match(/(?:Ответчик|Defendant|Обвиняемый)[:\s\-]+([A-Za-z0-9_\. ]+)/i);
    return {
      plaintiff: pMatch ? pMatch[1].trim() : null,
      defendant: dMatch ? dMatch[1].trim() : null
    };
  }

  function extractData() {
    const url = window.location.href;
    const fullContent = document.body.innerText;
    let caseNum = "0000";
    const urlMatch = url.match(/threads\/.*?(\d+)\//);
    if (urlMatch && urlMatch[1]) caseNum = urlMatch[1];

    let plaintiff = null, defendant = null;
    const firstPost = getFirstPostText();
    if (firstPost) {
      const names = extractNamesFromText(firstPost);
      plaintiff = names.plaintiff;
      defendant = names.defendant;
    }
    if (!plaintiff || !defendant) {
      const names = extractNamesFromText(fullContent);
      plaintiff = plaintiff || names.plaintiff;
      defendant = defendant || names.defendant;
    }
    return {
      plaintiff: plaintiff || '[Имя Истца]',
      defendant: defendant || '[Имя Ответчика]',
      caseNum: caseNum
    };
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'EXTRACT_DATA') {
      sendResponse(extractData());
    } else if (request.type === 'INSERT_TEMPLATE') {
      try {
        const editor = document.querySelector('.fr-element.fr-view') ||
                       document.querySelector('textarea[name="message"]') ||
                       document.querySelector('.js-editor textarea');
        if (!editor) {
          sendResponse({ success: false, error: 'Editor not found' });
          return;
        }

        const data = extractData();
        const now = new Date();
        const dateStr = `${String(now.getDate()).padStart(2, '0')}.${String(now.getMonth() + 1).padStart(2, '0')}.${now.getFullYear()}`;

        const finalPlaintiff = request.plaintiff || data.plaintiff;
        const finalDefendant = request.defendant || data.defendant;

        let finalMsg = request.template
          .replace(/{PLAINTIFF}/g, finalPlaintiff)
          .replace(/{DEFENDANT}/g, finalDefendant)
          .replace(/{CASE_NUMBER}/g, data.caseNum)
          .replace(/{CURRENT_DATE}/g, dateStr);

        editor.focus();

        if (!document.execCommand('insertText', false, finalMsg)) {
          if (editor.isContentEditable) {
            const formatted = finalMsg.split('\n').map(line => `<p>${line}</p>`).join('');
            document.execCommand('insertHTML', false, formatted);
          } else {
            const start = editor.selectionStart;
            const end = editor.selectionEnd;
            editor.value = editor.value.substring(0, start) + finalMsg + editor.value.substring(end);
          }
        }

        editor.dispatchEvent(new Event('input', { bubbles: true }));
        sendResponse({ success: true });
      } catch (err) {
        sendResponse({ success: false, error: err.message });
      }
    }
    return true;
  });
})();










