// Leaderboard data
let leaderboardData = [
    { name: "sara", time: 187, avatar: "rocket", avatarType: "icon" },
    { name: "Sam", time: 203, avatar: "gamepad", avatarType: "icon" },
    { name: "Jordan", time: 218, avatar: "cat", avatarType: "icon" },
    { name: "Taylor", time: 234, avatar: "dog", avatarType: "icon" },
    { name: "Casey", time: 256, avatar: "sun", avatarType: "icon" }
];

// JSONBin.io configuration
const JSONBIN_BIN_ID = 'YOUR_BIN_ID_HERE'; // جایگزین کنید با ID واقعی
const JSONBIN_API_KEY = '$2a$10$YOUR_API_KEY_HERE'; // جایگزین کنید با API Key واقعی
const JSONBIN_URL = `https://api.jsonbin.io/v3/b/${JSONBIN_BIN_ID}`;

// Save leaderboard data to online storage
async function saveLeaderboardData() {
    try {
        const response = await fetch(JSONBIN_URL, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': JSONBIN_API_KEY,
                'X-Bin-Versioning': false
            },
            body: JSON.stringify(leaderboardData)
        });
        
        if (!response.ok) {
            throw new Error('Failed to save leaderboard data');
        }
        
        // Also save to localStorage as backup
        localStorage.setItem('speedleLeaderboard', JSON.stringify(leaderboardData));
        
    } catch (error) {
        console.error('Error saving leaderboard:', error);
        // Fallback to localStorage
        localStorage.setItem('speedleLeaderboard', JSON.stringify(leaderboardData));
    }
}

// Load leaderboard data from online storage
async function loadLeaderboardData() {
    try {
        const response = await fetch(JSONBIN_URL, {
            headers: {
                'X-Master-Key': JSONBIN_API_KEY
            }
        });
        
        if (response.ok) {
            const data = await response.json();
            leaderboardData = data.record || leaderboardData;
        } else {
            throw new Error('Failed to fetch leaderboard data');
        }
        
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        // Fallback to localStorage
        const savedData = localStorage.getItem('speedleLeaderboard');
        if (savedData) {
            leaderboardData = JSON.parse(savedData);
        }
    }
}

// Listen for storage events to update leaderboard in real-time
window.addEventListener('storage', function(e) {
    if (e.key === 'speedleLeaderboard') {
        leaderboardData = JSON.parse(e.newValue || '[]');
        if (typeof generateLeaderboard === 'function') {
            generateLeaderboard();
        }
    }
});

// Load leaderboard data when the script loads
loadLeaderboardData();
