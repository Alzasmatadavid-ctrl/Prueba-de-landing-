(function () {
  const toast = document.getElementById('toast');
  let toastTimer = null;

  function showToast() {
    if (!toast) return;
    if (toastTimer) clearTimeout(toastTimer);
    toast.classList.remove('hiding');
    toast.style.display = 'block';
    toast.style.opacity = '1';
    toast.classList.add('visible');

    toastTimer = setTimeout(function () {
      toast.classList.add('hiding');
      setTimeout(function () {
        toast.style.display = 'none';
        toast.classList.remove('visible', 'hiding');
      }, 400);
    }, 5000);
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function validateName(name) {
    return name.trim().length >= 2;
  }

  function setError(input, errorEl, message) {
    input.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function clearError(input, errorEl) {
    input.classList.remove('error');
    if (errorEl) errorEl.classList.remove('visible');
  }

  function handleForm(form) {
    if (!form) return;

    const nameInput = form.querySelector('input[name="nombre"]');
    const emailInput = form.querySelector('input[name="email"]');
    const nameError = form.querySelector('[data-error="nombre"]');
    const emailError = form.querySelector('[data-error="email"]');

    if (nameInput) {
      nameInput.addEventListener('input', function () {
        if (validateName(nameInput.value)) clearError(nameInput, nameError);
      });
    }

    if (emailInput) {
      emailInput.addEventListener('input', function () {
        if (validateEmail(emailInput.value)) clearError(emailInput, emailError);
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let valid = true;

      if (nameInput && !validateName(nameInput.value)) {
        setError(nameInput, nameError, 'Introduce tu nombre.');
        valid = false;
      } else if (nameInput) {
        clearError(nameInput, nameError);
      }

      if (emailInput && !validateEmail(emailInput.value)) {
        setError(emailInput, emailError, 'Introduce un email válido.');
        valid = false;
      } else if (emailInput) {
        clearError(emailInput, emailError);
      }

      if (!valid) return;

      if (nameInput) nameInput.value = '';
      if (emailInput) emailInput.value = '';

      showToast();
    });
  }

  document.querySelectorAll('form[data-lead]').forEach(handleForm);
})();
