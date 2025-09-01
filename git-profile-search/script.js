// DOM Elements
const darkModeToggle = document.getElementById('darkModeToggle');
const searchForm = document.getElementById('searchForm');
const usernameInput = document.getElementById('usernameInput');
const searchButton = document.querySelector('.search-button');
const loadingSpinner = document.getElementById('loadingSpinner');
const buttonText = document.querySelector('.button-text');
const profileCard = document.getElementById('profileCard');
const errorMessage = document.getElementById('errorMessage');
const errorText = document.getElementById('errorText');

// Profile elements
const userAvatar = document.getElementById('userAvatar');
const userName = document.getElementById('userName');
const userUsername = document.getElementById('userUsername');
const userBio = document.getElementById('userBio');
const repoCount = document.getElementById('repoCount');
const followerCount = document.getElementById('followerCount');
const followingCount = document.getElementById('followingCount');
const userLocation = document.getElementById('userLocation');
const locationDetail = document.getElementById('locationDetail');
const userJoinDate = document.getElementById('userJoinDate');
const githubButton = document.getElementById('githubButton');

// Theme Management
function initializeTheme() {
  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = savedTheme || (prefersDark ? 'dark' : 'light');
  
  document.documentElement.setAttribute('data-theme', theme);
  updateThemeToggle(theme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute('data-theme');
  const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
  
  document.documentElement.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme);
  updateThemeToggle(newTheme);
}

function updateThemeToggle(theme) {
  const toggleIcon = document.querySelector('.toggle-icon');
  toggleIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
  toggleIcon.style.transform = 'rotate(180deg)';
  setTimeout(() => {
    toggleIcon.style.transform = 'rotate(0deg)';
  }, 150);
}

// API Functions
async function fetchGitHubUser(username) {
  try {
    const response = await fetch(`https://api.github.com/users/${username}`);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error('User not found');
      } else if (response.status === 403) {
        throw new Error('API rate limit exceeded. Please try again later.');
      } else {
        throw new Error('Failed to fetch user data');
      }
    }
    
    return await response.json();
  } catch (error) {
    if (error.name === 'TypeError') {
      throw new Error('Network error. Please check your internet connection.');
    }
    throw error;
  }
}

// UI Functions
function showLoading() {
  searchButton.classList.add('loading');
  searchButton.disabled = true;
}

function hideLoading() {
  searchButton.classList.remove('loading');
  searchButton.disabled = false;
}

function hideProfileCard() {
  profileCard.classList.remove('show');
  setTimeout(() => {
    profileCard.style.display = 'none';
  }, 300);
}

function showProfileCard() {
  profileCard.style.display = 'block';
  setTimeout(() => {
    profileCard.classList.add('show');
  }, 10);
}

function hideError() {
  errorMessage.classList.remove('show');
  setTimeout(() => {
    errorMessage.style.display = 'none';
  }, 300);
}

function showError(message) {
  hideProfileCard();
  errorText.textContent = message;
  errorMessage.style.display = 'flex';
  setTimeout(() => {
    errorMessage.classList.add('show');
  }, 10);
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  };
  return date.toLocaleDateString('en-US', options);
}

function formatNumber(num) {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k';
  }
  return num.toString();
}

function displayUserProfile(userData) {
  // Set avatar
  userAvatar.src = userData.avatar_url;
  userAvatar.alt = `${userData.login}'s avatar`;
  
  // Set user names
  userName.textContent = userData.name || userData.login;
  userUsername.textContent = `@${userData.login}`;
  
  // Set bio
  if (userData.bio) {
    userBio.textContent = userData.bio;
    userBio.style.display = 'block';
  } else {
    userBio.style.display = 'none';
  }
  
  // Set stats
  repoCount.textContent = formatNumber(userData.public_repos);
  followerCount.textContent = formatNumber(userData.followers);
  followingCount.textContent = formatNumber(userData.following);
  
  // Set location
  if (userData.location) {
    userLocation.textContent = userData.location;
    locationDetail.classList.remove('hidden');
  } else {
    locationDetail.classList.add('hidden');
  }
  
  // Set join date
  userJoinDate.textContent = `Joined ${formatDate(userData.created_at)}`;
  
  // Set GitHub button link
  githubButton.href = userData.html_url;
  
  // Hide error and show profile
  hideError();
  showProfileCard();
}

// Search Function
async function searchUser(username) {
  if (!username.trim()) {
    showError('⚠️ Please enter a username.');
    return;
  }
  
  // Validate username format (basic GitHub username rules)
  const usernameRegex = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;
  if (!usernameRegex.test(username)) {
    showError('⚠️ Please enter a valid GitHub username.');
    return;
  }
  
  showLoading();
  hideError();
  hideProfileCard();
  
  try {
    const userData = await fetchGitHubUser(username);
    displayUserProfile(userData);
  } catch (error) {
    showError(`❌ ${error.message}`);
  } finally {
    hideLoading();
  }
}

// Event Listeners
darkModeToggle.addEventListener('click', toggleTheme);

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const username = usernameInput.value.trim();
  searchUser(username);
});

// Enhanced input handling
usernameInput.addEventListener('input', (e) => {
  // Remove any error when user starts typing
  if (errorMessage.classList.contains('show')) {
    hideError();
  }
  
  // Basic input sanitization
  e.target.value = e.target.value.replace(/[^a-zA-Z0-9\-]/g, '');
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  // Focus search input with Ctrl/Cmd + K
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
    e.preventDefault();
    usernameInput.focus();
  }
  
  // Clear search with Escape
  if (e.key === 'Escape') {
    usernameInput.value = '';
    hideProfileCard();
    hideError();
    usernameInput.focus();
  }
});

// Handle system theme changes
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
  if (!localStorage.getItem('theme')) {
    const theme = e.matches ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    updateThemeToggle(theme);
  }
});

// Auto-focus search input on page load
window.addEventListener('load', () => {
  usernameInput.focus();
});

// Initialize theme on page load
initializeTheme();

// Example users for quick testing (you can remove this in production)
const exampleUsers = ['octocat', 'torvalds', 'gaearon', 'sindresorhus', 'addyosmani'];

// Add placeholder suggestions (optional enhancement)
usernameInput.addEventListener('focus', () => {
  if (!usernameInput.value) {
    const randomUser = exampleUsers[Math.floor(Math.random() * exampleUsers.length)];
    usernameInput.placeholder = `Try: ${randomUser}`;
  }
});

usernameInput.addEventListener('blur', () => {
  usernameInput.placeholder = 'Enter GitHub username...';
});

// Performance optimization: debounce API calls if user types quickly
let searchTimeout;
function debounceSearch(username) {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    if (username.length > 2) { // Only search if username is longer than 2 characters
      searchUser(username);
    }
  }, 500);
}

// Optional: Auto-search as user types (uncomment to enable)
// usernameInput.addEventListener('input', (e) => {
//   const username = e.target.value.trim();
//   if (username.length > 2) {
//     debounceSearch(username);
//   } else {
//     hideProfileCard();
//     hideError();
//   }
// });