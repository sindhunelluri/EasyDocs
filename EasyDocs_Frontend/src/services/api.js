
const API_BASE_URL = `${import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'}/api`;

// Generate a new access token using the refresh token
async function refreshAccessToken() {
  const refreshToken = sessionStorage.getItem('refresh_token');

  if (!refreshToken) {
    throw new Error('Session expired. Please login again.');
  }

  const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      refresh: refreshToken,
    }),
  });

  if (!response.ok) {
    throw new Error('Refresh token expired. Please login again.');
  }

  const data = await response.json();

  sessionStorage.setItem('access_token', data.access);

  if (data.refresh) {
    sessionStorage.setItem('refresh_token', data.refresh);
  }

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
      sessionStorage.clear();
      window.location.assign('/login');
      throw error;
    }
  }

  return response;
}

// Read API error messages
async function getErrorMessage(response) {
  try {
    const data = await response.json();
    return data.detail || data.message || JSON.stringify(data);
  } catch {
    return 'Something went wrong. Please try again.';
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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail ? (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)) : (data.message || 'Request failed. Please check your details.'));
  }

  return data;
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

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail ? (typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail)) : (data.message || 'Request failed. Please check your details.'));
  }

  return data;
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

  window.URL.revokeObjectURL(url);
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

  return response.json();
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

  return response.json();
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
