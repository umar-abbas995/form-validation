function validateSubmission(data, file) {
  const errors = {};

  if (!data.fullName || data.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!data.phone || !/^\+?[0-9\s()-]{7,15}$/.test(data.phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!data.role) {
    errors.role = 'Please choose a role.';
  }

  if (!data.date) {
    errors.date = 'Please select a date.';
  }

  if (!data.bio || data.bio.trim().length < 20) {
    errors.bio = 'Please provide a short bio with at least 20 characters.';
  }

  if (!file) {
    errors.avatar = 'Please upload an image file.';
  } else if (!file.mimetype.startsWith('image/')) {
    errors.avatar = 'Only image files are allowed.';
  } else if (file.size > 2 * 1024 * 1024) {
    errors.avatar = 'Image must be smaller than 2 MB.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors
  };
}

module.exports = { validateSubmission };
