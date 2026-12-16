// Update these keys and the Drive URL here.
const VAULT_CONFIG = {
  passwords: [
    "02-23-2005",
    "Losing fake friends is never a loss—it’s clearing space for real ones.",
    "Sometimes betrayal teaches you more than loyalty ever could.",
    "Fake friends show you the value of walking alone with dignity.",
    "Fake friends don’t stab you in the back; they smile while handing you the knife."
  ],
  driveLink: 'https://drive.google.com/drive/folders/18Mo02qZuiEOmTkTNsXHaN8yR0VdQbF0v'
};

const SESSION_KEY = 'private-archive-unlocked';
const lockScreen = document.querySelector('#lock-screen');
const vaultScreen = document.querySelector('#vault-screen');
const unlockForm = document.querySelector('#unlock-form');
const passwordInput = document.querySelector('#password-input');
const visibilityToggle = document.querySelector('#visibility-toggle');
const feedback = document.querySelector('#feedback');
const attemptCount = document.querySelector('#attempt-count span');
const driveLink = document.querySelector('#drive-link');
const driveLinkError = document.querySelector('#drive-link-error');
let attempts = 0;

function normalizePassword(value) {
  return value.trim().toLocaleLowerCase();
}

function configureDriveLink() {
  try {
    const url = new URL(VAULT_CONFIG.driveLink);
    if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') {
      throw new Error('The configured link must be an HTTPS Google Drive URL.');
    }

    driveLink.href = url.href;
    driveLink.hidden = false;
    driveLinkError.hidden = true;
  } catch {
    driveLink.hidden = true;
    driveLinkError.textContent = 'The Drive link is not configured correctly. Update VAULT_CONFIG.driveLink in app.js.';
    driveLinkError.hidden = false;
  }
}

function showVault() {
  configureDriveLink();
  lockScreen.hidden = true;
  vaultScreen.hidden = false;
  sessionStorage.setItem(SESSION_KEY, 'true');
}

function lockVault() {
  sessionStorage.removeItem(SESSION_KEY);
  vaultScreen.hidden = true;
  lockScreen.hidden = false;
  passwordInput.value = '';
  feedback.textContent = 'Five person-based keys are waiting. Think about who the hint connects to.';
  feedback.classList.remove('is-error');
  passwordInput.focus();
}

unlockForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const submittedPassword = normalizePassword(passwordInput.value);
  const isValid = VAULT_CONFIG.passwords.some(
    (password) => normalizePassword(password) === submittedPassword
  );

  if (isValid) {
    feedback.classList.remove('is-error');
    showVault();
    return;
  }

  attempts += 1;
  attemptCount.textContent = String(attempts).padStart(2, '0');
  feedback.textContent = 'That key did not match. There are 5 person-based keys, and the hint points to their connection with you.';
  feedback.classList.add('is-error');
  lockScreen.classList.remove('shake');
  void lockScreen.offsetWidth;
  lockScreen.classList.add('shake');
  passwordInput.select();
});

visibilityToggle.addEventListener('click', () => {
  const reveal = passwordInput.type === 'password';
  passwordInput.type = reveal ? 'text' : 'password';
  visibilityToggle.textContent = reveal ? 'HIDE' : 'SHOW';
  visibilityToggle.setAttribute('aria-label', reveal ? 'Hide password' : 'Show password');
  visibilityToggle.setAttribute('aria-pressed', String(reveal));
});

document.querySelector('#lock-again').addEventListener('click', lockVault);

if (sessionStorage.getItem(SESSION_KEY) === 'true') {
  showVault();
}
