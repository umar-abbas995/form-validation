const form = document.getElementById('signup-form');
const toast = document.getElementById('toast');
const submitButton = form.querySelector('button[type="submit"]');
const spinner = submitButton.querySelector('.spinner');
const buttonLabel = submitButton.querySelector('.btn-label');

function showToast(message, type = 'success') {
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  window.clearTimeout(showToast.timeout);
  showToast.timeout = window.setTimeout(() => {
    toast.className = 'toast';
  }, 3200);
}

function setFormErrors(errors = {}) {
  Object.entries(errors).forEach(([key, message]) => {
    const target = form.querySelector(`[data-error-for="${key}"]`);
    if (target) {
      target.textContent = message;
    }
  });

  Array.from(form.querySelectorAll('.error')).forEach((node) => {
    const key = node.getAttribute('data-error-for');
    if (!errors[key]) {
      node.textContent = '';
    }
  });
}

function validateClientSide(formData) {
  const errors = {};

  if (!formData.get('fullName') || formData.get('fullName').trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!formData.get('email') || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.get('email'))) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!formData.get('phone') || !/^\+?[0-9\s()-]{7,15}$/.test(formData.get('phone'))) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!formData.get('role')) {
    errors.role = 'Please choose a role.';
  }

  if (!formData.get('date')) {
    errors.date = 'Please select a date.';
  }

  if (!formData.get('bio') || formData.get('bio').trim().length < 20) {
    errors.bio = 'Please provide a short bio with at least 20 characters.';
  }

  const avatar = form.querySelector('input[name="avatar"]').files[0];
  if (!avatar) {
    errors.avatar = 'Please upload an image file.';
  } else if (!avatar.type.startsWith('image/')) {
    errors.avatar = 'Only image files are allowed.';
  } else if (avatar.size > 2 * 1024 * 1024) {
    errors.avatar = 'Image must be smaller than 2 MB.';
  }

  return errors;
}

function setSubmitting(isSubmitting) {
  submitButton.disabled = isSubmitting;
  spinner.hidden = !isSubmitting;
  buttonLabel.textContent = isSubmitting ? 'Submitting...' : 'Submit application';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  setSubmitting(true);
  setFormErrors({});

  const formData = new FormData(form);
  const clientErrors = validateClientSide(formData);

  if (Object.keys(clientErrors).length > 0) {
    setFormErrors(clientErrors);
    showToast('Please fix the highlighted fields.', 'error');
    setSubmitting(false);
    return;
  }

  try {
    const response = await fetch('/api/submit', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      setFormErrors(data.errors || {});
      showToast(data.message || 'Submission failed.', 'error');
      setSubmitting(false);
      return;
    }

    form.reset();
    setFormErrors({});
    showToast(data.message, 'success');
  } catch (error) {
    showToast('The request could not be completed.', 'error');
  } finally {
    setSubmitting(false);
  }
});
