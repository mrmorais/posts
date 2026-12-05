(function () {
  'use strict';

  var menuButton = document.querySelector('.menu-button');
  var menuDialog = document.getElementById('menu-dialog');
  var menuClose = menuDialog && menuDialog.querySelector('.menu-close');

  if (menuButton && menuDialog && typeof menuDialog.showModal === 'function') {
    menuButton.addEventListener('click', function () {
      if (menuDialog.open) return;
      menuDialog.showModal();
      menuButton.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
    });

    if (menuClose) {
      menuClose.addEventListener('click', function () {
        menuDialog.close();
      });
    }

    menuDialog.addEventListener('close', function () {
      menuButton.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
      menuButton.focus();
    });

    menuDialog.addEventListener('click', function (event) {
      if (event.target === menuDialog) menuDialog.close();
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }

    return new Promise(function (resolve, reject) {
      var area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-9999px';
      document.body.appendChild(area);
      area.select();
      try {
        var copied = document.execCommand('copy');
        document.body.removeChild(area);
        if (copied) resolve();
        else reject(new Error('copy failed'));
      } catch (error) {
        document.body.removeChild(area);
        reject(error);
      }
    });
  }

  document.addEventListener('click', function (event) {
    var button = event.target.closest('.code-block__copy');
    if (!button) return;

    var block = button.closest('.code-block');
    var pre = block && block.querySelector('pre');
    if (!pre) return;

    copyText(pre.textContent).then(function () {
      button.textContent = 'Copiado';
      window.setTimeout(function () {
        button.textContent = 'Copiar';
      }, 2000);
    }).catch(function () {
      button.textContent = 'Não foi possível';
      window.setTimeout(function () {
        button.textContent = 'Copiar';
      }, 2000);
    });
  });
})();
