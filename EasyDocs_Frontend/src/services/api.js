const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api`;

let refreshPromise = null;

function sessionExpired() {
  return Object.assign(new Error('Session expired. Please login again.'), { expired: true });
}

// Generate a new access token. Parallel requests share one refresh call.
function refreshAccessToken() {
  refreshPromise ??= requestNewToken().finally(() => {
    refreshPromise = null;
  });
  return refreshPromise;
}

async function requestNewToken() {
  const refresh = sessionStorage.getItem('refresh_token');
  if (!refresh) throw sessionExpired();

  const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh }),
  });

  if (response.status === 400 || response.status === 401) throw sessionExpired();
  if (!response.ok) throw new Error('Server error. Please try again.');

  const data = await response.json();
  sessionStorage.setItem('access_token', data.access);
  if (data.refresh) sessionStorage.setItem('refresh_token', data.refresh);
  return data.access;
}

// Authenticated request with automatic token refresh
async function authenticatedFetch(url, options = {}) {
  let accessToken = sessionStorage.getItem('access_token');

  if (!accessToken) {
    throw new Error('Please login to continue.');
  }

  const makeRequest = (token) => {
    const headers = new Headers(options.headers || {});
    headers.set('Authorization', `Bearer ${token}`);

    return fetch(url, {
      ...options,
      headers,
    });
  };

  let response = await makeRequest(accessToken);

  if (response.status === 401) {
    try {
      accessToken = await refreshAccessToken();
      response = await makeRequest(accessToken);
    } catch (error) {
      if (error.expired) {
        sessionStorage.clear();
        window.location.assign('/login');
      }
      throw error;
    }
  }

  return response;
}


// Extract readable error messages from different API response formats
function extractErrorMessage(error) {
  if (typeof error === 'string') {
    return error.trim();
  }

  if (Array.isArray(error)) {
    return error
      .map(item => extractErrorMessage(item))
      .filter(Boolean)
      .join('. ');
  }

  if (error && typeof error === 'object') {
    // FastAPI validation error format
    if (error.msg) {
      return String(error.msg);
    }

    // Common API error formats
    for (const key of ['detail', 'message', 'error']) {
      if (error[key]) {
        const message = extractErrorMessage(error[key]);

        if (message) return message;
      }
    }
  }

  return '';
}

// Read API error messages safely
async function getErrorMessage(response) {
  try {
    const responseText = await response.text();

    if (!responseText) {
      return 'Something went wrong. Please try again.';
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch {
      return responseText;
    }

    return (
      extractErrorMessage(data) ||
      'Something went wrong. Please try again.'
    );

  } catch {
    return 'Unable to process your request. Please try again.';
  }
}


// User Registration
export async function registerUser(userData) {
  const response = await fetch(`${API_BASE_URL}/register/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}


// User Login
export async function loginUser(credentials) {
  const response = await fetch(`${API_BASE_URL}/login/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials),
  });

  if (response.status === 401) {
    throw new Error('Invalid email or password. Please try again.');
  }

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}


// Get User Profile
export async function getMyProfile() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/profile/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Update user profile
export async function updateMyProfile(profileData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/profile/`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profileData),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Change account password
export async function changePassword(passwordData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/change-password/`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(passwordData),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get saved user settings
export async function getUserSettings() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/settings/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Save user settings
export async function updateUserSettings(settingsData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/settings/`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settingsData),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Upload Document
export async function uploadDocument(formData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Replace Document
export async function replaceDocument(documentId, formData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/replace/`,
    {
      method: 'PUT',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get All My Documents
export async function getDocuments() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Download Document
export async function downloadDocument(documentId, filename) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/download/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename || 'document';
  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

// View Document
export async function viewDocument(documentId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/view/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.blob();
}

export async function getDocumentForSharing(documentId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/view/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.blob();
}

// Delete Document - Move to Recycle Bin
export async function deleteDocument(documentId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.status === 204 ? null : response.json();
}

// ==========================================
// RECYCLE BIN APIs
// ==========================================

// Get deleted documents from Recycle Bin
export async function getRecycleBin() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/recycle-bin/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Restore a deleted document
export async function restoreDocument(documentId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/restore/`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Permanently delete a document from Recycle Bin
export async function permanentlyDeleteDocument(documentId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/permanent/`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.status === 204 ? null : response.json();
}

// Get documents shared with the logged-in user
export async function getSharedDocuments() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/shared/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get documents shared by the logged-in user
export async function getDocumentsSharedByMe() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/shared-by-me/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get families where the logged-in user is a member
export async function getMyFamilies() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Leave a family
export async function leaveFamily(familyId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/${familyId}/leave/`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.status === 204 ? null : response.json();
}

// Create a family
export async function createFamily(name) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/create/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name }),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get members of a selected family
export async function getFamilyMembers(familyId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/${familyId}/members/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Invite a member to a family
export async function inviteFamilyMember(familyId, email) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/invite/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        family: familyId,
        invited_email: email,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// ==========================================
// NOTIFICATION APIs
// ==========================================

// Get all notifications for the logged-in user
export async function getNotifications() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/notifications/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Mark a notification as read
export async function markNotificationRead(notificationId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/notifications/${notificationId}/read/`,
    { method: 'PATCH' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// ==========================================
// FAMILY INVITATION APIs
// ==========================================

// Get pending family invitations
export async function getPendingFamilyInvitations() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/invitations/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Accept a family invitation
export async function acceptFamilyInvitation(invitationId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/invitations/${invitationId}/accept/`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}



// Decline a family invitation
export async function declineFamilyInvitation(invitationId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/invitations/${invitationId}/decline/`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// ==========================================
// DOCUMENT REQUEST APIs
// ==========================================

// Create a document request
export async function createDocumentRequest(requestData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get received document requests
export async function getReceivedDocumentRequests() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/received/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Get sent document requests
export async function getSentDocumentRequests() {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/sent/`,
    { method: 'GET' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Submit a requested document
export async function submitRequestedDocument(requestId, formData) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/${requestId}/submit/`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Mark a document request as completed
export async function completeDocumentRequest(requestId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/${requestId}/complete/`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

// Reject a document request
export async function rejectDocumentRequest(requestId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/document-requests/${requestId}/reject/`,
    { method: 'POST' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

export async function revokeDocumentAccess(documentId, recipientId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/share/${recipientId}/`,
    { method: 'DELETE' }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.status === 204 ? null : response.json();
}

export async function shareDocumentWithFamily(documentId, data) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/documents/${documentId}/share/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

export async function transferFamilyOwnership(familyId, newOwnerId) {
  const response = await authenticatedFetch(
    `${API_BASE_URL}/families/${familyId}/transfer-ownership/`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        new_owner_id: newOwnerId
      })
    }
  );

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

async function authRequest(path, method, body) {
  const response = await authenticatedFetch(`${API_BASE_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json();
}

export const removeFamilyMember = (familyId, memberId) =>
  authRequest(`/families/${familyId}/members/${memberId}/`, 'DELETE');