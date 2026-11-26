const loginForm = document.querySelector('[data-login-form]');
if (loginForm) {
  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const phone = loginForm.elements.phone.value.trim();
    if (phone) sessionStorage.setItem('auth-phone', phone);
    window.location.href = './register.html';
  });
}

const otpForm = document.querySelector('[data-otp-form]');
if (otpForm) {
  const digits = [...otpForm.querySelectorAll('.otp-digit')];
  const countdown = document.querySelector('[data-countdown]');
  const resend = document.querySelector('[data-resend]');
  let seconds = 90;

  digits.forEach((input, index) => {
    input.addEventListener('input', () => {
      input.value = input.value.replace(/[^0-9۰-۹٠-٩]/g, '').slice(-1);
      if (input.value && digits[index + 1]) digits[index + 1].focus();
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Backspace' && !input.value && digits[index - 1]) digits[index - 1].focus();
    });
  });

  const renderCountdown = () => {
    const minutes = Math.floor(seconds / 60);
    const remainder = String(seconds % 60).padStart(2, '0');
    const persian = `${minutes}:${remainder}`.replace(/[0-9]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[digit]);
    countdown.textContent = persian;
    resend.disabled = seconds > 0;
    resend.classList.toggle('hidden', seconds > 0);
  };

  renderCountdown();
  window.setInterval(() => {
    if (seconds > 0) seconds -= 1;
    renderCountdown();
  }, 1000);
  resend.addEventListener('click', () => {
    seconds = 90;
    renderCountdown();
  });
  otpForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const firstEmpty = digits.find((input) => !input.value);
    if (firstEmpty) firstEmpty.focus();
  });
}
