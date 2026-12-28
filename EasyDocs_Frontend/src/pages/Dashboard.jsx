import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  getMyProfile,
  updateMyProfile,
  changePassword,
  getDocuments,
  getUserSettings,
  updateUserSettings,
  uploadDocument,
  replaceDocument,
  downloadDocument,
  deleteDocument,
  viewDocument,
  getDocumentForSharing,
  getSharedDocuments,
  getDocumentsSharedByMe,
  revokeDocumentAccess,
  shareDocumentWithFamily,
  getMyFamilies,
  leaveFamily,
  transferFamilyOwnership,
  createFamily,
  getFamilyMembers,
  inviteFamilyMember,
  getNotifications,
  markNotificationRead,
  getPendingFamilyInvitations,
  acceptFamilyInvitation,
  declineFamilyInvitation,
  createDocumentRequest,
  getReceivedDocumentRequests,
  getSentDocumentRequests,
  submitRequestedDocument,
  completeDocumentRequest,
  rejectDocumentRequest,
  getRecycleBin,
  restoreDocument,
  permanentlyDeleteDocument,
} from '../services/api';

import {
  FileText,
  CloudUpload,
  ShieldCheck,
  Users,
  Bell,
  LogOut,
  FolderOpen,
  Upload,
  Download,
  Share2,
  Trash2,
  Loader2,
  Eye,
  X,
  LayoutDashboard,
  Settings,
  Clock,
  Menu,
  Search,
  Fingerprint,
  GraduationCap,
  Landmark,
  Home,
  Car,
  Receipt,
  Package,
  ShieldPlus,
  Lock,
  Sun,
  Moon,
  RefreshCw,
} from 'lucide-react';

const categories = [
  { value: 'identity', label: 'Identity Documents' },
  { value: 'education', label: 'Education Documents' },
  { value: 'financial', label: 'Financial Documents' },
  { value: 'property', label: 'Property Documents' },
  { value: 'vehicle', label: 'Vehicle Documents' },
  { value: 'bills', label: 'Bills and Receipts' },
  { value: 'warranty', label: 'Warranty Cards' },
  { value: 'insurance', label: 'Insurance Documents' },
  { value: 'other', label: 'Other Documents' },
];

const navigationItems = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'documents', label: 'My Documents', icon: FolderOpen },
  { id: 'upload', label: 'Upload Document', icon: Upload },
  { id: 'shared', label: 'Shared with Me', icon: Users },
  { id: 'family', label: 'Family Management', icon: Users },
  { id: 'requests', label: 'Document Requests', icon: Users },
  { id: 'reminders', label: 'Expiry Reminders', icon: Clock },
  { id: 'recycle', label: 'Recycle Bin', icon: Trash2 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const folderIcons = {
  identity: Fingerprint,
  education: GraduationCap,
  financial: Landmark,
  property: Home,
  vehicle: Car,
  bills: Receipt,
  warranty: Package,
  insurance: ShieldPlus,
  other: FolderOpen,
};

const categoryLabel = (value) =>
  categories.find((item) => item.value === value)?.label || 'Other Documents';

function FileType({ name = '' }) {
  const ext = name.includes('.') ? name.split('.').pop().toUpperCase() : 'FILE';

  return (
    <div className="file-type" aria-hidden="true">
      {ext.slice(0, 4)}
    </div>
  );
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [recycleDocuments, setRecycleDocuments] = useState([]);
  const [recycleLoading, setRecycleLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [previewUrl, setPreviewUrl] = useState('');
  const [previewType, setPreviewType] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('identity');
  const [selectedFile, setSelectedFile] = useState(null);
  const [expiryDate, setExpiryDate] = useState('');

  // Replace document states
  const [replacingDocument, setReplacingDocument] = useState(null);
  const [replacementFile, setReplacementFile] = useState(null);
  const [replacementExpiryDate, setReplacementExpiryDate] = useState('');
  const [replacing, setReplacing] = useState(false);

  const [sharedDocuments, setSharedDocuments] = useState([]);
  const [documentsSharedByMe, setDocumentsSharedByMe] = useState([]);
  const [sharedByMeLoading, setSharedByMeLoading] = useState(false);
  // Share existing document states
  const [sharingDocument, setSharingDocument] = useState(null);
  const [shareFamilyId, setShareFamilyId] = useState('');
  const [shareFamilyMembers, setShareFamilyMembers] = useState([]);
  const [shareSelectedMembers, setShareSelectedMembers] = useState([]);
  const [shareLoading, setShareLoading] = useState(false);
  const [shareSubmitting, setShareSubmitting] = useState(false);
  const [families, setFamilies] = useState([]);
  const [familyMembers, setFamilyMembers] = useState([]);

  const [visibility, setVisibility] = useState('private');
  const [selectedFamily, setSelectedFamily] = useState('');
  const [selectedMembers, setSelectedMembers] = useState([]);

  const [loadingFamilies, setLoadingFamilies] = useState(false);
  const [familyName, setFamilyName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [managementFamilyId, setManagementFamilyId] = useState('');
  const [managementMembers, setManagementMembers] = useState([]);
  const [newFamilyOwnerId, setNewFamilyOwnerId] = useState('');
  const [familyActionLoading, setFamilyActionLoading] = useState(false);

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  // Family invitation states
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [invitationActionLoading, setInvitationActionLoading] = useState(null);

  // Document Request states
const [receivedRequests, setReceivedRequests] = useState([]);
const [sentRequests, setSentRequests] = useState([]);
const [requestFamilyId, setRequestFamilyId] = useState('');
const [requestMembers, setRequestMembers] = useState([]);
const [requestRecipient, setRequestRecipient] = useState('');
const [requestDocumentName, setRequestDocumentName] = useState('');
const [requestMessage, setRequestMessage] = useState('');
const [requestLoading, setRequestLoading] = useState(false);
const [requestActionLoading, setRequestActionLoading] = useState(null);
const [requestFiles, setRequestFiles] = useState({});

  const [query, setQuery] = useState('');

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('easydocs_theme') || 'light';
    } catch {
      return 'light';
    }
  });

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';

    setTheme(next);

    try {
      localStorage.setItem('easydocs_theme', next);
    } catch {
      // Theme just isn't remembered.
    }
  };

  const [filter, setFilter] = useState('all');
  const [sortBy, setSortBy] = useState('default');
  // Settings states
  const [reminderInterval, setReminderInterval] = useState('30');
  const [reminderChannel, setReminderChannel] = useState('in-app');
  const [autoLogoutMinutes, setAutoLogoutMinutes] = useState(
    () => localStorage.getItem('easydocs_auto_logout') || '30'
  );
  // Edit Profile states
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  // Change Password states
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState('');
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_number: '',
  });
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState('');

  async function loadDocuments() {
    const data = await getDocuments();

    setDocuments(
      Array.isArray(data) ? data : data?.documents || []
    );
  }

  async function loadRecycleBin() {
    try {
      setRecycleLoading(true);
      const data = await getRecycleBin();
      setRecycleDocuments(
        Array.isArray(data) ? data : data?.documents || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setRecycleLoading(false);
    }
  }

  async function loadFamilies() {
    setLoadingFamilies(true);

    try {
      const data = await getMyFamilies();

      setFamilies(
        Array.isArray(data)
          ? data
          : data.families || []
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingFamilies(false);
    }
  }

  const handleLeaveFamily = async (familyId, familyName) => {
  const confirmed = window.confirm(
    `Are you sure you want to leave "${familyName}"? You will lose access to documents shared with you in this family.`
  );

  if (!confirmed) return;

  try {
    await leaveFamily(familyId);
    alert('You have left the family successfully.');
    setManagementFamilyId('');
    setManagementMembers([]);
    await loadFamilies();
  } catch (error) {
    alert(error.message || 'Unable to leave this family.');
  }
};

const handleTransferOwnership = async (familyId, familyName, newOwnerId) => {
  const confirmed = window.confirm(
    `Are you sure you want to transfer ownership of "${familyName}"? You will become a regular member.`
  );

  if (!confirmed) return;

  try {
    await transferFamilyOwnership(familyId, newOwnerId);

    alert('Family ownership transferred successfully.');

    setNewFamilyOwnerId('');

    await loadFamilies();

    const data = await getFamilyMembers(familyId);
    setManagementMembers(data.members || []);

  } catch (error) {
    alert(error.message || 'Unable to transfer family ownership.');
  }
};

  async function loadSharedDocuments() {
    try {
      const data = await getSharedDocuments();

      setSharedDocuments(
        Array.isArray(data)
          ? data
          : data.documents || []
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadDocumentsSharedByMe() {
  setSharedByMeLoading(true);

  try {
    const data = await getDocumentsSharedByMe();

    setDocumentsSharedByMe(
      Array.isArray(data)
        ? data
        : data.documents || []
    );
  } catch (err) {
    setError(err.message);
  } finally {
    setSharedByMeLoading(false);
  }
}

  const handleRevokeAccess = async (documentId, recipientId, personName) => {
  const confirmed = window.confirm(
    `Are you sure you want to revoke document access for ${personName}?`
  );

  if (!confirmed) return;

  try {
    await revokeDocumentAccess(documentId, recipientId);
    alert('Document access revoked successfully.');
    await loadDocumentsSharedByMe();
  } catch (error) {
    alert(error.message || 'Unable to revoke document access.');
  }
};

  // Load notifications
  async function loadNotifications() {
    try {
      setNotificationLoading(true);

      const data = await getNotifications();

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setNotificationLoading(false);
    }
  }

  // Load pending family invitations
  async function loadPendingInvitations() {
    try {
      const data = await getPendingFamilyInvitations();

      setPendingInvitations(data.invitations || []);
    } catch (err) {
      setError(err.message);
    }
  }

  // Load sent and received document requests
async function loadDocumentRequests() {
  try {
    setRequestLoading(true);

    const [receivedData, sentData] = await Promise.all([
      getReceivedDocumentRequests(),
      getSentDocumentRequests(),
    ]);

    setReceivedRequests(receivedData.requests || []);
    setSentRequests(sentData.requests || []);
  } catch (err) {
    setError(err.message);
  } finally {
    setRequestLoading(false);
  }
}

// Load members of the selected family for document requests
async function handleRequestFamilyChange(familyId) {
  setRequestFamilyId(familyId);
  setRequestRecipient('');
  setRequestMembers([]);

  if (!familyId) return;

  try {
    const data = await getFamilyMembers(familyId);
    setRequestMembers(data.members || []);
  } catch (err) {
    setError(err.message);
  }
}

// Send a document request
async function handleCreateDocumentRequest(e) {
  e.preventDefault();

  if (!requestFamilyId || !requestRecipient || !requestDocumentName.trim()) {
    setError('Please select a family, member, and document name.');
    return;
  }

  try {
    setRequestLoading(true);
    setError('');
    setSuccess('');

    await createDocumentRequest({
      family_id: requestFamilyId,
      recipient_id: requestRecipient,
      document_name: requestDocumentName.trim(),
      message: requestMessage.trim(),
    });

    setRequestDocumentName('');
    setRequestMessage('');
    setRequestRecipient('');
    setSuccess('Document request sent successfully.');

    await loadDocumentRequests();
  } catch (err) {
    setError(err.message);
  } finally {
    setRequestLoading(false);
  }
}

// Submit a requested document
async function handleSubmitRequestedDocument(requestId) {
  const file = requestFiles[requestId];

  // request size check
  if (file && file.size > 4 * 1024 * 1024) {
    setError('File size cannot exceed 4 MB.');
    return;
  }

  if (!file) {
    setError('Please select a document to upload.');
    return;
  }

  try {
    setRequestActionLoading(requestId);
    setError('');
    setSuccess('');

    const formData = new FormData();
    formData.append('file', file);

    await submitRequestedDocument(requestId, formData);

    setRequestFiles((prev) => {
      const updated = { ...prev };
      delete updated[requestId];
      return updated;
    });

    setSuccess('Requested document submitted successfully.');
    await loadDocumentRequests();
    await loadNotifications();
  } catch (err) {
    setError(err.message);
  } finally {
    setRequestActionLoading(null);
  }
}

// Reject a document request
async function handleRejectDocumentRequest(requestId) {
  try {
    setRequestActionLoading(requestId);
    setError('');
    setSuccess('');

    await rejectDocumentRequest(requestId);

    setSuccess('Document request rejected.');
    await loadDocumentRequests();
    await loadNotifications();
  } catch (err) {
    setError(err.message);
  } finally {
    setRequestActionLoading(null);
  }
}

// Mark a submitted document request as completed
async function handleCompleteDocumentRequest(requestId) {
  try {
    setRequestActionLoading(requestId);
    setError('');
    setSuccess('');

    await completeDocumentRequest(requestId);

    setSuccess('Document request marked as completed.');
    await loadDocumentRequests();
    await loadNotifications();
  } catch (err) {
    setError(err.message);
  } finally {
    setRequestActionLoading(null);
  }
}
  // Open or close notification dropdown
  const handleNotificationToggle = async () => {
    const willOpen = !notificationOpen;

    setNotificationOpen(willOpen);

    if (willOpen) {
      await Promise.all([
        loadNotifications(),
        loadPendingInvitations(),
      ]);
    }
  };

  // Mark notification as read
  const handleMarkNotificationRead = async (notificationId) => {
    try {
      await markNotificationRead(notificationId);
      await loadNotifications();
    } catch (err) {
      setError(err.message);
    }
  };

  // Accept family invitation
  const handleAcceptInvitation = async (invitationId) => {
    try {
      setInvitationActionLoading(invitationId);

      await acceptFamilyInvitation(invitationId);

      setSuccess('You joined the family successfully!');

      await Promise.all([
        loadNotifications(),
        loadPendingInvitations(),
        loadFamilies(),
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setInvitationActionLoading(null);
    }
  };

  // Decline family invitation
  const handleDeclineInvitation = async (invitationId) => {
    try {
      setInvitationActionLoading(invitationId);

      await declineFamilyInvitation(invitationId);

      setSuccess('Family invitation declined.');

      await Promise.all([
        loadNotifications(),
        loadPendingInvitations(),
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setInvitationActionLoading(null);
    }
  };

  const handleCreateFamily = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!familyName.trim()) {
      setError('Please enter a family name.');
      return;
    }

    try {
      setFamilyActionLoading(true);

      await createFamily(familyName.trim());
      await loadFamilies();

      setFamilyName('');

      setSuccess('Family created successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setFamilyActionLoading(false);
    }
  };

  const handleInviteMember = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!managementFamilyId) {
      setError('Please select a family.');
      return;
    }

    if (!inviteEmail.trim()) {
      setError('Please enter the member email address.');
      return;
    }

    try {
      setFamilyActionLoading(true);

      await inviteFamilyMember(
        managementFamilyId,
        inviteEmail.trim()
      );

      setInviteEmail('');

      setSuccess('Family invitation sent successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setFamilyActionLoading(false);
    }
  };

  async function handleFamilyChange(event) {
    const familyId = event.target.value;

    setSelectedFamily(familyId);
    setSelectedMembers([]);
    setFamilyMembers([]);

    if (!familyId) return;

    try {
      const data = await getFamilyMembers(familyId);
      setFamilyMembers(data.members || []);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleManagementFamilyChange(event) {
    const familyId = event.target.value;

    setManagementFamilyId(familyId);
    setNewFamilyOwnerId(''); // family changed
    setManagementMembers([]);
    setError('');

    if (!familyId) return;

    try {
      const data = await getFamilyMembers(familyId);
      setManagementMembers(data.members || []);
    } catch (err) {
      setError(err.message);
    }
  }

  const handleMemberSelection = (memberId) => {
    setSelectedMembers((previous) =>
      previous.includes(memberId)
        ? previous.filter((id) => id !== memberId)
        : [...previous, memberId]
    );
  };

  useEffect(() => {
    async function loadDashboard() {
      try {
        const profileData = await getMyProfile();
        setUser(profileData.user);
        const settingsData = await getUserSettings();
        setReminderInterval(settingsData.settings.reminder_interval);
        setReminderChannel(settingsData.settings.reminder_channel);

        await loadDocuments();
        await loadFamilies();
        await loadSharedDocuments();

        await Promise.all([
          loadNotifications(),
          loadPendingInvitations(),
        ]);
      } catch (err) {
        setError(err.message);
        if (!sessionStorage.getItem('access_token')) navigate('/login');
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [navigate]);

  useEffect(() => {
    if (activeSection === 'shared') {
      loadSharedDocuments();
      loadDocumentsSharedByMe();
    }
  }, [activeSection]);

  useEffect(() => {
  if (activeSection === 'recycle' || activeSection === 'settings') {
    loadRecycleBin();
  }
}, [activeSection]);

useEffect(() => {
  if (
    activeSection === 'requests' ||
    activeSection === 'family'
  ) {
    loadDocumentRequests();
  }
}, [activeSection]);

  // auto logout timer
  useEffect(() => {
    localStorage.setItem('easydocs_auto_logout', autoLogoutMinutes);
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        sessionStorage.clear();
        navigate('/login');
      }, Number(autoLogoutMinutes) * 60000);
    };
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((name) => window.addEventListener(name, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [autoLogoutMinutes, navigate]);

    const handleLogout = () => {
    if (!window.confirm('Are you sure you want to logout?')) return;

    sessionStorage.clear();
    navigate('/login');
  };

  const handleNavigation = (section) => {
    setActiveSection(section);
    setSidebarOpen(false);
    setError('');
    setSuccess('');
  };

  const handleRefresh = async () => {
  try {
    setRefreshing(true);
    setError('');
    setSuccess('');

    switch (activeSection) {
      case 'overview':
        await Promise.all([
          loadDocuments(),
          loadFamilies(),
          loadSharedDocuments(),
          loadNotifications(),
          loadPendingInvitations(),
        ]);
        break;

      case 'documents':
        await loadDocuments();
        break;

      case 'upload':
        await loadFamilies();
        break;

      case 'shared':
        await Promise.all([
          loadSharedDocuments(),
          loadDocumentsSharedByMe(),
        ]);
        break;

      case 'family':
        await Promise.all([
          loadFamilies(),
          loadDocumentRequests(),
        ]);

        if (managementFamilyId) {
          const data = await getFamilyMembers(managementFamilyId);
          setManagementMembers(data.members || []);
        }
        break;

      case 'requests':
        await Promise.all([
          loadDocumentRequests(),
          loadFamilies(),
        ]);
        break;

      case 'reminders':
        await loadNotifications();
        break;

      case 'recycle':
        await loadRecycleBin();
        break;

      case 'settings': {
        const [profileData, settingsData] = await Promise.all([
          getMyProfile(),
          getUserSettings(),
        ]);

        setUser(profileData.user);
        setReminderInterval(settingsData.settings.reminder_interval);
        setReminderChannel(settingsData.settings.reminder_channel);

        await Promise.all([
          loadDocuments(),
          loadRecycleBin(),
        ]);
        break;
      }

      default:
        break;
    }
  } catch (err) {
    setError(err.message || 'Failed to refresh this page.');
  } finally {
    setRefreshing(false);
  }
};


  const handleUpload = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!selectedFile) {
      setError('Please select a document to upload.');
      return;
    }

    if (selectedFile.size > 4 * 1024 * 1024) {
      setError('File size cannot exceed 4 MB.');
      return;
    }

    if (visibility === 'shared') {
      if (!selectedFamily) {
        setError('Please select a family.');
        return;
      }

      if (selectedMembers.length === 0) {
        setError('Please select at least one family member.');
        return;
      }
    }

    const formData = new FormData();

    formData.append('title', title);
    formData.append('category', category);
    formData.append('visibility', visibility);
    formData.append('file', selectedFile);

    if (expiryDate) {
      formData.append('expiry_date', expiryDate);
    }

    if (visibility === 'shared') {
      formData.append('family_id', selectedFamily);

      selectedMembers.forEach((memberId) => {
        formData.append('shared_with', memberId);
      });
    }

    try {
      setUploading(true);

      await uploadDocument(formData);

      await loadDocuments();

      setTitle('');
      setCategory('identity');
      setSelectedFile(null);
      setExpiryDate('');
      setVisibility('private');
      setSelectedFamily('');
      setSelectedMembers([]);
      setFamilyMembers([]);

      event.target.reset();

      setSuccess(
        visibility === 'shared'
          ? 'Document uploaded and shared successfully!'
          : 'Document uploaded successfully!'
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  // Replace document
  const handleReplaceDocument = async (event) => {
    event.preventDefault();

    setError('');
    setSuccess('');

    if (!replacingDocument) return;

    if (!replacementFile) {
      setError('Please select a replacement document.');
      return;
    }

    if (replacementFile.size > 4 * 1024 * 1024) {
      setError('File size cannot exceed 4 MB.');
      return;
    }

    const formData = new FormData();

    formData.append('file', replacementFile);

    if (replacementExpiryDate) {
      formData.append('expiry_date', replacementExpiryDate);
    }

    try {
      setReplacing(true);

      await replaceDocument(replacingDocument.id, formData);

      await loadDocuments();

      setReplacingDocument(null);
      setReplacementFile(null);
      setReplacementExpiryDate('');

      setSuccess('Document replaced successfully!');
    } catch (err) {
      setError(err.message);
    } finally {
      setReplacing(false);
    }
  };

  const openReplaceForm = (document) => {
    setReplacingDocument(document);
    setReplacementFile(null);

    setReplacementExpiryDate(
      document.expiry_date
        ? String(document.expiry_date).slice(0, 10)
        : ''
    );

    setError('');
    setSuccess('');
  };

  const handleDownload = async (document) => {
    try {
      setError('');

      await downloadDocument(
        document.id,
        document.original_filename
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleView = async (document) => {
    try {
      setError('');

      const blob = await viewDocument(document.id);
      const url = URL.createObjectURL(blob);

      setPreviewUrl(url);
      setPreviewType(blob.type);
      setPreviewTitle(document.title);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleShare = async (document) => {
    try {
      setError('');

      const blob = await getDocumentForSharing(document.id);

      const file = new File(
        [blob],
        document.original_filename || document.title,
        { type: blob.type || 'application/octet-stream' }
      );

      if (
        navigator.canShare &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          files: [file],
          title: document.title,
          text: `Sharing ${document.title} from EasyDocs`,
        });
      } else {
        setError(
          'File sharing is not supported in this browser. Please download the document and share it manually.'
        );
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to share document.');
      }
    }
  };

  const handleOpenShareModal = (document) => {
  setSharingDocument(document);
  setShareFamilyId('');
  setShareFamilyMembers([]);
  setShareSelectedMembers([]);
  setShareLoading(false);
  setShareSubmitting(false);
  setError('');
  setSuccess('');
};

const handleShareFamilyChange = async (familyId) => {
  setShareFamilyId(familyId);
  setShareFamilyMembers([]);
  setShareSelectedMembers([]);

  if (!familyId) return;

  try {
    setShareLoading(true);
    const data = await getFamilyMembers(familyId);
    setShareFamilyMembers(data.members || []);
  } catch (error) {
    setError(error.message || 'Failed to load family members.');
  } finally {
    setShareLoading(false);
  }
};

const handleShareMemberSelection = (memberId) => {
  setShareSelectedMembers((prev) =>
    prev.includes(memberId)
      ? prev.filter((id) => id !== memberId)
      : [...prev, memberId]
  );
};

const handleShareExistingDocument = async () => {
  if (!sharingDocument || !shareFamilyId || shareSelectedMembers.length === 0) {
    setError('Select a family and at least one member.');
    return;
  }

  try {
    setShareSubmitting(true);
    setError('');

    const result = await shareDocumentWithFamily(sharingDocument.id, {
      family_id: shareFamilyId,
      member_ids: shareSelectedMembers
    });

    setSuccess(result.message || 'Document shared successfully.');
    setSharingDocument(null);

    await loadDocumentsSharedByMe();
    await loadDocuments();
  } catch (error) {
    setError(error.message || 'Failed to share document.');
  } finally {
    setShareSubmitting(false);
  }
};

  const closePreview = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    setPreviewUrl('');
    setPreviewType('');
    setPreviewTitle('');
  };

  const handleDelete = async (documentId) => {
    const confirmed = window.confirm(
      'Move this document to the Recycle Bin?'
    );

    if (!confirmed) return;

    try {
      setError('');
      setSuccess('');

      await deleteDocument(documentId);
      await loadDocuments();

      setSuccess('Document moved to Recycle Bin successfully!');
    } catch (err) {
      setError(err.message);
    }
  };

  async function handleRestoreDocument(documentId) {
  try {
    setError('');
    setSuccess('');

    await restoreDocument(documentId);

    await Promise.all([
      loadDocuments(),
      loadRecycleBin()
    ]);

    setSuccess('Document restored successfully!');
  } catch (err) {
    setError(err.message);
  }
}

async function handlePermanentDelete(documentId) {
  const confirmed = window.confirm(
    'This will permanently delete the document and cannot be undone. Continue?'
  );

  if (!confirmed) {
    return;
  }

  try {
    setError('');
    setSuccess('');

    await permanentlyDeleteDocument(documentId);

    await loadRecycleBin();

    setSuccess('Document permanently deleted!');
  } catch (err) {
    setError(err.message);
  }
}

const renderRecycleBin = () => (
  <section className="my-documents-section">
    <div className="document-section-heading">
      <div>
        <h2>Recycle Bin</h2>
        <p>
          Deleted documents are stored here. You can restore them
          or permanently delete them.
        </p>
      </div>

      <Trash2 size={28} />
    </div>

    {recycleLoading ? (
      <div className="dashboard-empty">
        <Loader2 size={30} className="spin-icon" />
        <p>Loading deleted documents...</p>
      </div>
    ) : recycleDocuments.length === 0 ? (
      <div className="dashboard-empty">
        <Trash2 size={42} />

        <h2>Recycle Bin is empty</h2>

        <p>
          Documents you delete will appear here.
        </p>
      </div>
    ) : (
      <div className="documents-list">
        {recycleDocuments.map((document) => (
          <div className="document-item" key={document.id}>
            <FileType name={document.original_filename} />

            <div className="document-item-info">
              <h3>{document.title}</h3>

              <p>{categoryLabel(document.category)}</p>

              <small>{document.original_filename}</small>

              {document.deleted_at && (
                <small>
                  Deleted on:{' '}
                  {new Date(document.deleted_at).toLocaleDateString('en-IN')}
                </small>
              )}
            </div>

            <div className="document-item-actions">
              <button
                type="button"
                onClick={() => handleRestoreDocument(document.id)}
                title="Restore document"
              >
                <FolderOpen size={18} />
              </button>

              <button
                type="button"
                onClick={() => handlePermanentDelete(document.id)}
                title="Delete permanently"
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </section>
);

// ==========================================
// DOCUMENT REQUESTS SECTION
// ==========================================

const renderDocumentRequests = () => (
  <section className="my-documents-section document-request-section">
    <div className="document-section-heading">
      <div>
        <h2>Document Requests</h2>
        <p>Request important documents from your family members.</p>
      </div>
      <FileText size={28} />
    </div>

    {requestLoading ? (
      <div className="dashboard-empty">
        <Loader2 size={30} className="spin-icon" />
        <p>Loading document requests...</p>
      </div>
    ) : (
      <>
        {/* CREATE REQUEST FORM */}
        <div className="upload-form document-request-form">
          <h3>Send a Document Request</h3>

          <form onSubmit={handleCreateDocumentRequest}>
            <label>Select Family</label>
            <select
              value={requestFamilyId}
              onChange={(e) => handleRequestFamilyChange(e.target.value)}
              required
            >
              <option value="">Choose a family</option>
              {families.map((family) => (
                <option key={family.id} value={family.id}>
                  {family.name}
                </option>
              ))}
            </select>

            <label>Select Family Member</label>
            <select
              value={requestRecipient}
              onChange={(e) => setRequestRecipient(e.target.value)}
              required
              disabled={!requestFamilyId}
            >
              <option value="">Choose a member</option>
              {requestMembers
                .filter((member) => member.id !== user?.id)
                .map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.first_name || member.username || member.email}
                  </option>
                ))}
            </select>

            <label>Document Name</label>
            <input
              type="text"
              value={requestDocumentName}
              onChange={(e) => setRequestDocumentName(e.target.value)}
              placeholder="e.g. Aadhaar Card, PAN Card"
              maxLength={150}
              required
            />

            <label>Message (Optional)</label>
            <textarea
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Add a message..."
              maxLength={500}
            />

            <button type="submit" disabled={requestLoading}>
              Send Request
            </button>
          </form>
        </div>

        {/* RECEIVED REQUESTS */}
        <div className="documents-list document-requests-list">
          <h3>Received Requests</h3>

          {receivedRequests.length === 0 ? (
            <p className="dashboard-empty">
              No requests received yet.
            </p>
          ) : (
            receivedRequests.map((request) => (
              <div className="document-item document-request-card" key={request.id}>
                <FileText size={28} />

                <div className="document-item-info document-request-info">
                  <h3>{request.document_name}</h3>
                  <p>Requested by: {request.requester_name}</p>

                  {request.message && (
                    <small>{request.message}</small>
                  )}

                  <span className={`request-status ${request.status.toLowerCase()}`}>
                    {request.status}
                  </span>
                </div>

                {request.status === 'PENDING' && (
                  <div className="document-request-actions">
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) =>
                        setRequestFiles((prev) => ({
                          ...prev,
                          [request.id]: e.target.files[0] || null,
                        }))
                      }
                    />

                    <button
                      type="button"
                      className="request-action-button"
                      disabled={requestActionLoading === request.id}
                      onClick={() => handleSubmitRequestedDocument(request.id)}
                    >
                      {requestActionLoading === request.id
                        ? 'Uploading...'
                        : 'Upload'}
                    </button>

                    <button
                      type="button"
                      className="request-reject-button"
                      disabled={requestActionLoading === request.id}
                      onClick={() => handleRejectDocumentRequest(request.id)}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {/* SENT REQUESTS */}
        <div className="documents-list document-requests-list">
          <h3>Sent Requests</h3>

          {sentRequests.length === 0 ? (
            <p className="dashboard-empty">
              No requests sent yet.
            </p>
          ) : (
            sentRequests.map((request) => (
              <div className="document-item document-request-card" key={request.id}>
                <FileText size={28} />

                <div className="document-item-info document-request-info">
                  <h3>{request.document_name}</h3>
                  <p>Sent to: {request.recipient_name}</p>

                  <span className={`request-status ${request.status.toLowerCase()}`}>
                    {request.status}
                  </span>
                </div>

                {request.status === 'SUBMITTED' && (
                  <div className="document-request-actions">
                    <button
                      type="button"
                      className="request-action-button"
                      disabled={requestActionLoading === request.id}
                      onClick={() => handleCompleteDocumentRequest(request.id)}
                    >
                      {requestActionLoading === request.id
                        ? 'Please wait...'
                        : 'Mark Completed'}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </>
    )}
  </section>
);


  const renderUploadForm = () => (
    <section className="document-upload-section">
      <div className="document-section-heading">
        <div>
          <h2>Upload a Document</h2>
          <p>
            Add your important documents to your private vault.
          </p>
        </div>

        <Upload size={28} />
      </div>

      <form
        onSubmit={handleUpload}
        className="document-upload-form"
      >
        <div className="document-form-group">
          <label>Document Title</label>

          <input
            type="text"
            placeholder="Example: My Aadhaar Card"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        <div className="document-form-group">
          <label>Document Category</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="document-form-group">
          <label>Document Access</label>

          <select
            value={visibility}
            onChange={(e) => {
              setVisibility(e.target.value);
              setSelectedFamily('');
              setSelectedMembers([]);
              setFamilyMembers([]);
            }}
          >
            <option value="private">Private - Only me</option>
            <option value="shared">Shared - Selected family members</option>
          </select>

          <small>
            Private documents are visible only to you.
            Shared documents are accessible to the family members you select.
          </small>
        </div>

        {visibility === 'shared' && (
          <>
            <div className="document-form-group">
              <label>Select Family</label>

              <select
                value={selectedFamily}
                onChange={handleFamilyChange}
                required
              >
                <option value="">Choose a family</option>

                {families.map((family) => (
                  <option key={family.id} value={family.id}>
                    {family.name}
                  </option>
                ))}
              </select>
            </div>

            {selectedFamily && (
              <div className="document-form-group">
                <label>Select Family Members</label>

                {familyMembers
                  .filter((member) => member.id !== user.id)
                  .map((member) => (
                    <label key={member.id}>
                      <input
                        type="checkbox"
                        checked={selectedMembers.includes(member.id)}
                        onChange={() => handleMemberSelection(member.id)}
                      />
                      {member.first_name || member.username} ({member.email})
                    </label>
                  ))}

                {familyMembers.filter(
                  (member) => member.id !== user.id
                ).length === 0 && (
                  <small>No other family members found.</small>
                )}
              </div>
            )}
          </>
        )}

        <div className="document-form-group">
          <label>Document Expiry Date (Optional)</label>

          <input
            type="date"
            value={expiryDate}
            min={new Date().toLocaleDateString('en-CA')}
            onChange={(e) => setExpiryDate(e.target.value)}
          />

          <small>
            Select the expiry date to receive reminders before your document expires.
          </small>
        </div>

        <div className="document-form-group">
          <label>Select Document</label>

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              setSelectedFile(e.target.files[0] || null)
            }
            required
          />

          <small>
            PDF, JPG, JPEG or PNG. Maximum 4 MB.
          </small>
        </div>

        <button
          type="submit"
          className="document-upload-btn"
          disabled={uploading}
        >
          {uploading ? (
            <>
              <Loader2 size={18} className="spin-icon" />
              Uploading...
            </>
          ) : (
            <>
              <Upload size={18} />
              Upload Document
            </>
          )}
        </button>
      </form>
    </section>
  );

    const visibleDocuments = documents
    .filter(
      (item) =>
        (filter === 'all' || item.category === filter) &&
        `${item.title} ${item.original_filename}`
          .toLowerCase()
          .includes(query.trim().toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name') {
        return (a.title || '').localeCompare(b.title || '');
      }

      if (sortBy === 'expiry') {
        // soonest first, documents without a date go last
        const first = a.expiry_date || '9999-12-31';
        const second = b.expiry_date || '9999-12-31';
        return first.localeCompare(second);
      }

      return 0; // keep the original order
    });

  const openCategory = (value) => {
    setFilter(value);
    setQuery('');
    handleNavigation('documents');
  };

  const renderDocuments = () => (
    <section className="my-documents-section">
      <div className="document-section-heading">
        <div>
          <h2>My Documents</h2>
          <p>
            View and manage your uploaded documents.
          </p>
        </div>

        <FolderOpen size={28} />
      </div>

      {documents.length === 0 ? (
        <div className="dashboard-empty">
          <FileText size={42} />

          <h2>Your document vault is ready!</h2>

          <p>
            Upload your first document to start organizing your files.
          </p>

          <button
            type="button"
            className="document-upload-btn"
            onClick={() => handleNavigation('upload')}
          >
            <Upload size={18} />
            Upload Document
          </button>
        </div>
      ) : (
        <>
          <div className="library-tools">
            <label className="search-demo">
              <Search size={18} />

              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title or file name"
                aria-label="Search documents"
              />
            </label>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>

              {categories.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
                        <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort documents"
            >
              <option value="default">Default order</option>
              <option value="name">Name (A to Z)</option>
              <option value="expiry">Expiry date (soonest first)</option>
            </select>
          </div>

          {visibleDocuments.length === 0 && (
            <p>No documents match. Try another search or category.</p>
          )}

          <div className="documents-list">
            {visibleDocuments.map((document) => (
              <div
                className="document-item"
                key={document.id}
              >
                <FileType name={document.original_filename} />

                <div className="document-item-info">
                  <h3>{document.title}</h3>

                  <p>
                    {categories.find(
                      (item) => item.value === document.category
                    )?.label || 'Other Documents'}
                  </p>

                  {document.expiry_date && (
                    <small>
                      Expiry Date:{' '}
                      {new Date(document.expiry_date).toLocaleDateString('en-IN')}
                    </small>
                  )}

                  <small>
                    {document.original_filename}
                    {document.visibility &&
                      (document.visibility === 'shared'
                        ? ' (Shared with family)'
                        : ' (Private)')}
                  </small>
                </div>

                <div className="document-item-actions">
                  <button
                    type="button"
                    onClick={() => handleView(document)}
                    title="View document"
                  >
                    <Eye size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => openReplaceForm(document)}
                    title="Replace document"
                  >
                    <Upload size={18} />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownload(document)}
                    title="Download document"
                  >
                    <Download size={18} />
                  </button>

                  {/* External Share */}
<button
  type="button"
  onClick={() => handleShare(document)}
  title="Share document externally"
>
  <Share2 size={18} />
</button>

{/* Share with Family */}
<button
  type="button"
  onClick={() => handleOpenShareModal(document)}
  title="Share with family members"
>
  <Users size={18} />
</button>

                  <button
                    type="button"
                    onClick={() => handleDelete(document.id)}
                    title="Delete document"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );

  const renderOverview = () => (
    <>
      <section className="welcome-section">
        <div>
          <h1>{user.first_name || user.username}’s family vault</h1>

          <p>
            Documents on file: {documents.length}. Shared with you:{' '}
            {sharedDocuments.length}. Families: {families.length}.
          </p>

          <button
            type="button"
            className="btn btn-light"
            onClick={() => handleNavigation('upload')}
          >
            <Upload size={18} />
            File a new document
          </button>
        </div>

        <ShieldCheck size={110} strokeWidth={1} />
      </section>

      {(pendingInvitations.length > 0 || unreadCount > 0) && (
        <button
          type="button"
          className="attention"
          onClick={() => !notificationOpen && handleNotificationToggle()}
        >
          <span>
            Invitations waiting: {pendingInvitations.length}.
            Unread notifications: {unreadCount}.
          </span>

          <b>Review</b>
        </button>
      )}

      <h2 className="vault-title">Your folders</h2>

      <ul className="shelf">
        {categories.map((cat) => {
          const Icon = folderIcons[cat.value];

          const count = documents.filter(
            (item) => item.category === cat.value
          ).length;

          return (
            <li key={cat.value}>
              <button
                type="button"
                className={count ? 'folder filled' : 'folder'}
                onClick={() => openCategory(cat.value)}
              >
                <Icon size={24} />
                <strong>{cat.label}</strong>
                <small>{count ? `Files: ${count}` : 'Empty'}</small>
              </button>
            </li>
          );
        })}
      </ul>

      <h2 className="vault-title">Your documents</h2>

      {documents.length === 0 && (
        <p>
          Nothing filed yet. Start with an identity card or a warranty bill.
        </p>
      )}

      <ul className="sheets">
        {documents.slice(0, 4).map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => handleView(item)}
            >
              <FileType name={item.original_filename} />
              <strong>{item.title}</strong>
              <small>{categoryLabel(item.category)}</small>
            </button>
          </li>
        ))}
      </ul>

      <section className="family-band">
        <div>
          <h2>Your family circle</h2>

          <p>
            <Lock size={16} />
             Private documents stay with you. Only the members you select can open a shared one.
          </p>
        </div>

        <div className="family-tags">
          {families.map((family) => (
            <button
              type="button"
              key={family.id}
              onClick={() => handleNavigation('family')}
            >
              <Users size={16} />
              {family.name} ({family.role})
            </button>
          ))}

          <button
            type="button"
            onClick={() => handleNavigation('family')}
          >
            Manage family
          </button>
        </div>
      </section>
    </>
  );

  const renderSharedDocuments = () => (
  <>
    {/* Shared with Me */}
    <section className="my-documents-section">
      <div className="document-section-heading">
        <div>
          <h2>Shared with Me</h2>
          <p>Documents your family members have shared with you.</p>
        </div>
        <Users size={28} />
      </div>

      {sharedDocuments.length === 0 ? (
        <div className="dashboard-empty">
          <FolderOpen size={42} />
          <h2>No shared documents yet</h2>
          <p>Documents shared with you will appear here.</p>
        </div>
      ) : (
        <div className="documents-list">
          {sharedDocuments.map((document) => (
            <div className="document-item" key={document.id}>
              <FileType name={document.original_filename} />

              <div className="document-item-info">
                <h3>{document.title}</h3>
                <p>
                  {categories.find(
                    (item) => item.value === document.category
                  )?.label || 'Other Documents'}
                </p>
                <small>{document.original_filename}</small>
                <small>Shared with you</small>
              </div>

              <div className="document-item-actions">
                <button type="button" onClick={() => handleView(document)}>
                  <Eye size={18} />
                </button>
                <button type="button" onClick={() => handleDownload(document)}>
                  <Download size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>

    {/* Shared by Me */}
    <section className="my-documents-section">
      <div className="document-section-heading">
        <div>
          <h2>Shared by Me</h2>
          <p>Documents you have shared with family members.</p>
        </div>
        <Users size={28} />
      </div>

      {sharedByMeLoading ? (
        <p>Loading shared documents...</p>
      ) : documentsSharedByMe.length === 0 ? (
        <div className="dashboard-empty">
          <FolderOpen size={42} />
          <h2>You haven't shared any documents yet</h2>
          <p>Your shared documents will appear here.</p>
        </div>
      ) : (
        <div className="documents-list">
          {documentsSharedByMe.map((document) => (
            <div className="document-item" key={document.id}>
              <FileType name={document.original_filename} />

              <div className="document-item-info">
                <h3>{document.title}</h3>
                <small>{document.original_filename}</small>

                <p>Shared with:</p>

                {document.shared_with.map((person) => (
  <div className="shared-person-item" key={person.user_id}>
    <div>
      <small>
        {person.name} ({person.email}) — {person.family_name}
      </small>
    </div>

    <button
      type="button"
      className="revoke-access-btn"
      onClick={() =>
        handleRevokeAccess(
          document.id,
          person.user_id,
          person.name
        )
      }
    >
      Revoke Access
    </button>
  </div>
))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  </>
);

  const renderFamilyManagement = () => (
    <section className="my-documents-section">
      <div className="document-section-heading">
        <div>
          <h2>Family Management</h2>
          <p>Create your family and invite members to join.</p>
        </div>

        <Users size={28} />
      </div>

      {/* Create Family */}
      <div className="document-upload-section">
        <h3>Create a Family</h3>
        <p>Create a family to share selected documents securely.</p>

        <form
          onSubmit={handleCreateFamily}
          className="document-upload-form"
        >
          <div className="document-form-group">
            <label>Family Name</label>

            <input
              type="text"
              placeholder="Example: Nelluri Family"
              value={familyName}
              onChange={(e) => setFamilyName(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="document-upload-btn"
            disabled={familyActionLoading}
          >
            {familyActionLoading ? 'Please wait...' : 'Create Family'}
          </button>
        </form>
      </div>

      {/* Invite Family Member */}
      <div className="document-upload-section">
        <h3>Invite a Family Member</h3>
        <p>Send an invitation to someone with an EasyDocs account.</p>

        <form
          onSubmit={handleInviteMember}
          className="document-upload-form"
        >
          <div className="document-form-group">
            <label>Select Family</label>

            <select
              value={managementFamilyId}
              onChange={handleManagementFamilyChange}
              required
            >
              <option value="">Choose a family</option>

              {families.map((family) => (
                <option key={family.id} value={family.id}>
                  {family.name}
                </option>
              ))}
            </select>
          </div>

          <div className="document-form-group">
            <label>Member Email Address</label>

            <input
              type="email"
              placeholder="Enter registered email address"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="document-upload-btn"
            disabled={familyActionLoading || !families.length}
          >
            {familyActionLoading ? 'Please wait...' : 'Send Invitation'}
          </button>
        </form>
      </div>

      {/* Existing Families */}
      <div className="document-upload-section">
        <h3>Your Families</h3>

        {loadingFamilies ? (
          <p>Loading families...</p>
        ) : families.length === 0 ? (
          <p>You haven't created or joined any families yet.</p>
        ) : (
          <div className="documents-list">
            {families.map((family) => (
              <div className="document-item" key={family.id}>
                <div className="document-item-icon">
                  <Users size={25} />
                </div>

                <div className="document-item-info">
  <h3>{family.name}</h3>
  <small>Role: {family.role}</small>

  {family.role !== 'OWNER' && (
    <button
      type="button"
      className="leave-family-btn"
      onClick={() => handleLeaveFamily(family.id, family.name)}
    >
      Leave Family
    </button>
  )}
</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PENDING DOCUMENT REQUESTS */}
<div className="document-upload-section">
  <h3>Pending Document Requests</h3>
  <p>Review document requests sent by your family members.</p>

  {receivedRequests.filter(
    (request) => request.status === 'PENDING'
  ).length === 0 ? (
    <p>No pending document requests.</p>
  ) : (
    <div className="documents-list">
      {receivedRequests
        .filter((request) => request.status === 'PENDING')
        .map((request) => (
          <div
            className="document-item document-request-card"
            key={request.id}
          >
            <FileText size={28} />

            <div className="document-item-info document-request-info">
              <h3>{request.document_name}</h3>
              <p>Requested by: {request.requester_name}</p>
              {request.message && <small>{request.message}</small>}
            </div>

            <div className="document-request-actions">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) =>
                  setRequestFiles((prev) => ({
                    ...prev,
                    [request.id]: e.target.files[0] || null,
                  }))
                }
              />

              <button
                type="button"
                className="request-action-button"
                disabled={requestActionLoading === request.id}
                onClick={() => handleSubmitRequestedDocument(request.id)}
              >
                {requestActionLoading === request.id
                  ? 'Uploading...'
                  : 'Upload'}
              </button>

              <button
                type="button"
                className="request-reject-button"
                disabled={requestActionLoading === request.id}
                onClick={() => handleRejectDocumentRequest(request.id)}
              >
                Reject
              </button>
            </div>
          </div>
        ))}
    </div>
  )}
</div>

      {/* Family Members */}
      {managementFamilyId && (
        <div className="document-upload-section">
          <h3>Family Members</h3>
          {families.find(
  (family) => String(family.id) === managementFamilyId
)?.role === 'OWNER' && (
  <div className="document-form-group">
    <label>Transfer Ownership To</label>

    <select
      value={newFamilyOwnerId}
      onChange={(e) => setNewFamilyOwnerId(e.target.value)}
    >
      <option value="">Select a family member</option>

      {managementMembers
        .filter((member) => member.role !== 'OWNER')
        .map((member) => (
          <option key={member.id} value={member.id}>
            {member.first_name || member.username} ({member.email})
          </option>
        ))}
    </select>

    <button
      type="button"
      className="document-upload-btn"
      disabled={!newFamilyOwnerId || familyActionLoading}
      onClick={() =>
        handleTransferOwnership(
          managementFamilyId,
          families.find(
            (family) => String(family.id) === managementFamilyId
          )?.name,
          newFamilyOwnerId
        )
      }
    >
      Transfer Ownership
    </button>
  </div>
)}

          {managementMembers.length === 0 ? (
            <p>No family members found.</p>
          ) : (
            <div className="documents-list">
              {managementMembers.map((member) => (
                <div className="document-item" key={member.id}>
                  <div className="document-item-icon">
                    <Users size={25} />
                  </div>

                  <div className="document-item-info">
                    <h3>
                      {member.first_name || member.username}
                    </h3>

                    <small>{member.email}</small>
                    <small>Role: {member.role}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );

  const renderExpiryReminders = () => {
    const expiryNotifications = notifications.filter(
      (notification) =>
        notification.notification_type === 'DOCUMENT_EXPIRY'
    );

    return (
      <section className="my-documents-section">
        <div className="document-section-heading">
          <div>
            <h2>Expiry Reminders</h2>

            <p>
              Stay informed about documents that are approaching
              their expiry dates.
            </p>
          </div>

          <Clock size={28} />
        </div>

        {expiryNotifications.length === 0 ? (
          <div className="dashboard-empty">
            <Bell size={42} />

            <h2>No expiry reminders</h2>

            <p>
              Reminders for your documents will appear here
              when their expiry dates approach.
            </p>
          </div>
        ) : (
          <div className="documents-list">
            {expiryNotifications.map((notification) => (
              <div
                className="document-item"
                key={notification.id}
                onClick={() =>
                  !notification.is_read &&
                  handleMarkNotificationRead(notification.id)
                }
              >
                <div className="document-item-icon">
                  <Clock size={25} />
                </div>

                <div className="document-item-info">
                  <h3>{notification.message}</h3>

                  <small>
                    {new Date(
                      notification.created_at
                    ).toLocaleString('en-IN')}
                  </small>

                  <small>
                    {notification.is_read ? 'Read' : 'Unread'}
                  </small>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    );
  };

  const handleSaveSettings = async () => {
  try {
    setSettingsSaving(true);
    setSettingsMessage('');

    await updateUserSettings({
      reminder_interval: reminderInterval,
      reminder_channel: reminderChannel,
    });

    setSettingsMessage('Settings saved successfully!');
  } catch (err) {
    setSettingsMessage(err.message || 'Failed to save settings.');
  } finally {
    setSettingsSaving(false);
  }
};

const handleEditProfile = () => {
  setProfileForm({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    mobile_number: user?.mobile_number || '',
  });

  setProfileMessage('');
  setIsEditingProfile(true);
};

const handleChangePassword = async () => {
  try {
    setPasswordSaving(true);
    setPasswordMessage('');

    await changePassword(passwordForm);

    setPasswordForm({
      current_password: '',
      new_password: '',
      confirm_password: '',
    });

    setShowPasswordForm(false);
    setPasswordMessage('Password changed successfully!');
  } catch (err) {
    setPasswordMessage(err.message || 'Failed to change password.');
  } finally {
    setPasswordSaving(false);
  }
};

const handleSaveProfile = async () => {
  try {
    setProfileSaving(true);
    setProfileMessage('');

    const response = await updateMyProfile(profileForm);

    setUser(response.user);
    setIsEditingProfile(false);
    setProfileMessage('Profile updated successfully!');
  } catch (err) {
    setProfileMessage(err.message || 'Failed to update profile.');
  } finally {
    setProfileSaving(false);
  }
};

  const renderSettings = () => {
  const totalStorage = documents.reduce(
    (total, doc) => total + (doc.file_size || 0),
    0
  );

  const recycleStorage = recycleDocuments.reduce(
    (total, doc) => total + (doc.file_size || 0),
    0
  );

  const formatStorage = (bytes) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const details = [
    ['Name', [user?.first_name, user?.last_name].filter(Boolean).join(' ')],
    ['Username', user?.username],
    ['Email', user?.email],
    ['Mobile number', user?.mobile_number],
  ].filter(([, value]) => value);

  return (
    <section className="my-documents-section settings-section">
      <h2>Settings</h2>

      <details className="settings-card" open>
  <summary>Account Information</summary>

  {!isEditingProfile ? (
    <>
      <dl>
        {details.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <button type="button" onClick={handleEditProfile}>
        Edit Profile
      </button>
    </>
  ) : (
    <div className="profile-edit-form">
      <label>First Name</label>
      <input
        type="text"
        value={profileForm.first_name}
        onChange={(e) =>
          setProfileForm({ ...profileForm, first_name: e.target.value })
        }
      />

      <label>Last Name</label>
      <input
        type="text"
        value={profileForm.last_name}
        onChange={(e) =>
          setProfileForm({ ...profileForm, last_name: e.target.value })
        }
      />

      <label>Email</label>
      <input
        type="email"
        value={profileForm.email}
        onChange={(e) =>
          setProfileForm({ ...profileForm, email: e.target.value })
        }
      />

      <label>Mobile Number</label>
      <input
        type="tel"
        value={profileForm.mobile_number}
        onChange={(e) =>
          setProfileForm({ ...profileForm, mobile_number: e.target.value })
        }
      />

      <button
        type="button"
        onClick={handleSaveProfile}
        disabled={profileSaving}
      >
        {profileSaving ? 'Saving...' : 'Save Profile'}
      </button>

      <button
        type="button"
        onClick={() => setIsEditingProfile(false)}
      >
        Cancel
      </button>
    </div>
  )}

  {profileMessage && (
    <p className="settings-message">{profileMessage}</p>
  )}
</details>

      <details className="settings-card">
        <summary>Reminder Preferences</summary>
        <label>Reminder interval</label>
        <select
          value={reminderInterval}
          onChange={(e) => setReminderInterval(e.target.value)}
        >
          <option value="7">7 days before expiry</option>
          <option value="30">30 days before expiry</option>
          <option value="60">60 days before expiry</option>
        </select>

        <label>Notification method</label>
        <select
          value={reminderChannel}
          onChange={(e) => setReminderChannel(e.target.value)}
        >
          <option value="in-app">In-app notifications</option>
          <option value="email">Email notifications</option>
          <option value="both">Both</option>
        </select>

        <button
  type="button"
  onClick={handleSaveSettings}
  disabled={settingsSaving}
>
  {settingsSaving ? 'Saving...' : 'Save Preferences'}
</button>

{settingsMessage && (
  <p className="settings-message">{settingsMessage}</p>
)}
      </details>

      <details className="settings-card">
        <summary>Storage Overview</summary>
        <p>Active documents: {documents.length}</p>
        <p>Storage used: {formatStorage(totalStorage)}</p>
        <p>Recycle Bin documents: {recycleDocuments.length}</p>
        <p>Recycle Bin storage: {formatStorage(recycleStorage)}</p>
      </details>

      <details className="settings-card">
  <summary>Security</summary>

  <label>Automatic logout after inactivity</label>
  <select
    value={autoLogoutMinutes}
    onChange={(e) => setAutoLogoutMinutes(e.target.value)}
  >
    <option value="15">15 minutes</option>
    <option value="30">30 minutes</option>
    <option value="60">60 minutes</option>
  </select>

  <div className="password-section">
    <h3>Change Password</h3>

    {!showPasswordForm ? (
      <button
        type="button"
        onClick={() => {
          setPasswordMessage('');
          setShowPasswordForm(true);
        }}
      >
        Change Password
      </button>
    ) : (
      <div className="profile-edit-form">
        <label>Current Password</label>
        <input
          type="password"
          value={passwordForm.current_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              current_password: e.target.value,
            })
          }
        />

        <label>New Password</label>
        <input
          type="password"
          value={passwordForm.new_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              new_password: e.target.value,
            })
          }
        />

        <label>Confirm New Password</label>
        <input
          type="password"
          value={passwordForm.confirm_password}
          onChange={(e) =>
            setPasswordForm({
              ...passwordForm,
              confirm_password: e.target.value,
            })
          }
        />

        <button
          type="button"
          onClick={handleChangePassword}
          disabled={passwordSaving}
        >
          {passwordSaving ? 'Updating...' : 'Update Password'}
        </button>

        <button
          type="button"
          onClick={() => {
            setShowPasswordForm(false);
            setPasswordForm({
              current_password: '',
              new_password: '',
              confirm_password: '',
            });
            setPasswordMessage('');
          }}
        >
          Cancel
        </button>
      </div>
    )}

    {passwordMessage && (
      <p className="settings-message">{passwordMessage}</p>
    )}
  </div>

  <p>Two-step verification and recent login activity are not available yet.</p>
</details>
    </section>
  );
};

    if (loading) {
    return (
      <div className="easy-loader" role="status">
        <div className="easy-loader-mark">
          <svg viewBox="0 0 64 64" aria-hidden="true">
            <rect width="64" height="64" rx="16" fill="#185844" />
            <path d="M18 12h20l10 10v30H18z" fill="#F2EBDD" />
            <path d="M38 12v10h10z" fill="#B08A4F" />
            <path
              d="M25 37l6 6 11-12"
              fill="none"
              stroke="#102F27"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h1>
          <span>Easy</span>Docs
        </h1>
        <p>All Your Documents. One Easy Place.</p>
        <div className="easy-loader-bar" />
        <small>Opening your vault...</small>
      </div>
    );
  }

  if (!user) return <div className="dashboard-loading">{error}</div>;

  const activeNavigation = navigationItems.find(
    (item) => item.id === activeSection
  );

  return (
    <div className="dashboard-layout">
      {sidebarOpen && (
        <button
          type="button"
          className="dashboard-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`dashboard-sidebar ${
          sidebarOpen ? 'sidebar-open' : ''
        }`}
      >
        <div className="dashboard-brand">
          <h2>
            <span>Easy</span>Docs
          </h2>

          <small>All Your Documents. One Easy Place.</small>
        </div>

        <div className="dashboard-sidebar-label">
          WORKSPACE
        </div>

        <nav className="dashboard-nav">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                type="button"
                key={item.id}
                className={`dashboard-nav-button ${
                  activeSection === item.id ? 'active' : ''
                }`}
                onClick={() => handleNavigation(item.id)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-user-info">
            <div className="dashboard-user-avatar">
              {(user.first_name || user.username || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <div>
              <strong>
                {user.first_name || user.username}
              </strong>

              <small>{user.email}</small>
            </div>
          </div>

          <button
            type="button"
            className="dashboard-logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <main className={`dashboard-main ${theme === 'dark' ? 'dark' : ''}`}>
        <header className="dashboard-topbar">
          <button
            type="button"
            className="dashboard-menu-button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={23} />
          </button>

          <div>
            <p>EasyDocs Workspace</p>

            <h1>
              {activeNavigation?.label || 'Dashboard'}
            </h1>
          </div>

          <div className="dashboard-topbar-actions">

            <button
  type="button"
  className="dashboard-notification-button"
  onClick={handleRefresh}
  disabled={refreshing}
  aria-label="Refresh current page"
  title="Refresh"
>
  <RefreshCw
    size={20}
    className={refreshing ? 'spin-icon' : ''}
  />
</button>

            <button
              type="button"
              className="dashboard-notification-button"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark'
                  ? 'Switch to light theme'
                  : 'Switch to dark theme'
              }
              title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
            >
              {theme === 'dark' ? (
                <Sun size={20} />
              ) : (
                <Moon size={20} />
              )}
            </button>

            {/* Notification Bell */}
            <div className="dashboard-notification-wrapper">
              <button
                type="button"
                className="dashboard-notification-button"
                onClick={handleNotificationToggle}
                aria-label="Notifications"
                aria-expanded={notificationOpen}
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="dashboard-notification-count">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {notificationOpen && (
                <div className="dashboard-notification-dropdown">
                  <div className="dashboard-notification-header">
                    <h3>Notifications</h3>
                    <span>{unreadCount} unread</span>
                  </div>

                  {notificationLoading ? (
                    <div className="dashboard-notification-empty">
                      <Loader2 size={22} className="spin-icon" />
                      <p>Loading notifications...</p>
                    </div>
                  ) : notifications.length === 0 &&
                    pendingInvitations.length === 0 ? (
                    <div className="dashboard-notification-empty">
                      <Bell size={28} />
                      <p>No notifications yet</p>
                    </div>
                  ) : (
                    <div className="dashboard-notification-list">
                      {/* Pending Family Invitations */}
                      {pendingInvitations.map((invitation) => (
                        <div
                          className="dashboard-notification-item"
                          key={`invitation-${invitation.id}`}
                        >
                          <div className="dashboard-notification-item-content">
                            <strong>Family Invitation</strong>

                            <p>
                              {invitation.invited_by} invited you to join{' '}
                              {invitation.family_name}.
                            </p>
                          </div>

                          <div className="dashboard-invitation-actions">
                            <button
                              type="button"
                              onClick={() =>
                                handleAcceptInvitation(invitation.id)
                              }
                              disabled={
                                invitationActionLoading === invitation.id
                              }
                            >
                              {invitationActionLoading === invitation.id
                                ? 'Please wait...'
                                : 'Accept'}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                handleDeclineInvitation(invitation.id)
                              }
                              disabled={
                                invitationActionLoading === invitation.id
                              }
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Other Notifications */}
                      {notifications
                        .filter(
                          (notification) =>
                            notification.notification_type !== 'FAMILY_INVITATION'
                        )
                        .map((notification) => (
                          <div
                            className={`dashboard-notification-item ${
                              !notification.is_read ? 'unread' : ''
                            }`}
                            key={notification.id}
                            onClick={() =>
                              !notification.is_read &&
                              handleMarkNotificationRead(notification.id)
                            }
                          >
                            <div className="dashboard-notification-item-content">
                              <p>{notification.message}</p>

                              <small>
                                {new Date(
                                  notification.created_at
                                ).toLocaleString()}
                              </small>
                            </div>

                            {!notification.is_read && (
                              <span className="dashboard-unread-dot"></span>
                            )}
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Secure Vault */}
            <div className="dashboard-topbar-user">
              <ShieldCheck size={22} />
              <span>Secure Vault</span>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {error && (
            <div className="document-error">
              {error}
            </div>
          )}

          {success && (
            <div className="document-success">
              {success}
            </div>
          )}

          {activeSection === 'overview' && renderOverview()}

          {activeSection === 'documents' && renderDocuments()}

          {activeSection === 'upload' && renderUploadForm()}

          {activeSection === 'shared' && renderSharedDocuments()}

          {activeSection === 'family' && renderFamilyManagement()}

          {activeSection === 'requests' && renderDocumentRequests()}

          {activeSection === 'reminders' && renderExpiryReminders()}

          {activeSection === 'recycle' && renderRecycleBin()}

          {activeSection === 'settings' && renderSettings()}
        </div>
      </main>

      
{/* Replace Document Modal */}
{replacingDocument && (
  <div className="replace-modal-overlay">
    <div className="replace-modal">

      <div className="replace-modal-header">
        <div>
          <h2>Replace Document</h2>
          <p>Update your existing document securely.</p>
        </div>

        <button
          type="button"
          className="replace-close-btn"
          onClick={() => {
            setReplacingDocument(null);
            setReplacementFile(null);
            setReplacementExpiryDate('');
          }}
          aria-label="Close replacement form"
        >
          <X size={20} />
        </button>
      </div>

      <div className="replace-current-file">
        <div className="replace-current-file-icon">
          <FileText size={23} />
        </div>
        <div>
          <small>Current document</small>
          <strong>{replacingDocument.title}</strong>
        </div>
      </div>

      <form onSubmit={handleReplaceDocument}>

        <label className="replace-upload-label">
          Upload new document
        </label>

        <label className="replace-file-drop">
          <CloudUpload size={36} />

          <strong>
            {replacementFile
              ? replacementFile.name
              : 'Choose a new file'}
          </strong>

          <small>PDF, JPG or PNG · Maximum 4 MB</small>

          <span className="replace-browse-text">
            Browse files
          </span>

          <input
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(e) =>
              setReplacementFile(e.target.files[0] || null)
            }
            required
          />
        </label>

        <div className="replace-date-group">
          <label className="replace-date-label">
            New expiry date (optional)
          </label>

          <input
            type="date"
            value={replacementExpiryDate}
            onChange={(e) =>
              setReplacementExpiryDate(e.target.value)
            }
          />
        </div>

        <div className="replace-info-note">
          Your existing document title, category and sharing
          permissions will remain unchanged. The previous file
          will be permanently deleted.
        </div>

        {/* popup error */}
        {error && <div className="document-error">{error}</div>}

        <div className="replace-modal-actions">
          <button
            type="button"
            className="replace-cancel-btn"
            onClick={() => {
              setReplacingDocument(null);
              setReplacementFile(null);
              setReplacementExpiryDate('');
            }}
            disabled={replacing}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="replace-submit-btn"
            disabled={replacing || !replacementFile}
          >
            {replacing ? 'Replacing...' : 'Replace Document'}
          </button>
        </div>

      </form>
    </div>
  </div>
)}

{/* Share Existing Document with Family Modal */}
{sharingDocument && (
  <div className="replace-modal-overlay">
    <div className="replace-modal">

      <div className="replace-modal-header">
        <div>
          <h2>Share with Family</h2>
          <p>Give selected family members access to this document.</p>
        </div>

        <button
          type="button"
          className="replace-close-btn"
          onClick={() => setSharingDocument(null)}
          aria-label="Close sharing form"
        >
          <X size={20} />
        </button>
      </div>

      <div className="replace-current-file">
        <div className="replace-current-file-icon">
          <FileText size={23} />
        </div>
        <div>
          <small>Selected document</small>
          <strong>{sharingDocument.title}</strong>
        </div>
      </div>

      <div className="replace-date-group">
        <label className="replace-date-label">
          Select Family
        </label>

        <select
          value={shareFamilyId}
          onChange={(e) => handleShareFamilyChange(e.target.value)}
        >
          <option value="">Choose a family</option>
          {families.map((family) => (
            <option key={family.id} value={family.id}>
              {family.name}
            </option>
          ))}
        </select>
      </div>

      {shareFamilyId && (
        <div className="share-member-selection">
          <label className="replace-date-label">
            Select Family Members
          </label>

          {shareLoading ? (
            <p>Loading family members...</p>
          ) : !shareFamilyMembers.some((m) => m.id !== user.id) ? (
            <p>No family members found.</p>
          ) : (
            shareFamilyMembers.filter((m) => m.id !== user.id).map((member) => (
              <label
                key={member.id}
                className="share-member-option"
              >
                <input
                  type="checkbox"
                  checked={shareSelectedMembers.includes(member.id)}
                  onChange={() =>
                    handleShareMemberSelection(member.id)
                  }
                />

                <span>
                  {[member.first_name, member.last_name].filter(Boolean).join(' ') ||
    member.username ||
    member.email}
                </span>
              </label>
            ))
          )}
        </div>
      )}

      <div className="replace-info-note">
        The existing document will be shared. It will not be uploaded again.
      </div>

      {/* popup error */}
      {error && <div className="document-error">{error}</div>}

      <div className="replace-modal-actions">
        <button
          type="button"
          className="replace-cancel-btn"
          onClick={() => setSharingDocument(null)}
          disabled={shareSubmitting}
        >
          Cancel
        </button>

        <button
          type="button"
          className="replace-submit-btn"
          onClick={handleShareExistingDocument}
          disabled={
            shareSubmitting ||
            shareLoading ||
            !shareFamilyId ||
            shareSelectedMembers.length === 0
          }
        >
          {shareSubmitting ? 'Sharing...' : 'Share Document'}
        </button>
      </div>

    </div>
  </div>
)}


      {/* Document Preview Modal */}
      {previewUrl && (
        <div className="document-preview-overlay">
          <div className="document-preview-modal">
            <div className="document-preview-header">
              <h2>{previewTitle}</h2>

              <button
                type="button"
                onClick={closePreview}
                aria-label="Close preview"
              >
                <X size={22} />
              </button>
            </div>

            <div className="document-preview-content">
              {previewType === 'application/pdf' ? (
                <iframe
                  src={previewUrl}
                  title={previewTitle}
                  className="document-preview-frame"
                />
              ) : previewType.startsWith('image/') ? (
                <img
                  src={previewUrl}
                  alt={previewTitle}
                  className="document-preview-image"
                />
              ) : (
                <p>
                  Preview is not supported for this file type.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}