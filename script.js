// Main application module
const SpeedleApp = (() => {
    // DOM Elements
    const elements = {
        homeScreen: document.getElementById('home-screen'),
        gameScreen: document.getElementById('game-screen'),
        resultsScreen: document.getElementById('results-screen'),
        profileScreen: document.getElementById('profile-screen'),
        settingsScreen: document.getElementById('settings-screen'),
        startButton: document.getElementById('start-button'),
        competitionButton: document.getElementById('competition-button'),
        leaderboardList: document.getElementById('leaderboard-list'),
        navHome: document.getElementById('nav-home'),
        navProfile: document.getElementById('nav-profile'),
        navSettings: document.getElementById('nav-settings'),
        popup: document.getElementById('popup'),
        closePopup: document.getElementById('close-popup'),
        targetsHit: document.getElementById('targets-hit'),
        currentTime: document.getElementById('current-time'),
        reactionGrid: document.getElementById('reaction-grid'),
        resultName: document.getElementById('result-name'),
        resultAvatarIcon: document.getElementById('result-avatar-icon'),
        resultAvatarImg: document.getElementById('result-avatar-img'),
        averageTime: document.getElementById('average-time'),
        fastestTime: document.getElementById('fastest-time'),
        slowestTime: document.getElementById('slowest-time'),
        comparisonUser: document.getElementById('comparison-user'),
        downloadButton: document.getElementById('download-button'),
        profileName: document.getElementById('profile-name'),
        profileAvatarIcon: document.getElementById('profile-avatar-icon'),
        profileAvatarImg: document.getElementById('profile-avatar-img'),
        personalBest: document.getElementById('personal-best'),
        userName: document.getElementById('user-name'),
        avatarOptions: document.querySelectorAll('.avatar-option'),
        saveProfile: document.getElementById('save-profile'),
        soundToggle: document.getElementById('sound-toggle'),
        avatarUpload: document.getElementById('avatar-upload'),
        uploadButton: document.getElementById('upload-button'),
        uploadFilename: document.getElementById('upload-filename')
    };

    // Audio elements
    const audio = {
        click: document.getElementById('click-sound'),
        target: document.getElementById('target-sound'),
        complete: document.getElementById('complete-sound')
    };

    // Game state
    let gameState = {
        currentTarget: 0,
        totalTargets: 6,
        reactionTimes: [],
        gameStartTime: 0,
        currentActiveCell: null,
        gameActive: false,
        user: {
            name: 'Player',
            avatar: 'user',
            avatarType: 'icon',
            avatarImage: '',
            personalBest: 0
        },
        settings: {
            soundEnabled: true
        },
        uploadedAvatar: null
    };

    // Leaderboard data
    let leaderboardData = [];

    // Initialize the app
    function init() {
        setupEventListeners();
        loadUserData();
        loadSettings();
        loadLeaderboardData().then(() => {
            generateLeaderboard();
        });
        generateReactionGrid();
        showScreen('home');
        updateAvatarDisplay();
    }

    // Set up event listeners
    function setupEventListeners() {
        // Navigation
        elements.navHome.addEventListener('click', () => showScreen('home'));
        elements.navProfile.addEventListener('click', () => showScreen('profile'));
        elements.navSettings.addEventListener('click', () => showScreen('settings'));
        
        // Game controls
        elements.startButton.addEventListener('click', startGame);
        elements.competitionButton.addEventListener('click', showComingSoon);
        elements.closePopup.addEventListener('click', hidePopup);
        
        // Profile
        elements.avatarOptions.forEach(option => {
            option.addEventListener('click', () => selectAvatar(option));
        });
        elements.saveProfile.addEventListener('click', saveUserProfile);
        
        // Avatar upload
        elements.uploadButton.addEventListener('click', () => elements.avatarUpload.click());
        elements.avatarUpload.addEventListener('change', handleAvatarUpload);
        
        // Settings
        elements.soundToggle.addEventListener('change', toggleSound);
        
        // Results
        elements.downloadButton.addEventListener('click', downloadResults);
    }

    // Show a specific screen
    function showScreen(screen) {
        // Hide all screens
        elements.homeScreen.style.display = 'none';
        elements.gameScreen.style.display = 'none';
        elements.resultsScreen.style.display = 'none';
        elements.profileScreen.style.display = 'none';
        elements.settingsScreen.style.display = 'none';
        
        // Update navigation
        elements.navHome.classList.remove('active');
        elements.navProfile.classList.remove('active');
        elements.navSettings.classList.remove('active');
        
        // Show the requested screen
        switch(screen) {
            case 'home':
                elements.homeScreen.style.display = 'block';
                elements.navHome.classList.add('active');
                generateLeaderboard(); // Refresh leaderboard when showing home screen
                break;
            case 'game':
                elements.gameScreen.style.display = 'block';
                break;
            case 'results':
                elements.resultsScreen.style.display = 'block';
                break;
            case 'profile':
                elements.profileScreen.style.display = 'block';
                elements.navProfile.classList.add('active');
                break;
            case 'settings':
                elements.settingsScreen.style.display = 'block';
                elements.navSettings.classList.add('active');
                break;
        }
    }

    // Start the game
    function startGame() {
        playSound(audio.click);
        resetGame();
        showScreen('game');
        
        // Start the first target after a short delay
        setTimeout(activateRandomCell, 1000);
    }

    // Reset game state
    function resetGame() {
        gameState.currentTarget = 0;
        gameState.reactionTimes = [];
        gameState.gameActive = true;
        elements.targetsHit.textContent = '0';
        elements.currentTime.textContent = '0';
        
        // Reset grid cells
        const cells = document.querySelectorAll('.grid-cell');
        cells.forEach(cell => {
            cell.classList.remove('active');
        });
    }

    // Generate the reaction grid
    function generateReactionGrid() {
        elements.reactionGrid.innerHTML = '';
        
        for (let i = 0; i < 24; i++) {
            const cell = document.createElement('div');
            cell.className = 'grid-cell';
            cell.dataset.index = i;
            
            cell.addEventListener('click', () => {
                if (cell.classList.contains('active') && gameState.gameActive) {
                    handleCellClick();
                }
            });
            
            elements.reactionGrid.appendChild(cell);
        }
    }

    // Activate a random cell
    function activateRandomCell() {
        if (!gameState.gameActive || gameState.currentTarget >= gameState.totalTargets) return;
        
        // Deactivate current cell if any
        if (gameState.currentActiveCell !== null) {
            gameState.currentActiveCell.classList.remove('active');
        }
        
        // Select a random cell
        const cells = document.querySelectorAll('.grid-cell');
        const randomIndex = Math.floor(Math.random() * cells.length);
        const cell = cells[randomIndex];
        
        // Activate the cell
        cell.classList.add('active');
        gameState.currentActiveCell = cell;
        
        // Record the start time
        gameState.gameStartTime = Date.now();
    }

    // Handle cell click
    function handleCellClick() {
        if (!gameState.gameActive) return;
        
        // Calculate reaction time
        const reactionTime = Date.now() - gameState.gameStartTime;
        gameState.reactionTimes.push(reactionTime);
        
        // Update UI
        gameState.currentTarget++;
        elements.targetsHit.textContent = gameState.currentTarget;
        elements.currentTime.textContent = reactionTime;
        
        // Play sound
        playSound(audio.target);
        
        // Deactivate current cell
        if (gameState.currentActiveCell !== null) {
            gameState.currentActiveCell.classList.remove('active');
            gameState.currentActiveCell = null;
        }
        
        // Check if game is complete
        if (gameState.currentTarget >= gameState.totalTargets) {
            endGame();
        } else {
            // Activate next cell after a random delay
            const delay = Math.random() * 1000 + 500;
            setTimeout(activateRandomCell, delay);
        }
    }

    // End the game
    function endGame() {
        gameState.gameActive = false;
        playSound(audio.complete);
        
        // Calculate stats
        const average = Math.round(gameState.reactionTimes.reduce((a, b) => a + b, 0) / gameState.reactionTimes.length);
        const fastest = Math.min(...gameState.reactionTimes);
        const slowest = Math.max(...gameState.reactionTimes);
        
        // Update personal best if applicable
        if (gameState.user.personalBest === 0 || average < gameState.user.personalBest) {
            gameState.user.personalBest = average;
            saveUserData();
            
            // Add to online leaderboard
            addToLeaderboard(gameState.user.name, average, gameState.user.avatar, gameState.user.avatarType);
        }
        
        // Update results screen
        elements.resultName.textContent = gameState.user.name;
        elements.averageTime.textContent = `${average}ms`;
        elements.fastestTime.textContent = `${fastest}ms`;
        elements.slowestTime.textContent = `${slowest}ms`;
        elements.comparisonUser.textContent = `${average}ms`;
        
        // Update profile screen
        elements.profileName.textContent = gameState.user.name;
        elements.personalBest.textContent = `${gameState.user.personalBest}ms`;
        
        // Update avatar display
        updateAvatarDisplay();
        
        // Generate chart
        generateResultsChart(gameState.reactionTimes);
        
        // Show results screen after a short delay
        setTimeout(() => showScreen('results'), 1000);
    }

    // Generate the results chart
    function generateResultsChart(times) {
        const ctx = document.getElementById('results-chart').getContext('2d');
        
        // Destroy previous chart if it exists
        if (window.resultsChart) {
            window.resultsChart.destroy();
        }
        
        // Create new chart
        window.resultsChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: times.map((_, i) => `Target ${i + 1}`),
                datasets: [{
                    label: 'Reaction Time (ms)',
                    data: times,
                    borderColor: '#6C63FF',
                    backgroundColor: 'rgba(108, 99, 255, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    // Generate leaderboard
    function generateLeaderboard() {
        elements.leaderboardList.innerHTML = '';
        
        // Sort leaderboard by time (ascending)
        const sortedLeaderboard = [...leaderboardData].sort((a, b) => a.time - b.time);
        
        // Create leaderboard items
        sortedLeaderboard.forEach((player, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            
            item.innerHTML = `
                <div class="leaderboard-rank">${index + 1}</div>
                <div class="leaderboard-avatar">
                    ${player.avatarType === 'icon' ? 
                        `<i class="fas fa-${player.avatar}"></i>` : 
                        `<img src="${player.avatar}" alt="${player.name}">`}
                </div>
                <div class="leaderboard-name">${player.name}</div>
                <div class="leaderboard-time">${player.time}ms</div>
            `;
            
            elements.leaderboardList.appendChild(item);
        });
    }

    // Load leaderboard data from localStorage with fallback to default
    async function loadLeaderboardData() {
        try {
            // Try to load from localStorage first
            const savedData = localStorage.getItem('speedleLeaderboard');
            
            if (savedData) {
                leaderboardData = JSON.parse(savedData);
            } else {
                // Default leaderboard data if nothing is saved
                leaderboardData = [
                    { name: "Alex", time: 187, avatar: "rocket", avatarType: "icon" },
                    { name: "Sam", time: 203, avatar: "gamepad", avatarType: "icon" },
                    { name: "Jordan", time: 218, avatar: "cat", avatarType: "icon" },
                    { name: "Taylor", time: 234, avatar: "dog", avatarType: "icon" },
                    { name: "Casey", time: 256, avatar: "sun", avatarType: "icon" }
                ];
                await saveLeaderboardData();
            }
        } catch (error) {
            console.error('Error loading leaderboard:', error);
        }
    }

    // Save leaderboard data to localStorage
    async function saveLeaderboardData() {
        try {
            localStorage.setItem('speedleLeaderboard', JSON.stringify(leaderboardData));
        } catch (error) {
            console.error('Error saving leaderboard:', error);
        }
    }

    // Add user to leaderboard
    async function addToLeaderboard(name, time, avatar, avatarType) {
        try {
            // Add new entry
            leaderboardData.push({
                name: name,
                time: time,
                avatar: avatar,
                avatarType: avatarType
            });
            
            // Sort by time (ascending)
            leaderboardData.sort((a, b) => a.time - b.time);
            
            // Keep only top 10
            leaderboardData = leaderboardData.slice(0, 10);
            
            // Save to storage
            await saveLeaderboardData();
            
            // Update UI
            generateLeaderboard();
            
        } catch (error) {
            console.error('Error adding to leaderboard:', error);
        }
    }

    // Show coming soon popup
    function showComingSoon() {
        playSound(audio.click);
        elements.popup.style.display = 'flex';
    }

    // Hide popup
    function hidePopup() {
        elements.popup.style.display = 'none';
    }

    // Select avatar
    function selectAvatar(option) {
        // Remove selected class from all options
        elements.avatarOptions.forEach(opt => opt.classList.remove('selected'));
        
        // Add selected class to clicked option
        option.classList.add('selected');
        
        // Update user avatar
        gameState.user.avatar = option.dataset.avatar;
        gameState.user.avatarType = 'icon';
        gameState.uploadedAvatar = null;
        
        // Update avatar preview
        updateAvatarPreview();
    }

    // Handle avatar upload
    function handleAvatarUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.type.match('image.*')) {
            alert('Please select an image file.');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            gameState.uploadedAvatar = e.target.result;
            gameState.user.avatarType = 'image';
            
            // Update avatar preview
            updateAvatarPreview();
            
            // Show filename
            elements.uploadFilename.textContent = file.name;
        };
        reader.readAsDataURL(file);
    }

    // Update avatar preview
    function updateAvatarPreview() {
        // Update profile screen preview
        if (gameState.user.avatarType === 'icon') {
            elements.profileAvatarIcon.className = `fas fa-${gameState.user.avatar}`;
            elements.profileAvatarIcon.style.display = 'block';
            elements.profileAvatarImg.style.display = 'none';
        } else {
            elements.profileAvatarImg.src = gameState.uploadedAvatar;
            elements.profileAvatarIcon.style.display = 'none';
            elements.profileAvatarImg.style.display = 'block';
        }
    }

    // Update avatar display on all screens
    function updateAvatarDisplay() {
        // Update results screen
        if (gameState.user.avatarType === 'icon') {
            elements.resultAvatarIcon.className = `fas fa-${gameState.user.avatar}`;
            elements.resultAvatarIcon.style.display = 'block';
            elements.resultAvatarImg.style.display = 'none';
        } else {
            elements.resultAvatarImg.src = gameState.uploadedAvatar;
            elements.resultAvatarIcon.style.display = 'none';
            elements.resultAvatarImg.style.display = 'block';
        }
        
        // Update profile screen
        updateAvatarPreview();
    }

    // Save user profile
    function saveUserProfile() {
        playSound(audio.click);
        
        // Get user name
        const userName = elements.userName.value.trim();
        if (userName) {
            gameState.user.name = userName;
        }
        
        // Save user data
        saveUserData();
        
        // Update UI
        elements.profileName.textContent = gameState.user.name;
        
        // Show confirmation
        alert('Profile saved successfully!');
    }

    // Save user data to localStorage
    function saveUserData() {
        const userData = {
            name: gameState.user.name,
            avatar: gameState.user.avatar,
            avatarType: gameState.user.avatarType,
            avatarImage: gameState.uploadedAvatar,
            personalBest: gameState.user.personalBest
        };
        
        localStorage.setItem('speedleUser', JSON.stringify(userData));
    }

    // Load user data from localStorage
    function loadUserData() {
        const savedData = localStorage.getItem('speedleUser');
        if (savedData) {
            const userData = JSON.parse(savedData);
            gameState.user.name = userData.name || 'Player';
            gameState.user.avatar = userData.avatar || 'user';
            gameState.user.avatarType = userData.avatarType || 'icon';
            gameState.uploadedAvatar = userData.avatarImage || null;
            gameState.user.personalBest = userData.personalBest || 0;
            
            // Update UI
            elements.userName.value = gameState.user.name;
            elements.profileName.textContent = gameState.user.name;
            elements.personalBest.textContent = `${gameState.user.personalBest}ms`;
            
            // Select the correct avatar option
            elements.avatarOptions.forEach(option => {
                if (option.dataset.avatar === gameState.user.avatar) {
                    option.classList.add('selected');
                } else {
                    option.classList.remove('selected');
                }
            });
            
            // Update avatar display
            updateAvatarDisplay();
        }
    }

    // Load settings from localStorage
    function loadSettings() {
        const savedSettings = localStorage.getItem('speedleSettings');
        if (savedSettings) {
            const settings = JSON.parse(savedSettings);
            gameState.settings.soundEnabled = settings.soundEnabled !== undefined ? settings.soundEnabled : true;
            
            // Update UI
            elements.soundToggle.checked = gameState.settings.soundEnabled;
        }
    }

    // Save settings to localStorage
    function saveSettings() {
        localStorage.setItem('speedleSettings', JSON.stringify(gameState.settings));
    }

    // Toggle sound
    function toggleSound() {
        gameState.settings.soundEnabled = elements.soundToggle.checked;
        saveSettings();
    }

    // Play sound if enabled
    function playSound(soundElement) {
        if (gameState.settings.soundEnabled && soundElement) {
            soundElement.currentTime = 0;
            soundElement.play().catch(e => console.log("Audio play failed:", e));
        }
    }

    // Download results as image
    function downloadResults() {
        playSound(audio.click);
        
        html2canvas(elements.resultsContainer).then(canvas => {
            const link = document.createElement('a');
            link.download = `speedle-results-${new Date().toISOString().slice(0, 10)}.png`;
            link.href = canvas.toDataURL('image/png');
            link.click();
        });
    }

    // Public methods
    return {
        init
    };
})();

// Initialize the app when the DOM is loaded
document.addEventListener('DOMContentLoaded', SpeedleApp.init);