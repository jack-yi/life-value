const WEEKS_IN_YEAR = 52;
const LIFE_EXPECTANCY = 80;
const TOTAL_WEEKS = WEEKS_IN_YEAR * LIFE_EXPECTANCY;

let birthDate = null;
let updateInterval = null;
let currentScale = 1;
let translateX = 0;
let translateY = 0;
let isDragging = false;
let startX = 0;
let startY = 0;

function calculateWeeksLived(birthDate) {
    const now = new Date();
    const birth = new Date(birthDate);
    const timeDiff = now - birth;
    const weeksDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24 * 7));
    return weeksDiff;
}

function calculateCurrentWeekProgress(birthDate) {
    const now = new Date();
    const birth = new Date(birthDate);
    const timeDiff = now - birth;
    const daysDiff = timeDiff / (1000 * 60 * 60 * 24);
    const weekProgress = (daysDiff % 7) / 7;
    return weekProgress;
}

function updateStats(birthDate) {
    if (!birthDate) {
        document.getElementById('weeksLived').textContent = '0';
        document.getElementById('weeksRemaining').textContent = TOTAL_WEEKS.toLocaleString();
        document.getElementById('lifeProgress').textContent = '0.0000000';
        updateProgressRing(0);
        return;
    }
    
    const now = new Date();
    const birth = new Date(birthDate);
    const timeDiff = now - birth;
    
    // 计算精确的秒数和周数
    const totalSeconds = timeDiff / 1000;
    const secondsPerWeek = 60 * 60 * 24 * 7;
    const exactWeeks = totalSeconds / secondsPerWeek;
    const weeksLived = Math.floor(exactWeeks);
    const weeksRemaining = Math.max(0, TOTAL_WEEKS - weeksLived);
    
    // 计算精确的生命进度百分比（7位小数）
    const lifeProgress = ((exactWeeks / TOTAL_WEEKS) * 100).toFixed(7);
    const simpleProgress = parseFloat(lifeProgress).toFixed(2);
    
    document.getElementById('weeksLived').textContent = weeksLived.toLocaleString();
    document.getElementById('weeksRemaining').textContent = weeksRemaining.toLocaleString();
    document.getElementById('lifeProgress').textContent = lifeProgress;
    document.getElementById('progressPercent').textContent = simpleProgress;
    
    updateProgressRing(parseFloat(lifeProgress));
}

function updateProgressRing(percent) {
    const circle = document.querySelector('.progress-ring-fill');
    const circumference = 2 * Math.PI * 25; // 半径25的圆周长
    const offset = circumference - (percent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

function createWeekElement(weekNumber, isLived, isCurrent, weeksLived) {
    const week = document.createElement('div');
    week.className = 'week';
    
    if (isLived) {
        week.classList.add('lived');
    } else if (isCurrent) {
        week.classList.add('current');
    } else {
        // 未来的方格，计算渐变颜色
        const remainingWeeks = TOTAL_WEEKS - weeksLived;
        const positionInFuture = weekNumber - weeksLived;
        const gradientRatio = positionInFuture / remainingWeeks;
        
        // 从浅绿色 (144, 238, 144) 到深绿色 (34, 139, 34)
        const r = Math.floor(144 - (144 - 34) * gradientRatio);
        const g = Math.floor(238 - (238 - 139) * gradientRatio);
        const b = Math.floor(144 - (144 - 34) * gradientRatio);
        
        week.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
    }
    
    const year = Math.floor(weekNumber / WEEKS_IN_YEAR);
    const weekInYear = (weekNumber % WEEKS_IN_YEAR) + 1;
    
    const tooltip = document.createElement('div');
    tooltip.className = 'week-tooltip';
    tooltip.textContent = `第 ${year} 年，第 ${weekInYear} 周`;
    week.appendChild(tooltip);
    
    return week;
}

function renderLifeGrid() {
    const grid = document.getElementById('lifeGrid');
    grid.innerHTML = '';
    
    const weeksLived = birthDate ? calculateWeeksLived(birthDate) : 0;
    
    for (let i = 0; i < TOTAL_WEEKS; i++) {
        const isLived = i < weeksLived;
        const isCurrent = i === weeksLived;
        const weekElement = createWeekElement(i, isLived, isCurrent, weeksLived);
        grid.appendChild(weekElement);
    }
    
    updateStats(birthDate);
    initializeGrid();
}

function startRealTimeUpdate() {
    if (updateInterval) {
        clearInterval(updateInterval);
    }
    
    // 更新频率设置为每秒一次，以实现实时更新百分比
    updateInterval = setInterval(() => {
        if (birthDate) {
            const currentWeeksLived = calculateWeeksLived(birthDate);
            const currentWeekProgress = calculateCurrentWeekProgress(birthDate);
            
            const weeks = document.querySelectorAll('.week');
            weeks.forEach((week, index) => {
                week.classList.remove('lived', 'current');
                
                if (index < currentWeeksLived) {
                    week.classList.add('lived');
                    week.style.backgroundColor = '';
                } else if (index === currentWeeksLived) {
                    week.classList.add('current');
                    // 显示当前周的进度
                    const remainingWeeks = TOTAL_WEEKS - currentWeeksLived;
                    const nextWeekGradientRatio = 1 / remainingWeeks;
                    const r = Math.floor(144 - (144 - 34) * nextWeekGradientRatio);
                    const g = Math.floor(238 - (238 - 139) * nextWeekGradientRatio);
                    const b = Math.floor(144 - (144 - 34) * nextWeekGradientRatio);
                    week.style.background = `linear-gradient(to right, #95a5a6 ${currentWeekProgress * 100}%, rgb(${r}, ${g}, ${b}) ${currentWeekProgress * 100}%)`;
                } else {
                    // 重新计算未来方格的渐变颜色
                    const remainingWeeks = TOTAL_WEEKS - currentWeeksLived;
                    const positionInFuture = index - currentWeeksLived;
                    const gradientRatio = positionInFuture / remainingWeeks;
                    
                    const r = Math.floor(144 - (144 - 34) * gradientRatio);
                    const g = Math.floor(238 - (238 - 139) * gradientRatio);
                    const b = Math.floor(144 - (144 - 34) * gradientRatio);
                    
                    week.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
                }
            });
            
            updateStats(birthDate);
        }
    }, 1000); // 每秒更新一次
}

function saveBirthDate(date) {
    localStorage.setItem('birthDate', date);
}

function loadBirthDate() {
    const saved = localStorage.getItem('birthDate');
    if (saved) {
        document.getElementById('birthDate').value = saved;
        birthDate = saved;
        renderLifeGrid();
        startRealTimeUpdate();
    }
}

document.getElementById('birthDate').addEventListener('change', function(e) {
    birthDate = e.target.value;
    if (birthDate) {
        saveBirthDate(birthDate);
        renderLifeGrid();
        startRealTimeUpdate();
    }
});

window.addEventListener('load', function() {
    // 确保DOM元素已加载
    setTimeout(() => {
        loadBirthDate();
        if (!birthDate) {
            renderLifeGrid();
        }
    }, 100);
});

function initializeGrid() {
    const wrapper = document.querySelector('.life-grid-wrapper');
    const grid = document.getElementById('lifeGrid');
    
    if (!wrapper || !grid) return;
    
    const wrapperWidth = wrapper.clientWidth;
    const wrapperHeight = wrapper.clientHeight;
    
    // 计算网格的原始尺寸（52列 x 80行 + 间距）
    const gridWidth = 52 * 10 + 51 * 1 + 30;
    const gridHeight = 80 * 10 + 79 * 1 + 30;
    
    // 计算初始缩放比例
    const scaleX = wrapperWidth / gridWidth;
    const scaleY = wrapperHeight / gridHeight;
    currentScale = Math.min(scaleX, scaleY) * 0.9;
    
    // 重置位置
    translateX = 0;
    translateY = 0;
    
    updateTransform();
}

function updateTransform() {
    const grid = document.getElementById('lifeGrid');
    if (grid) {
        grid.style.transform = `translate(${translateX}px, ${translateY}px) scale(${currentScale})`;
    }
}

// 初始化交互功能
function initializeInteractions() {
    const wrapper = document.querySelector('.life-grid-wrapper');
    
    // 鼠标滚轮缩放
    wrapper.addEventListener('wheel', function(e) {
        e.preventDefault();
        
        const rect = wrapper.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        // 计算缩放前的鼠标位置
        const beforeScaleX = (mouseX - wrapper.clientWidth / 2 - translateX) / currentScale;
        const beforeScaleY = (mouseY - wrapper.clientHeight / 2 - translateY) / currentScale;
        
        // 调整缩放比例
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        currentScale = Math.max(0.1, Math.min(5, currentScale * delta));
        
        // 计算缩放后的位置调整，保持鼠标位置不变
        const afterScaleX = beforeScaleX * currentScale;
        const afterScaleY = beforeScaleY * currentScale;
        
        translateX = mouseX - wrapper.clientWidth / 2 - afterScaleX;
        translateY = mouseY - wrapper.clientHeight / 2 - afterScaleY;
        
        updateTransform();
    });
    
    // 鼠标拖动
    wrapper.addEventListener('mousedown', function(e) {
        // 忽略方格上的点击
        if (e.target.classList.contains('week')) return;
        
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        wrapper.classList.add('dragging');
        e.preventDefault();
    });
    
    document.addEventListener('mousemove', function(e) {
        if (!isDragging) return;
        
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        updateTransform();
    });
    
    document.addEventListener('mouseup', function() {
        isDragging = false;
        wrapper.classList.remove('dragging');
    });
    
    // 双击重置视图
    wrapper.addEventListener('dblclick', function(e) {
        if (!e.target.classList.contains('week')) {
            initializeGrid();
        }
    });
    
    // 监听窗口大小变化
    window.addEventListener('resize', function() {
        initializeGrid();
    });
}

// 在页面加载时初始化交互
document.addEventListener('DOMContentLoaded', function() {
    initializeInteractions();
    
    // 折叠/展开统计信息
    const toggleBtn = document.getElementById('toggleStats');
    const statsWrapper = document.getElementById('statsWrapper');
    
    toggleBtn.addEventListener('click', function() {
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        this.setAttribute('aria-expanded', !isExpanded);
        statsWrapper.classList.toggle('expanded');
    });
});

document.addEventListener('visibilitychange', function() {
    if (document.hidden) {
        if (updateInterval) {
            clearInterval(updateInterval);
        }
    } else {
        if (birthDate) {
            renderLifeGrid();
            startRealTimeUpdate();
        }
    }
});