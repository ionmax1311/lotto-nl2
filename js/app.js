// Global state
let currentPrize = 450000;
let currentBet = 1.50;
let selectedNumbers = [];
let currentOption = 'single';
let lotCount = 1;

// Mobile menu
function toggleMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const burgerMenu = document.querySelector('.burger-menu');
    if (mobileMenu) mobileMenu.classList.toggle('active');
    if (burgerMenu) burgerMenu.classList.toggle('active');
}

function closeMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const burgerMenu = document.querySelector('.burger-menu');
    if (mobileMenu) mobileMenu.classList.remove('active');
    if (burgerMenu) burgerMenu.classList.remove('active');
}

// Age Verification Functions (18+)
function showAgeVerification() {
    const ageOverlay = document.getElementById('ageVerificationOverlay');
    if (ageOverlay) {
        ageOverlay.classList.add('show');
        // Prevent body scroll when modal is open
        document.body.style.overflow = 'hidden';
    }
}

function hideAgeVerification() {
    const ageOverlay = document.getElementById('ageVerificationOverlay');
    if (ageOverlay) {
        ageOverlay.classList.remove('show');
        // Restore body scroll
        document.body.style.overflow = '';
    }
}

function acceptAgeVerification() {
    sessionStorage.setItem('ageVerified', 'true');
    hideAgeVerification();
}

function declineAgeVerification() {
    // Redirect to google.com without saving to sessionStorage
    window.location.href = 'https://www.google.com';
}

function checkAgeVerification() {
    const ageVerified = sessionStorage.getItem('ageVerified');
    if (ageVerified !== 'true') {
        // Show popup immediately on page load
        showAgeVerification();
    }
}

// Cookie Policy Functions
function showCookiePopup() {
    const cookiePopup = document.getElementById('cookiePopup');
    if (cookiePopup) {
        cookiePopup.classList.add('show');
    }
}

function hideCookiePopup() {
    const cookiePopup = document.getElementById('cookiePopup');
    if (cookiePopup) {
        cookiePopup.classList.remove('show');
    }
}

function acceptCookies() {
    sessionStorage.setItem('cookiesAccepted', 'true');
    hideCookiePopup();
}

function declineCookies() {
    sessionStorage.setItem('cookiesAccepted', 'true');
    hideCookiePopup();
}

function checkCookieConsent() {
    const cookiesAccepted = sessionStorage.getItem('cookiesAccepted');
    if (cookiesAccepted !== 'true') {
        // Show popup after a small delay for better UX
        setTimeout(() => {
            showCookiePopup();
        }, 500);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', function () {
    // Check age verification first (before anything else)
    checkAgeVerification();
    
    // Initialize cart and auth on all pages
    checkAuth();
    
    // Check and show cookie popup if needed (only if age verified)
    const ageVerified = sessionStorage.getItem('ageVerified');
    if (ageVerified === 'true') {
        checkCookieConsent();
    }
    
    // Initialize lottery-specific features only on index page
    const numberGrid = document.getElementById('numberGrid');
    if (numberGrid) {
        initNumberGrid();
        
        // Check if we need to restore edit data
        const editData = localStorage.getItem('editItemData');
        if (editData) {
            // Restore edit data after a small delay to ensure DOM is ready
            setTimeout(() => {
                restoreEditData();
            }, 50);
        } else {
            // Set default dates and option only if not restoring edit data
            const dateSelect = document.getElementById('dateSelect');
            if (dateSelect) {
                setDefaultDates();
            }
            
            const optionCards = document.querySelectorAll('.option-card');
            if (optionCards.length > 0) {
                selectOption('single');
            }
        }
    }
    
    const dateSelect = document.getElementById('dateSelect');
    if (dateSelect && !localStorage.getItem('editItemData')) {
        setDefaultDates();
    }
    
    const checkoutLots = document.getElementById('checkoutLots');
    if (checkoutLots) {
        // updateCheckoutInfo and checkButtonState will be called in restoreEditData if editing
        if (!localStorage.getItem('editItemData')) {
            updateCheckoutInfo();
            checkButtonState();
        }
    }
});

// Set default dates (current date + 7 days)
function setDefaultDates() {
    const dateInput = document.getElementById('dateSelect');
    const singleDateEl = document.getElementById('singleDate');
    const luckyWeekDatesEl = document.getElementById('luckyWeekDates');
    
    // Only run on pages with date elements
    if (!dateInput || !singleDateEl || !luckyWeekDatesEl) {
        return;
    }
    
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    // Format for date input (YYYY-MM-DD)
    const year = nextWeek.getFullYear();
    const month = String(nextWeek.getMonth() + 1).padStart(2, '0');
    const day = String(nextWeek.getDate()).padStart(2, '0');
    const dateString = `${year}-${month}-${day}`;

    // Set date picker value
    dateInput.value = dateString;
    dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    // Update display
    const options = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' };
    const formattedDate = nextWeek.toLocaleDateString('nl-NL', options);
    singleDateEl.textContent = formattedDate;

    // Set Lucky Week dates (today to today + 7 days)
    const endDate = new Date(today);
    endDate.setDate(today.getDate() + 7);

    const startOptions = { day: 'numeric', month: 'long' };
    const endOptions = { day: 'numeric', month: 'long', year: 'numeric' };
    const startFormatted = today.toLocaleDateString('nl-NL', startOptions);
    const endFormatted = endDate.toLocaleDateString('nl-NL', endOptions);

    luckyWeekDatesEl.textContent = `${startFormatted} – ${endFormatted}`;
}

// Number Grid
function initNumberGrid() {
    const grid = document.getElementById('numberGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    for (let i = 1; i <= 80; i++) {
        const btn = document.createElement('button');
        btn.className = 'number-btn';
        btn.textContent = i;
        btn.onclick = () => toggleNumber(btn, i);
        grid.appendChild(btn);
    }

    // Check if we're restoring edit data
    const editData = localStorage.getItem('editItemData');
    if (editData) {
        // Don't select random number, will be restored from edit data
        return;
    }

    // Select 1 random number on init (only if not editing)
    const randomNum = Math.floor(Math.random() * 80) + 1;
    selectedNumbers.push(randomNum);
    grid.children[randomNum - 1].classList.add('selected');
    updateNumberCount();
    checkButtonState();
}

// Restore edit data from cart
function restoreEditData() {
    const editDataJson = localStorage.getItem('editItemData');
    if (!editDataJson) return;

    try {
        const editData = JSON.parse(editDataJson);
        
        // Restore selected numbers
        selectedNumbers = [...editData.numbers];
        lotCount = editData.lotCount;
        
        // Mark numbers as selected in grid
        const grid = document.getElementById('numberGrid');
        if (grid) {
            selectedNumbers.forEach(num => {
                if (num >= 1 && num <= 80 && grid.children[num - 1]) {
                    grid.children[num - 1].classList.add('selected');
                }
            });
        }
        
        // Update lot count display
        const lotCountEl = document.getElementById('lotCount');
        if (lotCountEl) {
            lotCountEl.textContent = lotCount;
        }
        
        // Restore bet and prize
        currentBet = editData.bet;
        currentPrize = editData.prize;
        
        // Determine which prize tab to select based on bet
        let tabIndex = 1; // Default to €1.50 tab
        if (currentBet === 6) {
            tabIndex = 0; // €6 tab
        } else if (currentBet === 3) {
            tabIndex = 2; // €3 tab
        }
        
        // Get prize values for tabs
        const prizeValues = [1800000, 450000, 900000];
        const betValues = [6, 1.50, 3];
        
        // Select the correct prize tab
        if (tabIndex >= 0 && tabIndex < prizeValues.length) {
            selectPrizeTab(tabIndex, prizeValues[tabIndex], betValues[tabIndex]);
        }
        
        // Restore option - must be done after DOM is ready and other data is restored
        currentOption = editData.option || 'single';
        
        // Restore option first to show the correct card
        selectOption(currentOption);
        
        // Then restore additional option-specific data after a small delay to ensure DOM is updated
        setTimeout(() => {
            if (currentOption === 'period' && editData.periodDays) {
                const periodSelect = document.getElementById('periodSelect');
                if (periodSelect) {
                    periodSelect.value = editData.periodDays.toString();
                    updateCheckoutInfo();
                }
            }
            
            if (currentOption === 'subscription' && editData.selectedWeekdays && Array.isArray(editData.selectedWeekdays)) {
                // Clear all weekdays first
                document.querySelectorAll('#subscriptionExtra .weekday').forEach(day => {
                    day.classList.remove('selected');
                });
                // Restore selected weekdays
                editData.selectedWeekdays.forEach(day => {
                    const weekdayEl = document.querySelector(`.weekday[data-day="${day}"]`);
                    if (weekdayEl) {
                        weekdayEl.classList.add('selected');
                    }
                });
                updateCheckoutInfo();
            }
        }, 100);
        
        // Restore date if single option
        if (currentOption === 'single') {
            const dateInput = document.getElementById('dateSelect');
            if (dateInput) {
                // Use stored dateInputValue if available, otherwise try to parse date string
                if (editData.dateInputValue) {
                    dateInput.value = editData.dateInputValue;
                    updateSelectedDate();
                } else if (editData.date) {
                    // Try to extract date from string like "woensdag, 11 feb 2026" or "31 januari 2026"
                    const dateMatch = editData.date.match(/(\d{1,2})\s+(\w+)\s+(\d{4})/);
                    if (dateMatch) {
                        const day = dateMatch[1].padStart(2, '0');
                        const monthNames = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
                        const monthNamesShort = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
                        const monthName = dateMatch[2].toLowerCase();
                        let monthIndex = monthNames.indexOf(monthName);
                        if (monthIndex === -1) {
                            monthIndex = monthNamesShort.indexOf(monthName);
                        }
                        const year = dateMatch[3];
                        
                        if (monthIndex !== -1) {
                            const month = (monthIndex + 1).toString().padStart(2, '0');
                            const dateValue = `${year}-${month}-${day}`;
                            dateInput.value = dateValue;
                            updateSelectedDate();
                        }
                    }
                }
            }
        }
        
        // Update slider to match bet
        const slider = document.getElementById('betSlider');
        if (slider) {
            slider.value = currentBet;
            updateBetAmount();
        }
        
        // Update displays
        updateNumberCount();
        updatePrizeBasedOnNumbers();
        updateCheckoutInfo();
        checkButtonState();
        
        // Clear edit data after restoration
        localStorage.removeItem('editItemData');
        localStorage.removeItem('editItemIndex');
        
        // Scroll to lottery panel
        setTimeout(() => {
            const lotteryPanel = document.querySelector('.lottery-panel');
            if (lotteryPanel) {
                const header = document.querySelector('header') || document.querySelector('.header');
                const headerHeight = header ? header.offsetHeight : 0;
                const panelPosition = lotteryPanel.getBoundingClientRect().top + window.pageYOffset;
                const offsetPosition = panelPosition - headerHeight - 20;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        }, 100);
        
    } catch (e) {
        console.error('Error restoring edit data:', e);
        localStorage.removeItem('editItemData');
        localStorage.removeItem('editItemIndex');
    }
}

function toggleNumber(btn, number) {
    const index = selectedNumbers.indexOf(number);
    if (index > -1) {
        // Remove number
        selectedNumbers.splice(index, 1);
        btn.classList.remove('selected');
        lotCount--;
    } else {
        // Add number only if less than 10
        if (lotCount < 10) {
            selectedNumbers.push(number);
            btn.classList.add('selected');
            lotCount++;
        }
    }

    document.getElementById('lotCount').textContent = lotCount;
    updateNumberCount();
    checkButtonState();

    // Show warning if 0
    if (lotCount === 0) {
        showWarningAboveCounter('Kies minimaal 1 getal om mee te spelen');
    }
}

function randomNumbers() {
    // Clear previous selection
    document.querySelectorAll('.number-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    selectedNumbers = [];

    // Select random numbers equal to current lotCount
    const count = lotCount;
    const buttons = document.querySelectorAll('.number-btn');
    const allNumbers = Array.from({ length: 80 }, (_, i) => i + 1);

    for (let i = 0; i < count; i++) {
        const randomIndex = Math.floor(Math.random() * allNumbers.length);
        const number = allNumbers.splice(randomIndex, 1)[0];
        selectedNumbers.push(number);
        buttons[number - 1].classList.add('selected');
    }

    updateNumberCount();
    checkButtonState();
}

function clearNumbers() {
    // Show warning above counter
    showWarningAboveCounter('Kies minimaal 1 getal om mee te spelen');

    // Clear all numbers
    document.querySelectorAll('.number-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    selectedNumbers = [];
    lotCount = 0;
    document.getElementById('lotCount').textContent = '0';
    updateNumberCount();
    checkButtonState();
}

function updateNumberCount() {
    const count = selectedNumbers.length;
    document.getElementById('lotCount').textContent = count;
    lotCount = count;

    // Update Kans op based on number of getallen (0 to 10)
    updatePrizeBasedOnNumbers();
    updateCheckoutInfo();
}

// Update prize amount based on number of selected numbers
function updatePrizeBasedOnNumbers() {
    const slider = document.getElementById('betSlider');
    const sliderValue = parseFloat(slider.value);

    if (lotCount === 0) {
        document.getElementById('headerPrizeAmount').textContent = 'Kans op €0';
        return;
    }

    // Prize tables for each tab based on number of getallen
    // These values are for the BASE bet (€1.50, €6, €3)
    const prizeTables = {
        // Tab 1: €1,50 base -> €450.000 max (at 10 numbers)
        1.50: {
            1: 3,
            2: 7.50,
            3: 24,
            4: 30,
            5: 300,
            6: 1500,
            7: 3000,
            8: 30000,
            9: 150000,
            10: 450000
        },
        // Tab 2: €6 base -> €1.800.000 max (at 10 numbers)
        6: {
            1: 12,
            2: 30,
            3: 96,
            4: 120,
            5: 1200,
            6: 6000,
            7: 12000,
            8: 120000,
            9: 600000,
            10: 1800000
        },
        // Tab 3: €3 base -> €900.000 max (at 10 numbers)
        3: {
            1: 6,
            2: 15,
            3: 48,
            4: 60,
            5: 600,
            6: 3000,
            7: 6000,
            8: 60000,
            9: 300000,
            10: 900000
        }
    };

    // Get base prize from table for BASE bet
    const baseTable = prizeTables[currentBet];
    if (!baseTable) return;

    const basePrize = baseTable[lotCount] || 0;

    // Calculate multiplier: slider value / base bet
    // At €1.50: multiplier = 1 (shows base values)
    // At €22.50: multiplier = 15 (shows base × 15)
    const multiplier = sliderValue / currentBet;
    const finalPrize = Math.floor(basePrize * multiplier);

    document.getElementById('headerPrizeAmount').textContent = `Kans op €${finalPrize.toLocaleString('nl-NL')}`;
}

// Show warning message
function showWarning(message) {
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #E74C3C;
        color: white;
        padding: 20px 40px;
        border-radius: 10px;
        font-weight: 700;
        font-size: 16px;
        z-index: 10000;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    `;
    warningDiv.textContent = message;
    document.body.appendChild(warningDiv);

    setTimeout(() => {
        warningDiv.remove();
    }, 2000);
}

// Show warning above counter
function showWarningAboveCounter(message) {
    // Remove existing warning if any
    const existingWarning = document.getElementById('counterWarning');
    if (existingWarning) {
        existingWarning.remove();
    }

    const warningDiv = document.createElement('div');
    warningDiv.id = 'counterWarning';
    warningDiv.style.cssText = `
        background: #E74C3C;
        color: white;
        padding: 10px 15px;
        border-radius: 8px;
        font-weight: 600;
        font-size: 13px;
        text-align: center;
        margin-bottom: 10px;
        animation: slideDown 0.3s ease-out;
    `;
    warningDiv.textContent = message;

    const lotControls = document.querySelector('.lot-controls');
    lotControls.parentNode.insertBefore(warningDiv, lotControls);

    setTimeout(() => {
        warningDiv.remove();
    }, 3000);
}

// Counter
function increaseCount() {
    if (lotCount < 10) {
        lotCount++;
        document.getElementById('lotCount').textContent = lotCount;

        // Add one random number
        const allNumbers = Array.from({ length: 80 }, (_, i) => i + 1);
        const available = allNumbers.filter(n => !selectedNumbers.includes(n));
        if (available.length > 0) {
            const randomNum = available[Math.floor(Math.random() * available.length)];
            selectedNumbers.push(randomNum);
            document.querySelectorAll('.number-btn')[randomNum - 1].classList.add('selected');
        }

        updateNumberCount();
        checkButtonState();
    }
}

function decreaseCount() {
    if (lotCount > 0) {
        lotCount--;
        document.getElementById('lotCount').textContent = lotCount;

        // Remove last random number
        if (selectedNumbers.length > 0) {
            const lastNum = selectedNumbers.pop();
            document.querySelectorAll('.number-btn')[lastNum - 1].classList.remove('selected');
        }

        updateNumberCount();
        checkButtonState();

        // Show warning if 0
        if (lotCount === 0) {
            showWarningAboveCounter('Kies minimaal 1 getal om mee te spelen');
        }
    }
}

// Prize Tabs
function selectPrizeTab(index, prize, bet) {
    currentPrize = prize;
    currentBet = bet;

    // Update active tab
    document.querySelectorAll('.prize-tab').forEach((tab, i) => {
        if (i === index) {
            tab.classList.add('active');
        } else {
            tab.classList.remove('active');
        }
    });

    // Reset slider to base value
    const slider = document.getElementById('betSlider');
    slider.min = bet;

    // Calculate max slider value so that max prize = €6.750.000
    // Formula: maxSlider = (6750000 / maxPrizeForTab) * baseBet
    const maxPrizeForTab = prize; // This is the prize at 10 numbers for base bet
    const targetMaxPrize = 6750000;
    const maxSliderValue = (targetMaxPrize / maxPrizeForTab) * bet;
    slider.max = maxSliderValue.toFixed(2);
    slider.value = bet;

    // Update displays with current number count
    updatePrizeBasedOnNumbers();
    document.getElementById('lotPrice').textContent = `€${bet.toFixed(2).replace('.', ',')}`;
    document.getElementById('sliderLabel').textContent = `€${bet.toFixed(2).replace('.', ',')} inleggen`;

    updateCheckoutInfo();

    // Scroll to lottery-panel with header offset
    const lotteryPanel = document.querySelector('.lottery-panel');
    if (lotteryPanel) {
        const header = document.querySelector('header') || document.querySelector('.header');
        const headerHeight = header ? header.offsetHeight : 0;
        const panelPosition = lotteryPanel.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = panelPosition - headerHeight - 20; // 20px extra spacing

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
    }
}

// Bet Slider
function updateBetAmount() {
    const slider = document.getElementById('betSlider');
    const value = parseFloat(slider.value);

    document.getElementById('sliderLabel').textContent = `€${value.toFixed(2).replace('.', ',')} inleggen`;
    document.getElementById('lotPrice').textContent = `€${value.toFixed(2).replace('.', ',')}`;

    // Update prize using the same logic as updatePrizeBasedOnNumbers
    updatePrizeBasedOnNumbers();
    updateCheckoutInfo();
}

// Option Selection
function selectOption(option) {
    currentOption = option;

    // Update cards
    document.querySelectorAll('.option-card').forEach(card => {
        const cardOption = card.getAttribute('data-option');
        if (cardOption === option) {
            card.classList.add('selected');
            // Show extra options
            const extra = card.querySelector('.option-extra');
            if (extra) {
                extra.classList.remove('hidden');
            }
        } else {
            card.classList.remove('selected');
            // Hide extra options
            const extra = card.querySelector('.option-extra');
            if (extra) {
                extra.classList.add('hidden');
            }
        }
    });

    updateCheckoutInfo();
}

// Update selected date
function updateSelectedDate() {
    const dateInput = document.getElementById('dateSelect');
    const dateValue = new Date(dateInput.value);
    const options = { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' };
    const formattedDate = dateValue.toLocaleDateString('nl-NL', options);
    document.getElementById('singleDate').textContent = formattedDate;
    updateCheckoutInfo();
}

// Open date picker
function openDatePicker() {
    const dateInput = document.getElementById('dateSelect');
    try {
        // Modern browsers
        if (dateInput.showPicker) {
            dateInput.showPicker();
        } else {
            // Fallback for older browsers
            dateInput.focus();
            dateInput.click();
        }
    } catch (e) {
        // Final fallback
        dateInput.focus();
    }
}

// Weekday selection
document.addEventListener('click', function (e) {
    if (e.target.closest('.weekday')) {
        const weekday = e.target.closest('.weekday');
        weekday.classList.toggle('selected');
        updateCheckoutInfo();
    }
});

function selectAllDays() {
    document.querySelectorAll('.weekday').forEach(day => {
        day.classList.add('selected');
    });
    updateCheckoutInfo();
}

// Format date in Dutch
function formatDutchDate(date) {
    const months = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 
                    'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    return `${day} ${month} ${year}`;
}

// Checkout Info Update
function updateCheckoutInfo() {
    const lotPriceEl = document.getElementById('lotPrice');
    const checkoutLotsEl = document.getElementById('checkoutLots');
    
    // Only run on pages with checkout elements
    if (!lotPriceEl || !checkoutLotsEl) {
        return;
    }
    
    let drawings = 1;
    let dateText = '';
    let priceText = '';

    const lotPrice = parseFloat(lotPriceEl.textContent.replace('€', '').replace(',', '.'));
    
    // Get current date for "Vanaf" date
    const currentDate = new Date();
    const vanafDate = formatDutchDate(currentDate);

    switch (currentOption) {
        case 'single':
            drawings = 1;
            dateText = vanafDate;
            priceText = `€${(lotPrice * lotCount).toFixed(2).replace('.', ',')}`;
            break;
        case 'week':
            drawings = 7;
            const weekStart = new Date(currentDate);
            const weekEnd = new Date(currentDate);
            weekEnd.setDate(weekEnd.getDate() + 6);
            const monthsShort = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 
                                'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
            dateText = `${weekStart.getDate()} ${monthsShort[weekStart.getMonth()]} - ${weekEnd.getDate()} ${monthsShort[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`;
            priceText = `€${(lotPrice * lotCount * 7).toFixed(2).replace('.', ',')}`;
            break;
        case 'period':
            const periodSelect = document.getElementById('periodSelect');
            if (periodSelect) {
                const days = parseInt(periodSelect.value);
                drawings = days;
                dateText = vanafDate;
                priceText = `€${(lotPrice * lotCount * days).toFixed(2).replace('.', ',')}`;
            }
            break;
        case 'subscription':
            const selectedDays = document.querySelectorAll('#subscriptionExtra .weekday.selected').length;
            drawings = selectedDays;
            dateText = vanafDate;
            const weekPrice = lotPrice * lotCount * selectedDays;
            const discount = weekPrice * 0.5;
            const finalPrice = weekPrice - discount;
            priceText = `€${finalPrice.toFixed(2).replace('.', ',')} / WEEK`;
            const oldPriceEl = document.getElementById('oldPrice');
            if (oldPriceEl) {
                oldPriceEl.textContent = `€${weekPrice.toFixed(2).replace('.', ',')}`;
                oldPriceEl.style.display = 'inline';
            }
            break;
    }

    checkoutLotsEl.textContent = `${lotCount} lot${lotCount > 1 ? 'en' : ''}`;
    const checkoutDrawingsEl = document.getElementById('checkoutDrawings');
    if (checkoutDrawingsEl) {
        checkoutDrawingsEl.textContent = `${drawings} trekking${drawings > 1 ? 'en' : ''}`;
    }
    const newPriceEl = document.getElementById('newPrice');
    if (newPriceEl) {
        newPriceEl.textContent = priceText;
    }

    if (currentOption !== 'subscription') {
        const oldPriceEl = document.getElementById('oldPrice');
        if (oldPriceEl) {
            oldPriceEl.style.display = 'none';
        }
    }
}

// Check if button should be enabled
function checkButtonState() {
    const btn = document.getElementById('checkoutBtn');
    if (!btn) return;
    
    if (selectedNumbers.length > 0) {
        btn.disabled = false;
    } else {
        btn.disabled = true;
    }
}

// Cart functionality
function proceedToCart() {
    if (selectedNumbers.length === 0) {
        alert('Selecteer minimaal één getal om door te gaan.');
        return;
    }

    // Get date value for single option
    let dateValue = '';
    let dateInputValue = '';
    let periodDays = null;
    let selectedWeekdays = null;
    
    // Calculate date value based on current option
    const currentDate = new Date();
    const vanafDate = formatDutchDate(currentDate);
    
    if (currentOption === 'single') {
        const dateInput = document.getElementById('dateSelect');
        dateInputValue = dateInput ? dateInput.value : '';
        dateValue = vanafDate;
    } else if (currentOption === 'week') {
        const weekStart = new Date(currentDate);
        const weekEnd = new Date(currentDate);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const monthsShort = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 
                            'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
        dateValue = `${weekStart.getDate()} ${monthsShort[weekStart.getMonth()]} - ${weekEnd.getDate()} ${monthsShort[weekEnd.getMonth()]} ${weekEnd.getFullYear()}`;
    } else if (currentOption === 'period') {
        const periodSelect = document.getElementById('periodSelect');
        if (periodSelect) {
            periodDays = parseInt(periodSelect.value);
        }
        dateValue = vanafDate;
    } else if (currentOption === 'subscription') {
        const weekdayElements = document.querySelectorAll('#subscriptionExtra .weekday.selected');
        selectedWeekdays = Array.from(weekdayElements).map(el => el.getAttribute('data-day'));
        dateValue = vanafDate;
    } else {
        dateValue = vanafDate;
    }

    // Create new cart item
    const newItem = {
        id: Date.now(), // Unique ID for each item
        numbers: [...selectedNumbers], // Copy array
        lotCount: lotCount,
        prize: currentPrize,
        bet: parseFloat(document.getElementById('lotPrice').textContent.replace('€', '').replace(',', '.')),
        option: currentOption,
        drawings: document.getElementById('checkoutDrawings').textContent,
        date: dateValue,
        dateInputValue: dateInputValue, // Store raw date input value for easy restoration
        periodDays: periodDays, // Store period days for period option
        selectedWeekdays: selectedWeekdays, // Store selected weekdays for subscription option
        price: document.getElementById('newPrice').textContent
    };

    // Get existing cart items or create empty array
    const existingCart = localStorage.getItem('cartItems');
    const cartItems = existingCart ? JSON.parse(existingCart) : [];
    
    // Check if we're editing an existing item
    const editItemIndex = localStorage.getItem('editItemIndex');
    if (editItemIndex !== null) {
        const index = parseInt(editItemIndex);
        // Replace the item at the specified index
        if (index >= 0 && index < cartItems.length) {
            cartItems[index] = newItem;
        } else {
            // If index is invalid, just add as new item
            cartItems.push(newItem);
        }
        // Clear edit flags
        localStorage.removeItem('editItemIndex');
    } else {
        // Add new item to cart
        cartItems.push(newItem);
    }
    
    // Save updated cart
    localStorage.setItem('cartItems', JSON.stringify(cartItems));

    // Update cart count
    localStorage.setItem('cartCount', cartItems.length.toString());
    const cartCountEl = document.getElementById('cartCount');
    if (cartCountEl) {
        cartCountEl.textContent = cartItems.length;
    }

    // Redirect to cart
    window.location.href = 'cart.html';
}

function goToCart() {
    window.location.href = 'cart.html';
}

// Load cart count
function loadCartCount() {
    // Sync cart count with actual cart data
    const cartItems = localStorage.getItem('cartItems');
    let count = '0';
    
    if (cartItems) {
        try {
            const items = JSON.parse(cartItems);
            count = items.length.toString();
            localStorage.setItem('cartCount', count);
        } catch (e) {
            localStorage.setItem('cartCount', '0');
        }
    } else {
        // If no cart items, reset count to 0
        localStorage.setItem('cartCount', '0');
    }
    
    const cartCountElement = document.getElementById('cartCount');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

// Auth functionality
function openAuthModal() {
    document.getElementById('authModal').classList.add('active');
}

function closeAuthModal() {
    document.getElementById('authModal').classList.remove('active');
}

// Close modal when clicking outside
document.addEventListener('click', function(event) {
    const modal = document.getElementById('authModal');
    if (modal && modal.classList.contains('active') && event.target === modal) {
        closeAuthModal();
    }
});

function handleAuth(event) {
    event.preventDefault();
    const name = document.getElementById('userName').value;
    const email = document.getElementById('userEmail').value;
    const password = document.getElementById('userPassword').value;

    // Save to localStorage
    localStorage.setItem('userName', name);
    localStorage.setItem('userEmail', email);
    localStorage.setItem('userPassword', password);

    // Update UI - Desktop
    const authButtons = document.getElementById('authButtons');
    const userInfo = document.getElementById('userInfo');
    if (authButtons) authButtons.classList.add('hidden');
    if (userInfo) {
        userInfo.classList.remove('hidden');
        const nameEl = document.getElementById('userDropdownName');
        const emailEl = document.getElementById('userDropdownEmail');
        if (nameEl) nameEl.textContent = name;
        if (emailEl) emailEl.textContent = email;
    }

    // Update UI - Mobile
    const authButtonsMobile = document.getElementById('authButtonsMobile');
    const userInfoMobile = document.getElementById('userInfoMobile');
    if (authButtonsMobile) authButtonsMobile.classList.add('hidden');
    if (userInfoMobile) {
        userInfoMobile.classList.remove('hidden');
        const nameElMobile = document.getElementById('userDropdownNameMobile');
        const emailElMobile = document.getElementById('userDropdownEmailMobile');
        if (nameElMobile) nameElMobile.textContent = name;
        if (emailElMobile) emailElMobile.textContent = email;
    }

    closeAuthModal();

    // Check if checkout was pending
    const pendingCheckout = localStorage.getItem('pendingCheckout');
    if (pendingCheckout === 'true') {
        localStorage.removeItem('pendingCheckout');
        // If we're on cart page, show success modal
        if (window.location.pathname.includes('cart.html') && typeof window.showSuccessModal === 'function') {
            setTimeout(() => {
                window.showSuccessModal();
            }, 300);
        }
    }
}

function toggleUserDropdown() {
    document.getElementById('userDropdown').classList.toggle('active');
}

function handleLogout() {
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userPassword');

    // Update UI - Desktop
    const authButtons = document.getElementById('authButtons');
    const userInfo = document.getElementById('userInfo');
    if (authButtons) authButtons.classList.remove('hidden');
    if (userInfo) {
        userInfo.classList.add('hidden');
        const dropdown = document.getElementById('userDropdown');
        if (dropdown) dropdown.classList.remove('active');
    }

    // Update UI - Mobile
    const authButtonsMobile = document.getElementById('authButtonsMobile');
    const userInfoMobile = document.getElementById('userInfoMobile');
    if (authButtonsMobile) authButtonsMobile.classList.remove('hidden');
    if (userInfoMobile) userInfoMobile.classList.add('hidden');
}

// Check if user is logged in on page load
function checkAuth() {
    const userName = localStorage.getItem('userName');
    const userEmail = localStorage.getItem('userEmail');

    if (userName && userEmail) {
        // Update UI - Desktop
        const authButtons = document.getElementById('authButtons');
        const userInfo = document.getElementById('userInfo');
        if (authButtons) authButtons.classList.add('hidden');
        if (userInfo) {
            userInfo.classList.remove('hidden');
            const nameEl = document.getElementById('userDropdownName');
            const emailEl = document.getElementById('userDropdownEmail');
            if (nameEl) nameEl.textContent = userName;
            if (emailEl) emailEl.textContent = userEmail;
        }

        // Update UI - Mobile
        const authButtonsMobile = document.getElementById('authButtonsMobile');
        const userInfoMobile = document.getElementById('userInfoMobile');
        if (authButtonsMobile) authButtonsMobile.classList.add('hidden');
        if (userInfoMobile) {
            userInfoMobile.classList.remove('hidden');
            const nameElMobile = document.getElementById('userDropdownNameMobile');
            const emailElMobile = document.getElementById('userDropdownEmailMobile');
            if (nameElMobile) nameElMobile.textContent = userName;
            if (emailElMobile) emailElMobile.textContent = userEmail;
        }
    }

    loadCartCount();
}

// Close dropdown when clicking outside
document.addEventListener('click', function (event) {
    const userInfo = document.getElementById('userInfo');
    const dropdown = document.getElementById('userDropdown');
    if (userInfo && !userInfo.contains(event.target) && dropdown && dropdown.classList.contains('active')) {
        dropdown.classList.remove('active');
    }
});

// Make functions globally accessible
window.selectPrizeTab = selectPrizeTab;
window.updateBetAmount = updateBetAmount;
window.selectOption = selectOption;
window.selectAllDays = selectAllDays;
window.increaseCount = increaseCount;
window.decreaseCount = decreaseCount;
window.randomNumbers = randomNumbers;
window.clearNumbers = clearNumbers;
window.proceedToCart = proceedToCart;
window.goToCart = goToCart;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.handleAuth = handleAuth;
window.toggleUserDropdown = toggleUserDropdown;
window.handleLogout = handleLogout;
window.updateSelectedDate = updateSelectedDate;
window.openDatePicker = openDatePicker;
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;
window.acceptCookies = acceptCookies;
window.declineCookies = declineCookies;
window.acceptAgeVerification = acceptAgeVerification;
window.declineAgeVerification = declineAgeVerification;
