document.addEventListener('DOMContentLoaded', () => {

    // --- تعریف متغیرهای اصلی ---
    const loginOverlay = document.getElementById('login-overlay');
    const loginForm = document.getElementById('login-form');
    const loginUsernameInput = document.getElementById('loginUsername');
    const loginPasswordInput = document.getElementById('loginPassword');
    const appContainer = document.getElementById('app-container');
    
    const totalDays = 30;
    
    // --- ۱. بررسی وضعیت ورود کاربر ---
    function checkLoginStatus() {
        const currentUser = localStorage.getItem('currentUser');
        if (currentUser) {
            initializeApp(currentUser);
        } else {
            loginOverlay.style.display = 'flex';
            appContainer.style.display = 'none';
        }
    }

    // --- ۲. مدیریت فرم ورود ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); 
        const username = loginUsernameInput.value.trim();
        const password = loginPasswordInput.value.trim(); 
        
        if (username && password) {
            localStorage.setItem('currentUser', username);
            initializeApp(username);
        } else if (!username) {
            alert('لطفاً نام کاربریتو بگو!');
        } else if (!password) {
            alert('رمز یادت رفت! (یه چیزی وارد کن)');
        }
    });

    
    // --- ۴. اجرای اپلیکیشن ---
    function initializeApp(currentUser) {
        loginOverlay.style.display = 'none';
        appContainer.style.display = 'block';

        // --- تعریف متغیرهای اپلیکیشن ---
        const checkboxes = document.querySelectorAll('.day-item input[type="checkbox"]');
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');
        const dailyNote = document.getElementById('dailyNote');
        const saveNoteBtn = document.getElementById('saveNoteBtn');
        const resetChallengeBtn = document.getElementById('resetChallengeBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const menuToggle = document.getElementById('menuToggle');
        const navClose = document.getElementById('navClose');
        const navLinks = document.getElementById('navLinks');
        const userGreeting = document.getElementById('userGreeting');
        const navLinksButtons = document.querySelectorAll('.nav-link');
        const pages = document.querySelectorAll('.page');
        const themeButtons = document.querySelectorAll('.theme-button');
        
        // ### متغیرهای جدید تایمر ###
        const timerDisplay = document.getElementById('timerDisplay');
        const startFocusBtn = document.getElementById('startFocusBtn');
        const startBreakBtn = document.getElementById('startBreakBtn');
        const pauseTimerBtn = document.getElementById('pauseTimerBtn');
        const resetTimerBtn = document.getElementById('resetTimerBtn');
        const alarmSound = document.getElementById('alarmSound');
        let timerInterval = null;
        let secondsLeft = 1500; // 25 دقیقه
        let isPaused = false;

        // ### متغیرهای جدید پاداش ###
        const avatarContainer = document.getElementById('avatarContainer');

        // --- کلیدهای ذخیره‌سازی مخصوص هر کاربر ---
        const userCheckedDaysKey = currentUser + '_checkedDays';
        const userDailyNoteKey = currentUser + '_dailyNote';
        const userThemeKey = currentUser + '_theme';
        const userNotesArchiveKey = currentUser + '_notesArchive';
        const userRewardsKey = currentUser + '_rewards'; // کلید پاداش

        // --- تنظیم خوش‌آمدگویی منو ---
        userGreeting.textContent = `سلام، ${currentUser}! 👋`;

        // --- مدیریت منوی موبایل ---
        menuToggle.addEventListener('click', () => { navLinks.classList.add('menu-open'); });
        navClose.addEventListener('click', () => { navLinks.classList.remove('menu-open'); });
        
        // --- مدیریت دکمه خروج ---
        logoutBtn.addEventListener('click', () => {
            if (confirm('آیا برای خروج مطمئن هستید؟')) {
                clearInterval(timerInterval); // توقف تایمر قبل از خروج
                localStorage.removeItem('currentUser');
                location.reload(); 
            }
        });

        // --- جابجایی بین صفحات ---
        function showPage(pageId) {
            pages.forEach(page => page.classList.remove('active'));
            const targetPage = document.getElementById(pageId);
            if (targetPage) {
                targetPage.classList.add('active');
            }
            navLinksButtons.forEach(link => {
                link.classList.remove('active');
                if (link.dataset.target === pageId) {
                    link.classList.add('active');
                }
            });
            if (pageId === 'stats-page') {
                generateStatsPage();
            }
            navLinks.classList.remove('menu-open');
        }

        navLinksButtons.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = e.target.dataset.target;
                showPage(targetId);
            });
        });

        // --- انتخاب‌گر تم ---
        function applyTheme(themeId) {
            document.body.className = themeId;
            localStorage.setItem(userThemeKey, themeId);
        }
        themeButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const themeId = e.target.dataset.theme;
                applyTheme(themeId);
            });
        });
        function loadTheme() {
            const savedTheme = localStorage.getItem(userThemeKey) || 'theme-carrot';
            applyTheme(savedTheme);
        }

        // --- ### قابلیت جدید: تایمر تمرکز ### ---
        function startTimer(durationInSeconds) {
            clearInterval(timerInterval); // پاک کردن تایمر قبلی
            secondsLeft = durationInSeconds;
            isPaused = false;
            updateTimerDisplay();
            
            pauseTimerBtn.textContent = 'توقف ⏸';
            pauseTimerBtn.style.display = 'inline-block';
            
            timerInterval = setInterval(() => {
                if (isPaused) return;
                
                secondsLeft--;
                updateTimerDisplay();
                
                if (secondsLeft <= 0) {
                    clearInterval(timerInterval);
                    timerDisplay.textContent = "00:00";
                    if (alarmSound) {
                        alarmSound.play().catch(e => console.log("خطا در پخش صدا:", e));
                    }
                    alert("زمان تموم شد!");
                    pauseTimerBtn.style.display = 'none';
                }
            }, 1000);
        }

        function updateTimerDisplay() {
            const minutes = Math.floor(secondsLeft / 60);
            const seconds = secondsLeft % 60;
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
        
        startFocusBtn.addEventListener('click', () => startTimer(1500)); // 25 دقیقه
        startBreakBtn.addEventListener('click', () => startTimer(300)); // 5 دقیقه

        pauseTimerBtn.addEventListener('click', () => {
            isPaused = !isPaused;
            if (isPaused) {
                pauseTimerBtn.textContent = 'ادامه ▶️';
            } else {
                pauseTimerBtn.textContent = 'توقف ⏸';
            }
        });
        
        resetTimerBtn.addEventListener('click', () => {
            clearInterval(timerInterval);
            isPaused = false;
            secondsLeft = 1500; // بازگشت به ۲۵ دقیقه
            updateTimerDisplay();
            pauseTimerBtn.style.display = 'none';
        });

        // --- ### قابلیت جدید: پاداش آواتار ### ---
        function checkAndApplyRewards() {
            const checkedDays = JSON.parse(localStorage.getItem(userCheckedDaysKey)) || [];
            const days = checkedDays.map(Number).sort((a, b) => a - b);
            
            // ۱. محاسبه استریک فعلی
            let currentStreak = 0;
            if (days.length > 0) {
                currentStreak = 1;
                let maxDay = days[days.length - 1]; // آخرین روز تیک خورده
                // از یکی مونده به آخر چک می‌کنیم
                for (let i = days.length - 2; i >= 0; i--) {
                    if (days[i] === maxDay - 1) {
                        currentStreak++;
                        maxDay--; // روز قبلی رو چک می‌کنیم
                    } else {
                        break; // استریک شکست
                    }
                }
            }

            // ۲. باز کردن پاداش استریک ۷ روزه
            const rewards = JSON.parse(localStorage.getItem(userRewardsKey)) || [];
            if (currentStreak >= 7 && !rewards.includes('streak_7_sparkle')) {
                rewards.push('streak_7_sparkle');
                localStorage.setItem(userRewardsKey, JSON.stringify(rewards));
                alert('✨ تبریک! ✨\nشما به استریک ۷ روزه رسیدید و افکت درخشان آواتار را باز کردید!');
            }
            
            // ۳. اعمال پاداش‌های باز شده
            if (rewards.includes('streak_7_sparkle')) {
                avatarContainer.classList.add('has-reward');
            } else {
                avatarContainer.classList.remove('has-reward');
            }
        }


        // --- حافظه تیک‌ها (آپدیت شده برای پاداش) ---
        function saveProgress(e) {
            const checkedDays = [];
            const notesArchive = JSON.parse(localStorage.getItem(userNotesArchiveKey)) || {};

            checkboxes.forEach(checkbox => {
                if (checkbox.checked) {
                    checkedDays.push(checkbox.dataset.day);
                }
            });

            if (e && e.target.matches('input[type="checkbox"]')) {
                const day = e.target.dataset.day;
                const currentNote = dailyNote.value.trim();
                if (e.target.checked) {
                    if (currentNote) {
                        notesArchive[day] = currentNote;
                    }
                } else {
                    delete notesArchive[day];
                }
                localStorage.setItem(userNotesArchiveKey, JSON.stringify(notesArchive));
            }
            
            localStorage.setItem(userCheckedDaysKey, JSON.stringify(checkedDays));
            updateProgressBar(checkedDays.length);
            checkAndApplyRewards(); // بررسی پاداش‌ها بعد از هر تغییر
        }

        function loadProgress() {
            const checkedDays = JSON.parse(localStorage.getItem(userCheckedDaysKey)) || [];
            checkboxes.forEach(checkbox => {
                if (checkedDays.includes(checkbox.dataset.day)) {
                    checkbox.checked = true;
                }
            });
            updateProgressBar(checkedDays.length);
        }
        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', saveProgress);
        });

        // --- نوار پیشرفت ---
        function updateProgressBar(checkedCount) {
            const percentage = (checkedCount / totalDays) * 100;
            progressBar.style.width = `${percentage}%`;
            progressText.textContent = `${checkedCount}/${totalDays}`;
        }

        // --- یادداشت روزانه ---
        saveNoteBtn.addEventListener('click', () => {
            localStorage.setItem(userDailyNoteKey, dailyNote.value);
            saveNoteBtn.textContent = 'ذخیره موقت شد! ✅';
            setTimeout(() => {
                saveNoteBtn.textContent = 'ذخیره موقت یادداشت';
            }, 2000);
        });
        function loadNote() {
            const savedNote = localStorage.getItem(userDailyNoteKey) || '';
            dailyNote.value = savedNote;
        }

        // --- دکمه ریست (با پاک کردن پاداش‌ها) ---
        resetChallengeBtn.addEventListener('click', () => {
            const isSure = confirm('⚠️ آیا مطمئن هستید؟\nتمام پیشرفت، یادداشت‌ها، بایگانی و پاداش‌های شما پاک خواهد شد.');
            
            if (isSure) {
                localStorage.removeItem(userCheckedDaysKey);
                localStorage.removeItem(userDailyNoteKey);
                localStorage.removeItem(userNotesArchiveKey);
                localStorage.removeItem(userRewardsKey); // پاک کردن پاداش‌ها
                
                checkboxes.forEach(checkbox => { checkbox.checked = false; });
                updateProgressBar(0);
                dailyNote.value = '';
                avatarContainer.classList.remove('has-reward'); // حذف افکت ظاهری
                alert('چالش ریست شد! موفق باشید.');
            }
        });
        
        // --- ساخت صفحه آمار ---
        function generateStatsPage() {
            const checkedDays = JSON.parse(localStorage.getItem(userCheckedDaysKey)) || [];
            const notesArchive = JSON.parse(localStorage.getItem(userNotesArchiveKey)) || {};

            // محاسبه استریک (بیشترین استریک)
            const statsStreakNumber = document.getElementById('stats-streak-number');
            if (checkedDays.length === 0) {
                statsStreakNumber.textContent = 0;
            } else {
                const days = checkedDays.map(Number).sort((a, b) => a - b);
                let maxStreak = 0;
                let currentStreak = 1;
                for (let i = 1; i < days.length; i++) {
                    if (days[i] === days[i - 1] + 1) {
                        currentStreak++;
                    } else {
                        maxStreak = Math.max(maxStreak, currentStreak);
                        currentStreak = 1;
                    }
                }
                maxStreak = Math.max(maxStreak, currentStreak);
                statsStreakNumber.textContent = maxStreak;
            }

            // ساخت تقویم
            const statsCalendar = document.getElementById('stats-calendar');
            statsCalendar.innerHTML = '';
            for (let i = 1; i <= totalDays; i++) {
                const dayEl = document.createElement('div');
                dayEl.classList.add('calendar-day');
                dayEl.textContent = i;
                if (checkedDays.includes(String(i))) {
                    dayEl.classList.add('completed');
                }
                statsCalendar.appendChild(dayEl);
            }

            // ساخت بایگانی یادداشت‌ها
            const statsNotesArchive = document.getElementById('stats-notes-archive');
            statsNotesArchive.innerHTML = '';
            const sortedNotesDays = Object.keys(notesArchive).map(Number).sort((a, b) => a - b);
            
            if (sortedNotesDays.length === 0) {
                statsNotesArchive.innerHTML = '<p class="no-notes">هنوز هیچ یادداشتی همراه با تیک زدن روز، ذخیره نشده.</p>';
            } else {
                sortedNotesDays.forEach(day => {
                    const note = notesArchive[day];
                    const noteEl = document.createElement('div');
                    noteEl.classList.add('note-entry');
                    noteEl.innerHTML = `
                        <h4>یادداشت روز ${day}</h4>
                        <p>${note.replace(/\n/g, '<br>')}</p> 
                    `;
                    statsNotesArchive.appendChild(noteEl);
                });
            }
        }

        // --- اجرای توابع بارگذاری هنگام باز شدن اپلیکیشن ---
        loadTheme();
        loadProgress();
        loadNote();
        checkAndApplyRewards(); // بررسی پاداش‌ها در زمان بارگذاری
    }

    // --- اولین کاری که بعد از لود شدن صفحه انجام می‌شود ---
    checkLoginStatus();

});